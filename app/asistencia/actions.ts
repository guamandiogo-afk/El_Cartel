'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// Marcar asistencia (entrada o salida)
export async function marcarAsistencia(tipo: 'entrada' | 'salida') {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { data: dbUser } = await supabase
    .from('usuario')
    .select('id_usuario, nombre, apellido')
    .eq('auth_user_id', user.id)
    .single()
  if (!dbUser) return { error: 'Usuario no encontrado' }

  const ahora = new Date()
  const hoy = ahora.toISOString().split('T')[0] // YYYY-MM-DD

  // Verificar si ya existe un registro de hoy
  const { data: registroHoy } = await supabase
    .from('asistencia')
    .select('*')
    .eq('id_usuario', dbUser.id_usuario)
    .eq('fecha', hoy)
    .single()

  if (tipo === 'entrada') {
    if (registroHoy?.hora_entrada) {
      return { error: 'Ya marcaste tu entrada el día de hoy' }
    }

    const { error } = await supabase.from('asistencia').insert({
      id_usuario: dbUser.id_usuario,
      fecha: hoy,
      hora_entrada: ahora.toISOString(),
    })

    if (error) return { error: 'Error al registrar entrada: ' + error.message }

    // Notificar a los administradores
    const { data: admins } = await supabase
      .from('usuario')
      .select('id_usuario, usuario_rol!inner ( rol!inner ( nombre_rol ) )')
      .eq('usuario_rol.rol.nombre_rol', 'Administrador')

    if (admins && admins.length > 0) {
      const hora = ahora.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      const msgs = admins.map(admin => ({
        id_emisor: dbUser.id_usuario,
        id_receptor: admin.id_usuario,
        mensaje: `✅ ${dbUser.nombre} ${dbUser.apellido} marcó ENTRADA a las ${hora}.`,
        leido: false
      }))
      await supabase.from('mensaje_personal').insert(msgs)
    }

  } else {
    // Salida
    if (!registroHoy) {
      return { error: 'No tienes una entrada registrada hoy. Marca tu entrada primero.' }
    }
    if (registroHoy.hora_salida) {
      return { error: 'Ya marcaste tu salida el día de hoy' }
    }

    const { error } = await supabase
      .from('asistencia')
      .update({ hora_salida: ahora.toISOString() })
      .eq('id_asistencia', registroHoy.id_asistencia)

    if (error) return { error: 'Error al registrar salida: ' + error.message }

    // Notificar a los administradores
    const { data: admins } = await supabase
      .from('usuario')
      .select('id_usuario, usuario_rol!inner ( rol!inner ( nombre_rol ) )')
      .eq('usuario_rol.rol.nombre_rol', 'Administrador')

    if (admins && admins.length > 0) {
      const hora = ahora.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      const msgs = admins.map(admin => ({
        id_emisor: dbUser.id_usuario,
        id_receptor: admin.id_usuario,
        mensaje: `🚪 ${dbUser.nombre} ${dbUser.apellido} marcó SALIDA a las ${hora}.`,
        leido: false
      }))
      await supabase.from('mensaje_personal').insert(msgs)
    }
  }

  revalidatePath('/asistencia')
  revalidatePath('/')
  return { success: true }
}

// Obtener historial de asistencia del barbero
export async function obtenerHistorialAsistencia() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { registros: [], registroHoy: null, usuario: null }

  const { data: dbUser } = await supabase
    .from('usuario')
    .select('id_usuario, nombre, apellido')
    .eq('auth_user_id', user.id)
    .single()
  if (!dbUser) return { registros: [], registroHoy: null, usuario: null }

  const hoy = new Date().toISOString().split('T')[0]

  // Registro de hoy
  const { data: registroHoy } = await supabase
    .from('asistencia')
    .select('*')
    .eq('id_usuario', dbUser.id_usuario)
    .eq('fecha', hoy)
    .single()

  // Últimos 30 registros
  const { data: registros } = await supabase
    .from('asistencia')
    .select('*')
    .eq('id_usuario', dbUser.id_usuario)
    .order('fecha', { ascending: false })
    .limit(30)

  return {
    registros: registros || [],
    registroHoy: registroHoy || null,
    usuario: dbUser
  }
}
