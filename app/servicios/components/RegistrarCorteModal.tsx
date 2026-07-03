'use client'

import { useState } from 'react'
import { X, Scissors, User, CreditCard, Sparkles } from 'lucide-react'
import { registrarCorteDirecto } from '../actions'

type Props = {
  isOpen: boolean
  onClose: () => void
  servicios: any[]
  barberos: any[]
}

export default function RegistrarCorteModal({ isOpen, onClose, servicios, barberos }: Props) {
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  if (!isOpen) return null

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setErrorMsg('')

    const result = await registrarCorteDirecto(formData)

    setIsLoading(false)
    if (result?.error) {
      setErrorMsg(result.error)
    } else {
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-brand-plomo w-full max-w-md rounded-2xl shadow-2xl border border-brand-plomo-light overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-brand-plomo-light">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            Registrar Corte Directo (Walk-in)
          </h2>
          <button onClick={onClose} className="p-2 text-brand-white/60 hover:text-white hover:bg-brand-plomo-light rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form action={handleSubmit} className="p-6 flex flex-col gap-5">
          {errorMsg && (
            <div className="p-3 text-sm text-red-200 bg-red-900/50 border border-red-500/50 rounded-lg">
              {errorMsg}
            </div>
          )}

          {/* Servicio */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
              <Scissors className="w-4 h-4 text-emerald-400" /> Servicio
            </label>
            <select
              name="id_servicio"
              required
              className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-white/20 appearance-none font-semibold text-sm animate-none"
            >
              <option value="">Selecciona el servicio...</option>
              {servicios.map(s => {
                const precio = s.en_promocion && s.precio_promocion !== null ? s.precio_promocion : s.precio
                return (
                  <option key={s.id_servicio} value={s.id_servicio}>
                    {s.nombre_servicio} — ${Number(precio).toFixed(2)} {s.en_promocion ? '(¡PROMO!)' : ''}
                  </option>
                )
              })}
            </select>
          </div>

          {/* Barbero */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-400" /> Barbero Atendió
            </label>
            <select
              name="id_barbero"
              required
              className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-white/20 appearance-none font-semibold text-sm animate-none"
            >
              <option value="">Selecciona el barbero...</option>
              {barberos.map(b => (
                <option key={b.id_usuario} value={b.id_usuario}>
                  {b.nombre} {b.apellido}
                </option>
              ))}
            </select>
          </div>

          {/* Cliente (Opcional) */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-brand-white/80">
              Nombre Cliente (Opcional)
            </label>
            <input
              name="nombre_cliente"
              type="text"
              placeholder="Ej. Juan Pérez (Cliente Walk-in)"
              className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
            />
          </div>

          {/* Método de Pago */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-400" /> Método de Pago
            </label>
            <select
              name="metodo_pago"
              required
              className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-white/20 appearance-none font-semibold text-sm animate-none"
            >
              <option value="efectivo">💵 Efectivo</option>
              <option value="tarjeta">💳 Tarjeta</option>
              <option value="qr">📱 Código QR (QR)</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-brand-plomo-light/35 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg text-brand-white/80 hover:text-white hover:bg-brand-plomo-light transition-colors font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 rounded-lg bg-emerald-500 text-white font-bold hover:bg-emerald-600 shadow-lg transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Registrando...' : 'Registrar Venta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
