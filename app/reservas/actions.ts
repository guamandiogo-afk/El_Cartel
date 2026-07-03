'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function crearReserva(formData: FormData) {
  const supabase = await createClient()

  // Obtener al usuario que está creando la reserva (Admin o recepcionista)
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "No autenticado" }

  const { data: currentUser } = await supabase
    .from('usuario')
    .select('id_usuario')
    .eq('auth_user_id', user.id)
    .single()

  if (!currentUser) return { error: "Usuario creador no encontrado" }

  // Extraer datos del formulario
  const id_cliente = formData.get('id_cliente')
  const id_barbero = formData.get('id_barbero')
  const id_servicio = formData.get('id_servicio')
  const fecha = formData.get('fecha') as string
  const hora = formData.get('hora') as string

  if (!id_cliente || !id_barbero || !id_servicio || !fecha || !hora) {
    return { error: "Faltan campos obligatorios" }
  }

  // Combinar fecha y hora en un timestamp
  const fechaHoraStr = `${fecha}T${hora}:00`
  const fechaReserva = new Date(fechaHoraStr).toISOString()

  // Buscar la primera sucursal disponible (por defecto)
  const { data: sucursal } = await supabase.from('sucursal').select('id_sucursal').limit(1).single()
  if (!sucursal) return { error: "No hay sucursales registradas. Ejecuta el script SQL." }

  const estado = (formData.get('estado') as string) || 'pendiente'

  const { error } = await supabase.from('reserva').insert({
    id_cliente: parseInt(id_cliente as string),
    id_barbero: parseInt(id_barbero as string),
    id_servicio: parseInt(id_servicio as string),
    id_sucursal: sucursal.id_sucursal,
    creado_por: currentUser.id_usuario,
    fecha: fechaReserva,
    estado: estado
  })

  if (error) {
    console.error("Error al crear reserva:", error)
    return { error: "Error al crear la reserva: " + error.message }
  }

  revalidatePath('/reservas')
  revalidatePath('/mi-dia')
  return { success: true }
}

export async function actualizarEstadoReserva(id_reserva: number, estado: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "No autenticado" }

  const { error } = await supabase
    .from('reserva')
    .update({ estado })
    .eq('id_reserva', id_reserva)

  if (error) {
    console.error("Error al actualizar estado de reserva:", error)
    return { error: "Error al actualizar estado: " + error.message }
  }

  revalidatePath('/reservas')
  revalidatePath('/mi-dia')
  return { success: true }
}

