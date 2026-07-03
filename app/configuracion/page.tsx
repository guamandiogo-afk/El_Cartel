import { redirect } from 'next/navigation'
import { obtenerUsuarioConfig } from './actions'
import ConfiguracionClient from './components/ConfiguracionClient'

export default async function ConfiguracionPage() {
  const usuario = await obtenerUsuarioConfig()
  if (!usuario) redirect('/login')

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <ConfiguracionClient usuario={usuario} />
    </div>
  )
}
