'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// Obtener barberos a los que el cliente puede calificar (con reservas completadas sin calificar)
export async function obtenerBarberosParaCalificar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  // 1. Obtener id_cliente
  const { data: dbUser } = await supabase
    .from('usuario')
    .select('id_usuario')
    .eq('auth_user_id', user.id)
    .single()
  if (!dbUser) return []

  const { data: dbCliente } = await supabase
    .from('cliente')
    .select('id_cliente')
    .eq('id_usuario', dbUser.id_usuario)
    .single()
  if (!dbCliente) return []

  // 2. Obtener reservas completadas del cliente
  const { data: reservas } = await supabase
    .from('reserva')
    .select(`
      id_reserva,
      fecha,
      id_barbero,
      barbero:id_barbero ( id_usuario, nombre, apellido )
    `)
    .eq('id_cliente', dbCliente.id_cliente)
    .eq('estado', 'completada')

  if (!reservas || reservas.length === 0) return []

  // 3. Obtener reseñas ya hechas por este cliente para filtrar
  const { data: resenasHechas } = await supabase
    .from('resena_barbero')
    .select('id_reserva, id_barbero')
    .eq('id_cliente', dbCliente.id_cliente)

  const reservasCalificadas = new Set(resenasHechas?.map(r => r.id_reserva).filter(Boolean) || [])
  const barberosCalificadosGlobal = new Set(resenasHechas?.filter(r => !r.id_reserva).map(r => r.id_barbero) || [])

  // Filtrar las reservas que aún no tienen reseña asignada
  const pendientes = reservas.filter(r => !reservasCalificadas.has(r.id_reserva))

  // Agrupar barberos con su respectiva reserva id para calificar por servicio específico
  const resultado: any[] = []
  const listados = new Set()

  pendientes.forEach((r: any) => {
    const b = r.barbero
    if (b) {
      const key = `${b.id_usuario}-${r.id_reserva}`
      if (!listados.has(key)) {
        listados.add(key)
        resultado.push({
          id_usuario: b.id_usuario,
          nombre: b.nombre,
          apellido: b.apellido,
          id_reserva: r.id_reserva,
          fecha: r.fecha
        })
      }
    }
  })

  return resultado
}

// Crear reseña ligada a una reserva
export async function crearResena(idBarbero: number, estrellas: number, comentario: string, idReserva?: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  // Encontrar el ID del cliente correspondiente al usuario actual
  const { data: dbUser } = await supabase
    .from('usuario')
    .select('id_usuario')
    .eq('auth_user_id', user.id)
    .single()

  if (!dbUser) return { error: 'Usuario no registrado' }

  const { data: dbCliente } = await supabase
    .from('cliente')
    .select('id_cliente')
    .eq('id_usuario', dbUser.id_usuario)
    .single()

  if (!dbCliente) return { error: 'Perfil de cliente no encontrado' }

  // Si se pasa una reserva, verificar que no se haya calificado ya
  if (idReserva) {
    const { data: yaExiste } = await supabase
      .from('resena_barbero')
      .select('id_resena')
      .eq('id_reserva', idReserva)
      .maybeSingle()

    if (yaExiste) {
      return { error: 'Este servicio ya ha sido calificado anteriormente.' }
    }
  }

  const { error } = await supabase.from('resena_barbero').insert({
    id_cliente: dbCliente.id_cliente,
    id_barbero: idBarbero,
    id_reserva: idReserva || null,
    estrellas,
    comentario: comentario || null
  })

  if (error) return { error: 'Error al enviar reseña: ' + error.message }

  revalidatePath('/resenas')
  return { success: true }
}

// Obtener todas las reseñas (visible solo para Administrador)
export async function obtenerResenasAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  // Verificar si es administrador
  const { data: dbUser } = await supabase
    .from('usuario')
    .select('id_usuario, usuario_rol!inner ( rol!inner ( nombre_rol ) )')
    .eq('auth_user_id', user.id)
    .eq('usuario_rol.rol.nombre_rol', 'Administrador')
    .single()

  if (!dbUser) return []

  const { data: resenas } = await supabase
    .from('resena_barbero')
    .select(`
      id_resena, estrellas, comentario, fecha,
      barbero:id_barbero ( nombre, apellido )
    `)
    .order('fecha', { ascending: false })

  return resenas || []
}
