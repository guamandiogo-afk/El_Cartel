'use client'

import { useState, useEffect } from 'react'
import { Settings, Moon, Sun, User, Camera, Check, AlertCircle } from 'lucide-react'
import { actualizarFotoPerfil } from '../actions'

type Props = {
  usuario: any
}

export default function ConfiguracionClient({ usuario }: Props) {
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [fotoUrl, setFotoUrl] = useState(usuario?.foto_perfil || '')
  const [isSaving, setIsSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [msgType, setMsgType] = useState<'success' | 'error'>('success')

  useEffect(() => {
    const theme = localStorage.getItem('theme') || 'dark'
    setIsDarkMode(theme === 'dark')
  }, [])

  function handleThemeToggle() {
    const nextMode = !isDarkMode ? 'dark' : 'light'
    setIsDarkMode(!isDarkMode)
    localStorage.setItem('theme', nextMode)
    document.documentElement.classList.toggle('light-theme', nextMode === 'light')
  }

  async function handleSaveFoto(e: React.FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    setMsg('')

    const res = await actualizarFotoPerfil(fotoUrl)
    if (res?.error) {
      setMsg(res.error)
      setMsgType('error')
    } else {
      setMsg('Foto de perfil actualizada correctamente')
      setMsgType('success')
    }
    setIsSaving(false)
  }

  const iniciales = `${usuario?.nombre?.[0] || ''}${usuario?.apellido?.[0] || ''}`.toUpperCase()

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="mt-2">
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Settings className="w-7 h-7 text-red-500" />
          Configuración
        </h1>
        <p className="text-sm text-brand-white/50 mt-1">
          Ajustes de apariencia y cuenta de usuario
        </p>
      </div>

      {/* Secciones */}
      <div className="flex flex-col gap-6">
        
        {/* Modo Oscuro / Claro */}
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6 shadow-md">
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            {isDarkMode ? <Moon className="w-5 h-5 text-red-500" /> : <Sun className="w-5 h-5 text-yellow-500" />}
            Apariencia del Sistema
          </h2>
          <div className="flex items-center justify-between bg-brand-black/30 border border-brand-plomo-light/35 p-4 rounded-xl">
            <div>
              <p className="text-xs font-bold text-white">Modo Nocturno (Oscuro)</p>
              <p className="text-[10px] text-brand-white/40 font-semibold mt-0.5">Activa o desactiva la interfaz de color oscuro</p>
            </div>
            
            {/* Toggle Switch */}
            <button
              onClick={handleThemeToggle}
              className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-all duration-300 ${
                isDarkMode ? 'bg-red-500 justify-end' : 'bg-brand-plomo-light justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-white shadow-md transition-all duration-300" />
            </button>
          </div>
        </div>

        {/* Foto de Perfil */}
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6 shadow-md">
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-red-500" />
            Foto de Perfil
          </h2>
          
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Preview */}
            <div className="relative group w-24 h-24 rounded-full bg-brand-plomo-light flex items-center justify-center text-white text-3xl font-bold border-2 border-brand-plomo-light overflow-hidden shrink-0 shadow-inner">
              {fotoUrl ? (
                <img src={fotoUrl} alt="Perfil" className="w-full h-full object-cover" />
              ) : (
                iniciales || <User className="w-12 h-12 text-brand-white/40" />
              )}
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-6 h-6 text-white" />
              </div>
            </div>

            {/* Formulario */}
            <form onSubmit={handleSaveFoto} className="flex-1 w-full flex flex-col gap-4">
              <div>
                <label className="text-[11px] font-bold text-brand-white/50 uppercase tracking-wider block mb-1.5">Enlace de tu foto (URL)</label>
                <input
                  type="url"
                  placeholder="https://ejemplo.com/mi-foto.png"
                  value={fotoUrl}
                  onChange={e => setFotoUrl(e.target.value)}
                  className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500/40 transition-all"
                />
              </div>

              {msg && (
                <div className={`p-3 text-xs font-semibold rounded-lg flex items-center gap-2 border ${
                  msgType === 'success' ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30' : 'bg-red-950/40 text-red-300 border-red-500/30'
                }`}>
                  {msgType === 'success' ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                  {msg}
                </div>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="w-full md:w-auto md:self-start px-5 py-2.5 bg-red-500 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl hover:bg-red-600 transition-colors shadow-lg cursor-pointer disabled:opacity-50"
              >
                {isSaving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  )
}
