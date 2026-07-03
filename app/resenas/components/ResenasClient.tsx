'use client'

import { useState } from 'react'
import { Star, MessageSquare, Sparkles, Check, AlertCircle } from 'lucide-react'
import { crearResena } from '../actions'

type Props = {
  barberos: any[]
}

export default function ResenasClient({ barberos }: Props) {
  const [selectedItem, setSelectedItem] = useState('') // Guardará "id_barbero-id_reserva"
  const [estrellas, setEstrellas] = useState(5)
  const [hoverEstrellas, setHoverEstrellas] = useState<number | null>(null)
  const [comentario, setComentario] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [msgType, setMsgType] = useState<'success' | 'error'>('success')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedItem) {
      setMsg('Por favor selecciona un servicio realizado')
      setMsgType('error')
      return
    }

    setIsLoading(true)
    setMsg('')

    const [idBarbero, idReserva] = selectedItem.split('-').map(Number)

    const res = await crearResena(idBarbero, estrellas, comentario, idReserva)

    if (res?.error) {
      setMsg(res.error)
      setMsgType('error')
    } else {
      setMsg('¡Gracias! Tu reseña ha sido enviada de forma 100% anónima.')
      setMsgType('success')
      setComentario('')
      setEstrellas(5)
      setSelectedItem('')
    }
    setIsLoading(false)
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header */}
      <div className="mt-2">
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Star className="w-7 h-7 text-red-500 fill-red-500" />
          Calificar mi Servicio
        </h1>
        <p className="text-sm text-brand-white/50 mt-1">
          Tu reseña será totalmente anónima y solo la verá la administración para mejorar el servicio.
        </p>
      </div>

      <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6 shadow-md">
        {barberos.length === 0 ? (
          <div className="py-8 text-center text-brand-white/40 flex flex-col items-center gap-2">
            <Sparkles className="w-8 h-8 opacity-30" />
            <p className="text-sm font-semibold">No tienes servicios completados pendientes de calificar.</p>
            <p className="text-xs">Las calificaciones se habilitan automáticamente después de que asistas a tu cita.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            
            {/* Seleccionar Servicio */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-brand-white/80">Selecciona el servicio que deseas calificar</label>
              <select
                value={selectedItem}
                onChange={e => setSelectedItem(e.target.value)}
                required
                className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-red-500/25 appearance-none cursor-pointer"
              >
                <option value="">Selecciona una cita reciente...</option>
                {barberos.map((b, idx) => {
                  const fechaFormateada = new Date(b.fecha).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })
                  return (
                    <option key={idx} value={`${b.id_usuario}-${b.id_reserva}`}>
                      {b.nombre} {b.apellido} — {fechaFormateada}
                    </option>
                  )
                })}
              </select>
            </div>

            {/* Calificación por estrellas */}
            <div className="flex flex-col gap-2 items-center my-2">
              <label className="text-sm font-medium text-brand-white/80 self-start">Calificación</label>
              <div className="flex items-center gap-2 py-3">
                {[1, 2, 3, 4, 5].map((index) => {
                  const active = hoverEstrellas !== null ? index <= hoverEstrellas : index <= estrellas
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setEstrellas(index)}
                      onMouseEnter={() => setHoverEstrellas(index)}
                      onMouseLeave={() => setHoverEstrellas(null)}
                      className="p-1 hover:scale-125 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`w-10 h-10 transition-colors ${
                          active ? 'text-yellow-400 fill-yellow-400' : 'text-brand-white/20'
                        }`}
                      />
                    </button>
                  )
                })}
              </div>
              <span className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                {estrellas === 5 ? 'Excelente ★★★★★' : estrellas === 4 ? 'Muy Bueno ★★★★' : estrellas === 3 ? 'Bueno ★★★' : estrellas === 2 ? 'Regular ★★' : 'Malo ★'}
              </span>
            </div>

            {/* Comentario */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-brand-white/40" />
                ¿Alguna sugerencia o comentario? (Opcional)
              </label>
              <textarea
                value={comentario}
                onChange={e => setComentario(e.target.value)}
                placeholder="Escribe tu opinión de forma libre..."
                rows={4}
                className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-xl text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-red-500/25 resize-none"
              />
            </div>

            {msg && (
              <div className={`p-4 text-xs font-semibold rounded-xl flex items-center gap-2.5 border ${
                msgType === 'success' ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30' : 'bg-red-950/40 text-red-300 border-red-500/30'
              }`}>
                {msgType === 'success' ? <Check className="w-5 h-5 shrink-0 text-emerald-400" /> : <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />}
                {msg}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-red-500 text-white font-black text-xs uppercase tracking-wider rounded-xl hover:bg-red-600 transition-colors shadow-lg cursor-pointer disabled:opacity-50"
            >
              {isLoading ? 'Enviando...' : 'Enviar Calificación Anónima'}
            </button>

          </form>
        )}
      </div>

    </div>
  )
}
