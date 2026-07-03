import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import ProductosClient from './components/ProductosClient'

export default async function ProductosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Verificar que el usuario tenga rol de Administrador
  const { data: currentUser } = await supabase
    .from('usuario')
    .select('usuario_rol ( rol ( nombre_rol ) )')
    .eq('auth_user_id', user.id)
    .single()

  const roles = currentUser?.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol) || []
  if (!roles.includes('Administrador')) redirect('/')

  // Obtener productos e inventario
  const { data: productos } = await supabase
    .from('producto')
    .select(`
      id_producto,
      nombre_producto,
      descripcion,
      precio,
      en_promocion,
      precio_promocion,
      descripcion_promocion,
      imagen_url,
      inventario_producto (
        cantidad,
        id_sucursal
      )
    `)
    .order('nombre_producto')

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <ProductosClient productos={productos || []} />
    </div>
  )
}
