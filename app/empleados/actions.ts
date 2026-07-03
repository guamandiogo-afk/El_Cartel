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

export async function crearEmpleado(formData: FormData) {
  const supabase = await createClient()
  if (!(await checkAdminStatus(supabase))) return { error: 'Solo administradores pueden crear cuentas' }

  const nombre = formData.get('nombre') as string
  const apellido = formData.get('apellido') as string
  const email = formData.get('email') as string
  const telefono = formData.get('telefono') as string
  const numero_carnet = formData.get('numero_carnet') as string
  const contrasena = formData.get('contrasena') as string
  const rolSeleccionado = formData.get('rol') as string 
  const id_sucursal = formData.get('id_sucursal') as string
  const foto = formData.get('foto') as File

  if (!nombre || !apellido || !email || !contrasena || !rolSeleccionado) {
    return { error: 'Faltan campos obligatorios' }
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey) return { error: 'Falta configurar SUPABASE_SERVICE_ROLE_KEY' }

  const { createClient: createSupabaseClient } = await import('@supabase/supabase-js')
  const supabaseAdmin = createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  })

  // Crear usuario en Auth
  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: email,
    password: contrasena,
    email_confirm: true,
  })

  if (authError) return { error: 'Error al crear credenciales: ' + authError.message }
  const newUserId = authData.user.id

  let fotoUrl = null
  if (foto && foto.size > 0) {
    const fileExt = foto.name.split('.').pop()
    const fileName = `${newUserId}-${Math.random()}.${fileExt}`
    const { error: uploadError, data: uploadData } = await supabase.storage.from('perfiles').upload(fileName, foto)
    if (uploadData) {
      const { data: publicUrlData } = supabase.storage.from('perfiles').getPublicUrl(fileName)
      fotoUrl = publicUrlData.publicUrl
    }
  }

  const { data: nuevoUsuario, error: dbError } = await supabase.from('usuario').insert({
    nombre, apellido, telefono, email, contrasena: 'Oculta', numero_carnet, foto_perfil: fotoUrl, auth_user_id: newUserId, estado_cuenta: 'activo'
  }).select('id_usuario').single()

  if (dbError) {
    await supabaseAdmin.auth.admin.deleteUser(newUserId)
    return { error: 'Error al guardar datos: ' + dbError.message }
  }

  const id_usuario = nuevoUsuario.id_usuario

  const { data: rolData } = await supabase.from('rol').select('id_rol').eq('nombre_rol', rolSeleccionado).single()
  if (rolData) {
    await supabase.from('usuario_rol').insert({ id_usuario, id_rol: rolData.id_rol })
  }

  if (rolSeleccionado === 'Barbero') {
    await supabase.from('configuracion_comision').insert({
      id_barbero: id_usuario, porcentaje_servicio: 50, porcentaje_producto: 10
    })
    
    if (id_sucursal) {
      await supabase.from('usuario_sucursal').insert({
        id_usuario: id_usuario, id_sucursal: parseInt(id_sucursal)
      })
    }
  }

  revalidatePath('/empleados')
  return { success: true }
}

export async function editarEmpleado(id_usuario: number, formData: FormData) {
  const supabase = await createClient()
  if (!(await checkAdminStatus(supabase))) return { error: 'No autorizado' }

  const nombre = formData.get('nombre') as string
  const apellido = formData.get('apellido') as string
  const telefono = formData.get('telefono') as string
  const numero_carnet = formData.get('numero_carnet') as string
  const estado_cuenta = formData.get('estado_cuenta') as string 
  const rolSeleccionado = formData.get('rol') as string 
  const id_sucursal = formData.get('id_sucursal') as string
  const foto = formData.get('foto') as File

  if (!nombre || !apellido || !estado_cuenta) {
    return { error: 'Faltan campos obligatorios' }
  }

  let fotoUrl: string | undefined = undefined
  if (foto && foto.size > 0) {
    const fileExt = foto.name.split('.').pop()
    const fileName = `edit-${id_usuario}-${Math.random()}.${fileExt}`
    const { data: uploadData } = await supabase.storage.from('perfiles').upload(fileName, foto)
    if (uploadData) {
      const { data: publicUrlData } = supabase.storage.from('perfiles').getPublicUrl(fileName)
      fotoUrl = publicUrlData.publicUrl
    }
  }

  // Update usuario
  const updateData: any = { nombre, apellido, telefono, numero_carnet, estado_cuenta }
  if (fotoUrl !== undefined) updateData.foto_perfil = fotoUrl

  const { error: dbError } = await supabase.from('usuario').update(updateData).eq('id_usuario', id_usuario)
  if (dbError) return { error: 'Error actualizando usuario: ' + dbError.message }

  // Update rol and sucursal
  if (rolSeleccionado) {
    const { data: rolData } = await supabase.from('rol').select('id_rol').eq('nombre_rol', rolSeleccionado).single()
    if (rolData) {
      await supabase.from('usuario_rol').delete().eq('id_usuario', id_usuario)
      await supabase.from('usuario_rol').insert({ id_usuario, id_rol: rolData.id_rol })
    }

    if (rolSeleccionado === 'Barbero' && id_sucursal) {
      await supabase.from('usuario_sucursal').delete().eq('id_usuario', id_usuario)
      await supabase.from('usuario_sucursal').insert({ id_usuario, id_sucursal: parseInt(id_sucursal) })
    } else if (rolSeleccionado !== 'Barbero') {
      await supabase.from('usuario_sucursal').delete().eq('id_usuario', id_usuario)
    }
  }

  revalidatePath('/empleados')
  return { success: true }
}
