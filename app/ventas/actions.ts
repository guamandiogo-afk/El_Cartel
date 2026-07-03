'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// ── Crear una venta directa (sin reserva) ──────────────────────────────
export async function crearVentaDirecta(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { data: currentUser } = await supabase
    .from('usuario')
    .select('id_usuario')
    .eq('auth_user_id', user.id)
    .single()
  if (!currentUser) return { error: 'Usuario no encontrado' }

  const id_barbero_vendedor = parseInt(formData.get('id_barbero') as string)
  const nombre_cliente = (formData.get('nombre_cliente') as string) || 'Cliente sin nombre'
  const productosJSON = formData.get('productos') as string

  let productos: { id_producto: number; cantidad: number; precio: number }[] = []
  try {
    productos = JSON.parse(productosJSON)
  } catch {
    return { error: 'Error al leer los productos seleccionados' }
  }

  if (!productos || productos.length === 0) return { error: 'No hay productos seleccionados' }

  // Buscar la primera sucursal
  const { data: sucursal } = await supabase.from('sucursal').select('id_sucursal').limit(1).single()
  if (!sucursal) return { error: 'No hay sucursales registradas' }

  // Crear o encontrar cliente invitado
  const { data: cliente, error: clienteError } = await supabase
    .from('cliente')
    .insert({ es_invitado: true, nombre_invitado: nombre_cliente })
    .select('id_cliente')
    .single()
  if (clienteError) return { error: 'Error al registrar cliente: ' + clienteError.message }

  // Calcular total
  const total = productos.reduce((sum, p) => sum + p.precio * p.cantidad, 0)

  // Obtener comisión del barbero para productos
  const { data: comisionData } = await supabase
    .from('configuracion_comision')
    .select('porcentaje_producto')
    .eq('id_barbero', id_barbero_vendedor)
    .single()
  const porcentajeProducto = comisionData?.porcentaje_producto ?? 10

  // Crear la venta
  const { data: venta, error: ventaError } = await supabase
    .from('venta')
    .insert({
      id_sucursal: sucursal.id_sucursal,
      id_cliente: cliente.id_cliente,
      id_barbero: id_barbero_vendedor,
      total,
    })
    .select('id_venta')
    .single()
  if (ventaError) return { error: 'Error al crear venta: ' + ventaError.message }

  // Insertar detalles de venta (productos)
  const detalles = productos.map(p => ({
    id_venta: venta.id_venta,
    id_producto: p.id_producto,
    cantidad: p.cantidad,
    precio: p.precio,
  }))
  const { error: detallesError } = await supabase.from('detalle_venta').insert(detalles)
  if (detallesError) return { error: 'Error en detalles: ' + detallesError.message }

  // Descontar del inventario
  for (const p of productos) {
    const { data: inv } = await supabase
      .from('inventario_producto')
      .select('id_inventario, cantidad')
      .eq('id_producto', p.id_producto)
      .eq('id_sucursal', sucursal.id_sucursal)
      .single()

    if (inv) {
      const nuevaCantidad = Math.max(0, inv.cantidad - p.amount || inv.cantidad - p.cantidad)
      await supabase
        .from('inventario_producto')
        .update({ cantidad: nuevaCantidad })
        .eq('id_inventario', inv.id_inventario)
    }
  }

  // Registrar pago (pendiente con admin)
  const metodo_pago = (formData.get('metodo_pago') as string) || 'efectivo'
  await supabase.from('pago').insert({
    id_venta: venta.id_venta,
    monto: total,
    metodo_pago,
    porcentaje_barbero: porcentajeProducto,
  })

  revalidatePath('/ventas')
  revalidatePath('/mi-dia')
  return { success: true }
}

// ── Actualizar porcentaje de comisión de un barbero ────────────────────
export async function actualizarComision(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const id_barbero = parseInt(formData.get('id_barbero') as string)
  const porcentaje_servicio = parseFloat(formData.get('porcentaje_servicio') as string)
  const porcentaje_producto = parseFloat(formData.get('porcentaje_producto') as string)

  const { error } = await supabase
    .from('configuracion_comision')
    .upsert(
      { id_barbero, porcentaje_servicio, porcentaje_producto, actualizado_en: new Date().toISOString() },
      { onConflict: 'id_barbero' }
    )

  if (error) return { error: 'Error al actualizar: ' + error.message }

  revalidatePath('/ventas')
  revalidatePath('/mi-dia')
  return { success: true }
}
