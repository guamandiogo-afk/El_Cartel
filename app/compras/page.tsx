import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import ComprasClient from './components/ComprasClient'

export default async function ComprasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Obtener productos e inventario disponible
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
      imagen_url
    `)
    .order('nombre_producto')

  // Obtener barberos activos a los cuales asignar la compra (comisión)
  const { data: barberosRaw } = await supabase
    .from('usuario')
    .select(`
      id_usuario, nombre, apellido,
      usuario_rol!inner ( rol!inner ( nombre_rol ) )
    `)
    .eq('usuario_rol.rol.nombre_rol', 'Barbero')

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <ComprasClient productos={productos || []} barberos={barberosRaw || []} />
    </div>
  )
}
