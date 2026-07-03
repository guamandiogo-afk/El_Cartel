'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function login(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error, data: authResult } = await supabase.auth.signInWithPassword(data)

  if (error) {
    // Retornamos el error para que el cliente lo muestre
    return { error: error.message }
  }

  // Registrar notificación de entrada
  if (authResult?.user) {
    try {
      const { data: dbUser } = await supabase
        .from('usuario')
        .select(`
          id_usuario, nombre, apellido,
          usuario_rol ( rol ( nombre_rol ) )
        `)
        .eq('auth_user_id', authResult.user.id)
        .single()

      if (dbUser) {
        // Encontrar administradores en el sistema
        const { data: admins } = await supabase
          .from('usuario')
          .select('id_usuario, usuario_rol!inner ( rol!inner ( nombre_rol ) )')
          .eq('usuario_rol.rol.nombre_rol', 'Administrador')

        const horaEntrada = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        const text = `Ingresó al sistema a las ${horaEntrada}.`

        if (admins && admins.length > 0) {
          const insertRows = admins
            .filter(admin => admin.id_usuario !== dbUser.id_usuario) // no enviarse a sí mismo si ya es admin
            .map(admin => ({
              id_emisor: dbUser.id_usuario,
              id_receptor: admin.id_usuario,
              mensaje: text,
              leido: false
            }))
          
          if (insertRows.length > 0) {
            await supabase.from('mensaje_personal').insert(insertRows)
          }
        }
      }
    } catch (e) {
      console.error('Error al registrar notificación de entrada:', e)
    }
  }

  revalidatePath('/', 'layout')
  redirect('/')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()
  const { createAdminClient } = await import('@/utils/supabase/admin')
  const adminClient = createAdminClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const nombre = formData.get('nombre') as string
  const apellido = formData.get('apellido') as string

  // 1. Crear usuario con el Admin Client — se crea YA CONFIRMADO automáticamente
  const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // ← Auto-confirmar sin necesidad de verificar correo
    user_metadata: { nombre, apellido },
  })

  if (authError) {
    // Si el usuario ya existe
    if (authError.message.includes('already been registered') || authError.message.includes('already exists')) {
      return { error: 'Este correo ya está registrado. Intenta iniciar sesión.' }
    }
    return { error: authError.message }
  }

  if (authData.user) {
    await crearPerfilCliente(supabase, authData.user.id, nombre, apellido, email)

    // 2. Iniciar sesión automáticamente después del registro
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) {
      return { error: 'Cuenta creada correctamente. Ahora inicia sesión con tus credenciales.' }
    }
  }

  revalidatePath('/', 'layout')
  redirect('/')
}

async function crearPerfilCliente(supabase: any, authUserId: string, nombre: string, apellido: string, email: string) {
  // Verificar si ya existe el usuario en nuestra tabla
  const { data: existingUser } = await supabase
    .from('usuario')
    .select('id_usuario')
    .eq('auth_user_id', authUserId)
    .single()

  if (existingUser) return // Ya existe, no duplicar

  // 2. Insertar en nuestra tabla personalizada 'usuario'
  const { data: newUser, error: dbError } = await supabase.from('usuario').insert({
    auth_user_id: authUserId,
    nombre,
    apellido,
    email,
    contrasena: 'Auth_Nativo_Supabase', 
  }).select('id_usuario').single()

  if (dbError) {
    console.error("Error al registrar en tabla usuario:", dbError)
    return
  }

  if (newUser) {
    // 3. Buscar el rol "Cliente" e insertarlo en 'usuario_rol'
    const { data: rolData } = await supabase
      .from('rol')
      .select('id_rol')
      .eq('nombre_rol', 'Cliente')
      .single()

    if (rolData) {
      await supabase.from('usuario_rol').insert({
        id_usuario: newUser.id_usuario,
        id_rol: rolData.id_rol
      })
    }

    // 4. Crear su perfil en la tabla 'cliente' asociando su cuenta de usuario
    await supabase.from('cliente').insert({
      id_usuario: newUser.id_usuario,
      es_invitado: false
    })
  }
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

