'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function crearCliente(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const nombre = formData.get('nombre') as string
  const telefono = formData.get('telefono') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!nombre) return { error: 'El nombre es obligatorio' }

  // Si proporciona correo y contraseña, creamos una cuenta de usuario real en Supabase Auth
  if (email && password) {
    if (password.length < 6) return { error: 'La contraseña debe tener al menos 6 caracteres' }

    // Registrar en Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (authError) return { error: 'Error al registrar credenciales: ' + authError.message }

    if (authData.user) {
      // Separar nombre y apellido del nombre completo provisto
      const partes = nombre.trim().split(' ')
      const primerNombre = partes[0]
      const apellido = partes.slice(1).join(' ') || 'Cliente'

      const { data: dbUser, error: dbError } = await supabase.from('usuario').insert({
        auth_user_id: authData.user.id,
        nombre: primerNombre,
        apellido: apellido,
        email: email,
        contrasena: 'Auth_Nativo_Supabase', 
      }).select('id_usuario').single()

      if (dbError) {
        return { error: 'Error al registrar perfil: ' + dbError.message }
      }

      if (dbUser) {
        // Asignar rol Cliente
        const { data: rolData } = await supabase
          .from('rol')
          .select('id_rol')
          .eq('nombre_rol', 'Cliente')
          .single()

        if (rolData) {
          await supabase.from('usuario_rol').insert({
            id_usuario: dbUser.id_usuario,
            id_rol: rolData.id_rol
          })
        }

        // Crear registro en la tabla cliente
        const { error: cliError } = await supabase.from('cliente').insert({
          id_usuario: dbUser.id_usuario,
          es_invitado: false,
          telefono_invitado: telefono || null
        })

        if (cliError) return { error: 'Error al crear cliente: ' + cliError.message }
      }
    }
  } else {
    // Si no proporciona credenciales, se crea un cliente Invitado normal
    const { error } = await supabase.from('cliente').insert({
      es_invitado: true,
      nombre_invitado: nombre,
      telefono_invitado: telefono || null
    })

    if (error) return { error: 'Error al crear cliente invitado: ' + error.message }
  }

  revalidatePath('/clientes')
  return { success: true }
}

export async function editarCliente(id_cliente: number, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const nombre = formData.get('nombre') as string
  const telefono = formData.get('telefono') as string

  if (!nombre) return { error: 'El nombre es obligatorio' }

  const { error } = await supabase.from('cliente').update({
    nombre_invitado: nombre,
    telefono_invitado: telefono || null
  }).eq('id_cliente', id_cliente)

  if (error) return { error: 'Error al editar cliente: ' + error.message }

  revalidatePath('/clientes')
  return { success: true }
}

export async function eliminarCliente(id_cliente: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { error } = await supabase.from('cliente').delete().eq('id_cliente', id_cliente)

  if (error) return { error: 'Error al eliminar: ' + error.message }

  revalidatePath('/clientes')
  return { success: true }
}
