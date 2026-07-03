'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function crearServicio(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const nombre_servicio = formData.get('nombre_servicio') as string
  const descripcion = formData.get('descripcion') as string
  const precio = parseFloat(formData.get('precio') as string)
  const duracion_min = parseInt(formData.get('duracion_min') as string)
  const en_promocion = formData.get('en_promocion') === 'true'
  const precio_promocion_val = formData.get('precio_promocion') as string
  const precio_promocion = precio_promocion_val ? parseFloat(precio_promocion_val) : null
  const descripcion_promocion = formData.get('descripcion_promocion') as string

  if (!nombre_servicio || isNaN(precio) || isNaN(duracion_min)) {
    return { error: 'Faltan campos obligatorios (nombre, precio, duración)' }
  }

  const { error } = await supabase.from('servicio').insert({
    nombre_servicio,
    descripcion: descripcion || null,
    precio,
    duracion_min,
    en_promocion,
    precio_promocion: en_promocion ? precio_promocion : null,
    descripcion_promocion: en_promocion ? (descripcion_promocion || null) : null
  })

  if (error) return { error: 'Error al crear servicio: ' + error.message }

  revalidatePath('/servicios')
  revalidatePath('/reservas')
  return { success: true }
}

export async function editarServicio(id_servicio: number, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const nombre_servicio = formData.get('nombre_servicio') as string
  const descripcion = formData.get('descripcion') as string
  const precio = parseFloat(formData.get('precio') as string)
  const duracion_min = parseInt(formData.get('duracion_min') as string)
  const en_promocion = formData.get('en_promocion') === 'true'
  const precio_promocion_val = formData.get('precio_promocion') as string
  const precio_promocion = precio_promocion_val ? parseFloat(precio_promocion_val) : null
  const descripcion_promocion = formData.get('descripcion_promocion') as string

  if (!nombre_servicio || isNaN(precio) || isNaN(duracion_min)) {
    return { error: 'Faltan campos obligatorios' }
  }

  const { error } = await supabase.from('servicio').update({
    nombre_servicio,
    descripcion: descripcion || null,
    precio,
    duracion_min,
    en_promocion,
    precio_promocion: en_promocion ? precio_promocion : null,
    descripcion_promocion: en_promocion ? (descripcion_promocion || null) : null
  }).eq('id_servicio', id_servicio)

  if (error) return { error: 'Error al editar servicio: ' + error.message }

  revalidatePath('/servicios')
  revalidatePath('/reservas')
  return { success: true }
}

export async function eliminarServicio(id_servicio: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { error } = await supabase.from('servicio').delete().eq('id_servicio', id_servicio)

  if (error) return { error: 'No se puede eliminar: puede estar vinculado a reservas existentes.' }

  revalidatePath('/servicios')
  revalidatePath('/reservas')
  return { success: true }
}

export async function registrarCorteDirecto(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { data: currentUser } = await supabase
    .from('usuario')
    .select('id_usuario')
    .eq('auth_user_id', user.id)
    .single()
  if (!currentUser) return { error: 'Usuario no encontrado' }

  const id_barbero = parseInt(formData.get('id_barbero') as string)
  const id_servicio = parseInt(formData.get('id_servicio') as string)
  const nombre_cliente = (formData.get('nombre_cliente') as string) || 'Cliente sin nombre'
  const metodo_pago = (formData.get('metodo_pago') as string) || 'efectivo'

  if (isNaN(id_barbero) || isNaN(id_servicio)) {
    return { error: 'Por favor, selecciona un barbero y un servicio' }
  }

  // 1. Obtener datos del servicio
  const { data: serv } = await supabase
    .from('servicio')
    .select('precio, en_promocion, precio_promocion')
    .eq('id_servicio', id_servicio)
    .single()
  if (!serv) return { error: 'Servicio no encontrado' }

  const precioFinal = serv.en_promocion && serv.precio_promocion !== null
    ? Number(serv.precio_promocion)
    : Number(serv.precio)

  // 2. Obtener la primera sucursal
  const { data: sucursal } = await supabase.from('sucursal').select('id_sucursal').limit(1).single()
  if (!sucursal) return { error: 'No hay sucursales registradas' }

  // 3. Registrar cliente invitado
  const { data: cliente, error: clienteError } = await supabase
    .from('cliente')
    .insert({ es_invitado: true, nombre_invitado: nombre_cliente })
    .select('id_cliente')
    .single()
  if (clienteError || !cliente) {
    return { error: 'Error al registrar cliente: ' + (clienteError?.message || '') }
  }

  // 4. Crear la reserva completada
  const { data: reserva, error: reservaError } = await supabase
    .from('reserva')
    .insert({
      id_cliente: cliente.id_cliente,
      id_barbero,
      id_servicio,
      id_sucursal: sucursal.id_sucursal,
      creado_por: currentUser.id_usuario,
      fecha: new Date().toISOString(),
      estado: 'completada'
    })
    .select('id_reserva')
    .single()
  if (reservaError || !reserva) {
    return { error: 'Error al registrar cita: ' + (reservaError?.message || '') }
  }

  // 5. Crear la venta
  const { data: venta, error: ventaError } = await supabase
    .from('venta')
    .insert({
      id_sucursal: sucursal.id_sucursal,
      id_cliente: cliente.id_cliente,
      id_barbero,
      total: precioFinal
    })
    .select('id_venta')
    .single()
  if (ventaError || !venta) {
    await supabase.from('reserva').delete().eq('id_reserva', reserva.id_reserva)
    return { error: 'Error al registrar venta: ' + (ventaError?.message || '') }
  }

  // 6. Detalle de venta
  const { error: detalleError } = await supabase
    .from('detalle_venta')
    .insert({
      id_venta: venta.id_venta,
      id_servicio,
      cantidad: 1,
      precio: precioFinal
    })
  if (detalleError) {
    console.error('Error al insertar detalle de venta:', detalleError)
  }

  // 7. Configuración de comisión
  const { data: comisionData } = await supabase
    .from('configuracion_comision')
    .select('porcentaje_servicio')
    .eq('id_barbero', id_barbero)
    .single()
  const porcentajeServicio = comisionData?.porcentaje_servicio ?? 50

  // 8. Registrar pago
  await supabase.from('pago').insert({
    id_venta: venta.id_venta,
    id_reserva: reserva.id_reserva,
    monto: precioFinal,
    metodo_pago,
    porcentaje_barbero: porcentajeServicio
  })

  revalidatePath('/servicios')
  revalidatePath('/reservas')
  revalidatePath('/ventas')
  revalidatePath('/mi-dia')
  revalidatePath('/')
  revalidatePath('/reportes')

  return { success: true }
}
