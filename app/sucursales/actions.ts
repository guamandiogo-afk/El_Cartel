'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

async function checkAdminStatus(supabase: any) {
  const { data: { user: currentUser } } = await supabase.auth.getUser()
  if (!currentUser) return false
  const { data: userData } = await supabase.from('usuario').select('usuario_rol(rol(nombre_rol))').eq('auth_user_id', currentUser.id).single()
  const roles = userData?.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol) || []
  return roles.includes('Administrador')
}

export async function crearSucursal(formData: FormData) {
  const supabase = await createClient()
  if (!(await checkAdminStatus(supabase))) return { error: 'No autorizado' }

  const nombre_sucursal = formData.get('nombre_sucursal') as string
  const direccion = formData.get('direccion') as string
  const ciudad = formData.get('ciudad') as string
  const telefono = formData.get('telefono') as string

  if (!nombre_sucursal) return { error: 'El nombre de la sucursal es obligatorio' }

  const { error } = await supabase.from('sucursal').insert({
    nombre_sucursal,
    direccion,
    ciudad,
    telefono
  })

  if (error) return { error: 'Error al crear la sucursal: ' + error.message }
  
  revalidatePath('/sucursales')
  return { success: true }
}

export async function editarSucursal(id_sucursal: number, formData: FormData) {
  const supabase = await createClient()
  if (!(await checkAdminStatus(supabase))) return { error: 'No autorizado' }

  const nombre_sucursal = formData.get('nombre_sucursal') as string
  const direccion = formData.get('direccion') as string
  const ciudad = formData.get('ciudad') as string
  const telefono = formData.get('telefono') as string

  if (!nombre_sucursal) return { error: 'El nombre de la sucursal es obligatorio' }

  const { error } = await supabase.from('sucursal').update({
    nombre_sucursal,
    direccion,
    ciudad,
    telefono
  }).eq('id_sucursal', id_sucursal)

  if (error) return { error: 'Error al actualizar: ' + error.message }

  revalidatePath('/sucursales')
  return { success: true }
}
