import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import SucursalesClient from './components/SucursalesClient'

export default async function SucursalesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Proteger la ruta solo para Administradores
  const { data: currentUser } = await supabase
    .from('usuario')
    .select(`usuario_rol ( rol ( nombre_rol ) )`)
    .eq('auth_user_id', user.id)
    .single()
  const roles = currentUser?.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol) || []
  if (!roles.includes('Administrador')) {
    redirect('/')
  }

  // Obtener sucursales y cantidad de empleados asignados
  const { data: sucursales } = await supabase
    .from('sucursal')
    .select(`
      id_sucursal, nombre_sucursal, direccion, ciudad, telefono,
      usuario_sucursal ( count )
    `)
    .order('id_sucursal', { ascending: true })

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12">
      <SucursalesClient sucursales={sucursales || []} />
    </div>
  )
}
