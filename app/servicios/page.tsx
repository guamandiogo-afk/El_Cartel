import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import ServiciosClient from './components/ServiciosClient'

export default async function ServiciosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Verificar que es admin
  const { data: currentUser } = await supabase
    .from('usuario')
    .select('usuario_rol ( rol ( nombre_rol ) )')
    .eq('auth_user_id', user.id)
    .single()

  const roles = currentUser?.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol) || []
  if (!roles.includes('Administrador')) redirect('/')

  const { data: servicios } = await supabase
    .from('servicio')
    .select('*')
    .order('nombre_servicio')

  // Obtener barberos
  const { data: barberosRaw } = await supabase
    .from('usuario')
    .select(`
      id_usuario,
      nombre,
      apellido,
      usuario_rol!inner (
        rol!inner (
          nombre_rol
        )
      )
    `)
    .eq('usuario_rol.rol.nombre_rol', 'Barbero')

  const barberos = barberosRaw || []

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <ServiciosClient servicios={servicios || []} barberos={barberos} />
    </div>
  )
}
