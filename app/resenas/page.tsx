import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { obtenerBarberosParaCalificar } from './actions'
import ResenasClient from './components/ResenasClient'

export default async function ResenasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const barberos = await obtenerBarberosParaCalificar()

  return (
    <div className="max-w-xl mx-auto pb-12">
      <ResenasClient barberos={barberos} />
    </div>
  )
}
