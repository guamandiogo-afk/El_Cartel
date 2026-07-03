import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import ClientesClient from './components/ClientesClient'

export default async function ClientesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: clientes } = await supabase
    .from('cliente')
    .select(`
      id_cliente, es_invitado, nombre_invitado, telefono_invitado,
      usuario ( nombre, apellido, email )
    `)
    .order('id_cliente', { ascending: false })

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <ClientesClient clientes={clientes || []} />
    </div>
  )
}
