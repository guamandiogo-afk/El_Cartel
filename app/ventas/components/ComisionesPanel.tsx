'use client'

import { useState } from 'react'
import { Percent, Save, ChevronDown, ChevronUp } from 'lucide-react'
import { actualizarComision } from '../actions'

type Barbero = {
  id_usuario: number
  nombre: string
  apellido: string
  configuracion_comision?: { porcentaje_servicio: number; porcentaje_producto: number }[] | null
}

export default function ComisionesPanel({ barberos }: { barberos: Barbero[] }) {
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [saving, setSaving] = useState<number | null>(null)
  const [msgs, setMsgs] = useState<Record<number, string>>({})

  async function handleSave(e: React.FormEvent<HTMLFormElement>, id: number) {
    e.preventDefault()
    setSaving(id)
    const fd = new FormData(e.currentTarget)
    const result = await actualizarComision(fd)
    setSaving(null)
    setMsgs(prev => ({ ...prev, [id]: result.error ? `❌ ${result.error}` : '✅ Guardado' }))
    setTimeout(() => setMsgs(prev => ({ ...prev, [id]: '' })), 3000)
  }

  return (
    <div className="flex flex-col gap-3">
      {barberos.map(b => {
        const comision = b.configuracion_comision?.[0]
        const isExpanded = expandedId === b.id_usuario
        return (
          <div key={b.id_usuario} className="bg-brand-black border border-brand-plomo-light rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setExpandedId(isExpanded ? null : b.id_usuario)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-brand-plomo-light/10 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-brand-plomo border border-brand-plomo-light flex items-center justify-center text-xs font-bold text-white">
                  {b.nombre[0]}{b.apellido[0]}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-white">{b.nombre} {b.apellido}</p>
                  <p className="text-xs text-brand-white/40">
                    Servicio: {comision?.porcentaje_servicio ?? 50}% · Producto: {comision?.porcentaje_producto ?? 10}%
                  </p>
                </div>
              </div>
              {isExpanded ? <ChevronUp className="w-4 h-4 text-brand-white/40" /> : <ChevronDown className="w-4 h-4 text-brand-white/40" />}
            </button>

            {isExpanded && (
              <form onSubmit={(e) => handleSave(e, b.id_usuario)} className="px-5 pb-5 flex flex-col gap-4 border-t border-brand-plomo-light/30 pt-4">
                <input type="hidden" name="id_barbero" value={b.id_usuario} />

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-brand-white/60">% Ganancia por Servicio (Corte)</label>
                    <div className="relative">
                      <input
                        type="number"
                        name="porcentaje_servicio"
                        min="0" max="100" step="0.5"
                        defaultValue={comision?.porcentaje_servicio ?? 50}
                        className="w-full pl-4 pr-8 py-2.5 bg-brand-plomo border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20"
                      />
                      <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-brand-white/40" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-brand-white/60">% Ganancia por Producto</label>
                    <div className="relative">
                      <input
                        type="number"
                        name="porcentaje_producto"
                        min="0" max="100" step="0.5"
                        defaultValue={comision?.porcentaje_producto ?? 10}
                        className="w-full pl-4 pr-8 py-2.5 bg-brand-plomo border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20"
                      />
                      <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-brand-white/40" />
                    </div>
                  </div>
                </div>

                {msgs[b.id_usuario] && (
                  <p className="text-xs text-brand-white/70">{msgs[b.id_usuario]}</p>
                )}

                <button type="submit" disabled={saving === b.id_usuario}
                  className="flex items-center gap-2 self-end px-5 py-2 bg-white text-brand-black rounded-lg text-sm font-bold hover:bg-white/90 transition-colors disabled:opacity-50">
                  <Save className="w-4 h-4" />
                  {saving === b.id_usuario ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </form>
            )}
          </div>
        )
      })}
    </div>
  )
}
