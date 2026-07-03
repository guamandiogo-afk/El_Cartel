'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function obtenerUsuarioConfig() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: dbUser } = await supabase
    .from('usuario')
    .select('id_usuario, nombre, apellido, email, foto_perfil')
    .eq('auth_user_id', user.id)
    .single()

  return dbUser
}

export async function actualizarFotoPerfil(url: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { error } = await supabase
    .from('usuario')
    .update({ foto_perfil: url })
    .eq('auth_user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/configuracion')
  revalidatePath('/')
  return { success: true }
}
