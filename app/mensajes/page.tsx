import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { obtenerMensajes, obtenerContactos } from './actions'
import MensajesClient from './components/MensajesClient'

export default async function MensajesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Obtener mensajes y contactos
  const { recibidos, enviados, idUsuarioActual } = await obtenerMensajes() as any
  const contactos = await obtenerContactos()

  // Determinar si el usuario logueado es únicamente barbero
  const { data: dbUser } = await supabase
    .from('usuario')
    .select(`
      usuario_rol (
        rol ( nombre_rol )
      )
    `)
    .eq('auth_user_id', user.id)
    .single()
  
  const roles = dbUser?.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol.toLowerCase()) || []
  const esBarberoSolo = roles.includes('barbero') && !roles.includes('administrador') && !roles.includes('dueño')

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <MensajesClient
        inicialRecibidos={recibidos}
        inicialEnviados={enviados}
        contactos={contactos}
        idUsuarioActual={idUsuarioActual}
        esBarberoSolo={esBarberoSolo}
      />
    </div>
  )
}
