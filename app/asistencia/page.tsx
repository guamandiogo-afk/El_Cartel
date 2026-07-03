import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { obtenerHistorialAsistencia } from './actions'
import AsistenciaClient from './components/AsistenciaClient'

export default async function AsistenciaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { registros, registroHoy, usuario } = await obtenerHistorialAsistencia()

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <AsistenciaClient
        registros={registros}
        registroHoy={registroHoy}
        usuario={usuario}
      />
    </div>
  )
}
