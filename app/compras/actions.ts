'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// Comprar productos en el portal del cliente
export async function comprarProductosCliente(productosCart: { id_producto: number; cantidad: number; precio: number }[], metodoPago: string, idBarbero: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  // 1. Obtener id_usuario y perfil cliente
  const { data: dbUser } = await supabase
    .from('usuario')
    .select('id_usuario, nombre, apellido')
    .eq('auth_user_id', user.id)
    .single()
  if (!dbUser) return { error: 'Usuario no encontrado' }

  const { data: dbCliente } = await supabase
    .from('cliente')
    .select('id_cliente')
    .eq('id_usuario', dbUser.id_usuario)
    .single()
  if (!dbCliente) return { error: 'Perfil de cliente no encontrado' }

  // 2. Buscar primera sucursal
  const { data: sucursal } = await supabase.from('sucursal').select('id_sucursal').limit(1).single()
  if (!sucursal) return { error: 'No hay sucursales disponibles' }

  // 3. Calcular total
  const total = productosCart.reduce((sum, p) => sum + p.precio * p.cantidad, 0)

  // 4. Crear la venta
  const { data: venta, error: ventaError } = await supabase
    .from('venta')
    .insert({
      id_sucursal: sucursal.id_sucursal,
      id_cliente: dbCliente.id_cliente,
      id_barbero: idBarbero,
      total,
    })
    .select('id_venta')
    .single()

  if (ventaError) return { error: 'Error al registrar compra: ' + ventaError.message }

  // 5. Insertar detalles
  const detalles = productosCart.map(p => ({
    id_venta: venta.id_venta,
    id_producto: p.id_producto,
    cantidad: p.cantidad,
    precio: p.precio,
  }))
  const { error: detallesError } = await supabase.from('detalle_venta').insert(detalles)
  if (detallesError) return { error: 'Error al insertar detalles de la compra: ' + detallesError.message }

  // 6. Descontar del inventario
  for (const p of productosCart) {
    const { data: inv } = await supabase
      .from('inventario_producto')
      .select('id_inventario, cantidad')
      .eq('id_producto', p.id_producto)
      .eq('id_sucursal', sucursal.id_sucursal)
      .single()

    if (inv) {
      const nuevaCantidad = Math.max(0, inv.cantidad - p.cantidad)
      await supabase
        .from('inventario_producto')
        .update({ cantidad: nuevaCantidad })
        .eq('id_inventario', inv.id_inventario)
    }
  }

  // 7. Registrar pago
  await supabase.from('pago').insert({
    id_venta: venta.id_venta,
    monto: total,
    metodo_pago: metodoPago,
    estado_pago: 'pendiente', // queda pendiente por confirmación física en caja
  })

  // 8. Crear notificación para administradores
  try {
    const { data: admins } = await supabase
      .from('usuario')
      .select('id_usuario, usuario_rol!inner ( rol!inner ( nombre_rol ) )')
      .eq('usuario_rol.rol.nombre_rol', 'Administrador')

    if (admins && admins.length > 0) {
      const insertNotifications = admins.map((admin: any) => ({
        id_emisor: dbUser.id_usuario,
        id_receptor: admin.id_usuario,
        mensaje: `El cliente ${dbUser.nombre} ${dbUser.apellido} realizó una compra de productos por ${new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' }).format(total)} (${metodoPago}). Pago pendiente.`,
        leido: false
      }))
      await supabase.from('mensaje_personal').insert(insertNotifications)
    }
  } catch (e) {
    console.error('Error al notificar compra:', e)
  }

  revalidatePath('/compras')
  return { success: true }
}
