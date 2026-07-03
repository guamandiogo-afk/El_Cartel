import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import EmpleadosClient from './components/EmpleadosClient'
import { ShieldAlert } from 'lucide-react'

export default async function EmpleadosPage() {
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

  // Obtener sucursales para el formulario
  const { data: sucursales } = await supabase
    .from('sucursal')
    .select('id_sucursal, nombre_sucursal')
    .order('id_sucursal', { ascending: true })

  // Obtener lista completa de usuarios con sus roles y sucursal, filtrando para excluir Clientes
  const { data: usuariosRaw } = await supabase
    .from('usuario')
    .select(`
      id_usuario, nombre, apellido, email, telefono, numero_carnet, foto_perfil, estado_cuenta, fecha_creacion,
      usuario_rol ( rol ( nombre_rol ) ),
      usuario_sucursal ( sucursal ( id_sucursal, nombre_sucursal ) )
    `)
    .order('fecha_creacion', { ascending: false })

  // Filtrar solo personal (excluyendo a quienes solo tienen rol 'Cliente')
  const usuarios = usuariosRaw?.filter((u: any) => {
    const roles = u.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol) || []
    return !roles.includes('Cliente') || roles.includes('Administrador') || roles.includes('Barbero')
  }) || []

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12">
      
      {!process.env.SUPABASE_SERVICE_ROLE_KEY && (
        <div className="bg-red-900/40 border border-red-500/50 p-4 rounded-xl flex gap-3 mt-4">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-red-200 font-bold text-sm mb-1">Configuración Incompleta (Para el Desarrollador)</p>
            <p className="text-red-200/70 text-xs">Falta configurar <code className="bg-black/30 px-1 py-0.5 rounded">SUPABASE_SERVICE_ROLE_KEY</code> en tu archivo `.env.local`. Sin esta clave, el sistema no podrá crear las contraseñas ni los accesos para los nuevos usuarios. Una vez agregada, reinicia el servidor de Next.js.</p>
          </div>
        </div>
      )}

      {/* El Client Component maneja el Grid, Modal y la edición */}
      <EmpleadosClient usuarios={usuarios} sucursales={sucursales || []} />

    </div>
  )
}
