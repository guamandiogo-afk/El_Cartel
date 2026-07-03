'use client'

import { useState } from 'react'
import { ClipboardCheck, LogIn, LogOut, Clock, CalendarDays, CheckCircle2, XCircle } from 'lucide-react'
import { marcarAsistencia } from '../actions'

type Props = {
  registros: any[]
  registroHoy: any | null
  usuario: any
}

export default function AsistenciaClient({ registros, registroHoy, usuario }: Props) {
  const [isLoading, setIsLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [msgType, setMsgType] = useState<'success' | 'error'>('success')
  const [localRegistroHoy, setLocalRegistroHoy] = useState(registroHoy)

  const entradaMarcada = !!localRegistroHoy?.hora_entrada
  const salidaMarcada = !!localRegistroHoy?.hora_salida

  async function handleMarcar(tipo: 'entrada' | 'salida') {
    setIsLoading(true)
    setMsg('')

    const result = await marcarAsistencia(tipo)

    if (result?.error) {
      setMsg(result.error)
      setMsgType('error')
    } else {
      const hora = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      if (tipo === 'entrada') {
        setMsg(`✅ Entrada registrada correctamente a las ${hora}`)
        setLocalRegistroHoy({ ...localRegistroHoy, hora_entrada: new Date().toISOString() })
      } else {
        setMsg(`🚪 Salida registrada correctamente a las ${hora}`)
        setLocalRegistroHoy({ ...localRegistroHoy, hora_salida: new Date().toISOString() })
      }
      setMsgType('success')
    }
    setIsLoading(false)
  }

  function formatHora(isoString: string | null) {
    if (!isoString) return '—'
    return new Date(isoString).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }

  function formatFecha(fechaStr: string) {
    return new Date(fechaStr + 'T12:00:00').toLocaleDateString('es-ES', {
      weekday: 'long', day: 'numeric', month: 'long'
    })
  }

  const hoyStr = new Date().toLocaleDateString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })

  return (
    <div className="flex flex-col gap-8">

      {/* Header */}
      <div className="mt-2">
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <ClipboardCheck className="w-7 h-7 text-red-500" />
          Marcar Asistencia
        </h1>
        <p className="text-sm text-brand-white/50 mt-1 capitalize">{hoyStr}</p>
      </div>

      {/* Tarjeta de Estado Actual */}
      <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6 shadow-md">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center justify-center">
            <Clock className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Estado de Hoy</h2>
            <p className="text-[11px] text-brand-white/40 font-semibold">
              {usuario?.nombre} {usuario?.apellido}
            </p>
          </div>
        </div>

        {/* Estado Visual */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className={`p-4 rounded-xl border flex flex-col items-center gap-2 ${
            entradaMarcada
              ? 'bg-emerald-500/10 border-emerald-500/25'
              : 'bg-brand-black/40 border-brand-plomo-light/40'
          }`}>
            <LogIn className={`w-6 h-6 ${entradaMarcada ? 'text-emerald-400' : 'text-brand-white/25'}`} />
            <span className="text-[11px] font-bold text-brand-white/60 uppercase tracking-wider">Entrada</span>
            <span className={`text-lg font-black ${entradaMarcada ? 'text-emerald-400' : 'text-brand-white/20'}`}>
              {formatHora(localRegistroHoy?.hora_entrada)}
            </span>
          </div>
          <div className={`p-4 rounded-xl border flex flex-col items-center gap-2 ${
            salidaMarcada
              ? 'bg-red-500/10 border-red-500/25'
              : 'bg-brand-black/40 border-brand-plomo-light/40'
          }`}>
            <LogOut className={`w-6 h-6 ${salidaMarcada ? 'text-red-400' : 'text-brand-white/25'}`} />
            <span className="text-[11px] font-bold text-brand-white/60 uppercase tracking-wider">Salida</span>
            <span className={`text-lg font-black ${salidaMarcada ? 'text-red-400' : 'text-brand-white/20'}`}>
              {formatHora(localRegistroHoy?.hora_salida)}
            </span>
          </div>
        </div>

        {/* Feedback */}
        {msg && (
          <div className={`p-3.5 mb-5 text-xs font-semibold rounded-xl border ${
            msgType === 'success'
              ? 'text-emerald-200 bg-emerald-950/40 border-emerald-500/30'
              : 'text-red-200 bg-red-950/40 border-red-500/30'
          }`}>
            {msg}
          </div>
        )}

        {/* Botones */}
        <div className="flex gap-3">
          <button
            onClick={() => handleMarcar('entrada')}
            disabled={isLoading || entradaMarcada}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-emerald-500 text-white font-extrabold rounded-xl hover:bg-emerald-600 transition-all duration-200 shadow-lg text-xs uppercase tracking-wider cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <LogIn className="w-4 h-4" />
            {entradaMarcada ? 'Entrada Marcada ✓' : 'Marcar Entrada'}
          </button>
          <button
            onClick={() => handleMarcar('salida')}
            disabled={isLoading || !entradaMarcada || salidaMarcada}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-red-500 text-white font-extrabold rounded-xl hover:bg-red-600 transition-all duration-200 shadow-lg text-xs uppercase tracking-wider cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <LogOut className="w-4 h-4" />
            {salidaMarcada ? 'Salida Marcada ✓' : 'Marcar Salida'}
          </button>
        </div>
      </div>

      {/* Historial */}
      <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6 shadow-md">
        <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-brand-white/60" />
          Historial de Asistencia
        </h2>

        {registros.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-brand-white/30 gap-2">
            <ClipboardCheck className="w-10 h-10 opacity-20" />
            <p className="text-xs font-semibold">No hay registros de asistencia aún</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {registros.map((r: any, i: number) => (
              <div key={r.id_asistencia || i} className="flex items-center justify-between p-3.5 bg-brand-black/30 border border-brand-plomo-light/25 rounded-xl hover:border-brand-plomo-light/60 transition-colors">
                <div className="flex items-center gap-3">
                  {r.hora_entrada && r.hora_salida ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-yellow-500 shrink-0" />
                  )}
                  <span className="text-xs font-bold text-brand-white/80 capitalize">
                    {formatFecha(r.fecha)}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-brand-white/60">
                  <span className="flex items-center gap-1">
                    <LogIn className="w-3 h-3 text-emerald-500" />
                    {formatHora(r.hora_entrada)}
                  </span>
                  <span className="flex items-center gap-1">
                    <LogOut className="w-3 h-3 text-red-500" />
                    {formatHora(r.hora_salida)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
