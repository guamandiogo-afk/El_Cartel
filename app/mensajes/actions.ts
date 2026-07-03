'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// Obtener mensajes del usuario actual (recibidos y enviados)
export async function obtenerMensajes() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { data: dbUser } = await supabase
    .from('usuario')
    .select('id_usuario')
    .eq('auth_user_id', user.id)
    .single()
  if (!dbUser) return { error: 'Usuario no encontrado en base de datos' }

  // 1. Mensajes recibidos
  const { data: recibidos } = await supabase
    .from('mensaje_personal')
    .select(`
      id_mensaje, mensaje, fecha_envio, leido,
      emisor:id_emisor ( nombre, apellido, email )
    `)
    .eq('id_receptor', dbUser.id_usuario)
    .order('fecha_envio', { ascending: false })

  // 2. Mensajes enviados
  const { data: enviados } = await supabase
    .from('mensaje_personal')
    .select(`
      id_mensaje, mensaje, fecha_envio, leido,
      receptor:id_receptor ( nombre, apellido, email )
    `)
    .eq('id_emisor', dbUser.id_usuario)
    .order('fecha_envio', { ascending: false })

  return {
    recibidos: recibidos || [],
    enviados: enviados || [],
    idUsuarioActual: dbUser.id_usuario
  }
}

// Obtener notificaciones no leídas para la campanita
export async function obtenerMensajesNoLeidos() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data: dbUser } = await supabase
    .from('usuario')
    .select('id_usuario')
    .eq('auth_user_id', user.id)
    .single()
  if (!dbUser) return []

  const { data: mensajes } = await supabase
    .from('mensaje_personal')
    .select(`
      id_mensaje, mensaje, fecha_envio, leido,
      emisor:id_emisor ( nombre, apellido )
    `)
    .eq('id_receptor', dbUser.id_usuario)
    .eq('leido', false)
    .order('fecha_envio', { ascending: false })

  return mensajes || []
}

// Enviar un nuevo mensaje
export async function enviarMensaje(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { data: dbUser } = await supabase
    .from('usuario')
    .select('id_usuario')
    .eq('auth_user_id', user.id)
    .single()
  if (!dbUser) return { error: 'Usuario no encontrado' }

  const id_receptor = parseInt(formData.get('id_receptor') as string)
  const mensaje = formData.get('mensaje') as string

  if (isNaN(id_receptor) || !mensaje) {
    return { error: 'Faltan campos obligatorios' }
  }

  const { error } = await supabase
    .from('mensaje_personal')
    .insert({
      id_emisor: dbUser.id_usuario,
      id_receptor,
      mensaje,
      leido: false
    })

  if (error) {
    return { error: 'Error al enviar mensaje: ' + error.message }
  }

  revalidatePath('/mensajes')
  revalidatePath('/')
  revalidatePath('/mi-dia')

  return { success: true }
}

// Marcar un mensaje como leído
export async function marcarMensajeLeido(id_mensaje: number) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('mensaje_personal')
    .update({ leido: true })
    .eq('id_mensaje', id_mensaje)

  if (error) return { error: error.message }

  revalidatePath('/mensajes')
  revalidatePath('/')
  revalidatePath('/mi-dia')

  return { success: true }
}

// Obtener contactos elegibles (barberos y usuarios clientes registrados)
export async function obtenerContactos() {
  const supabase = await createClient()
  
  // Obtener todos los usuarios con sus roles
  const { data: usuarios } = await supabase
    .from('usuario')
    .select(`
      id_usuario, nombre, apellido, email,
      usuario_rol (
        rol ( nombre_rol )
      )
    `)
    .order('nombre')

  const barberos: any[] = []
  const clientes: any[] = []
  const administradores: any[] = []

  usuarios?.forEach((u: any) => {
    const roles = u.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol.toLowerCase()) || []
    const fullName = `${u.nombre} ${u.apellido}`.trim()
    const item = { id_usuario: u.id_usuario, nombre: fullName, email: u.email }

    if (roles.includes('barbero')) {
      barberos.push(item)
    } else if (roles.includes('administrador') || roles.includes('dueño')) {
      administradores.push(item)
    } else {
      clientes.push(item)
    }
  })

  return { barberos, clientes, administradores }
}
