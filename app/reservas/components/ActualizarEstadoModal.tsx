'use client'

import { useState } from 'react'
import { X, Calendar, Clock, User, Scissors, CheckCircle2, AlertTriangle, ShieldCheck, ShoppingBag } from 'lucide-react'
import { actualizarEstadoReserva } from '../actions'

type ActualizarEstadoModalProps = {
  isOpen: boolean;
  onClose: () => void;
  reserva: any;
}

export default function ActualizarEstadoModal({ isOpen, onClose, reserva }: ActualizarEstadoModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  if (!isOpen || !reserva) return null

  const d = new Date(reserva.fecha)
  const dateStr = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
  const timeStr = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })

  const cli = reserva.cliente
  const clienteNombre = cli?.usuario ? `${cli.usuario.nombre} ${cli.usuario.apellido}` : (cli?.nombre_invitado || 'Cliente')
  const servicioNombre = reserva.servicio?.nombre_servicio || 'Servicio'
  const precioServicio = reserva.servicio?.precio || 0

  // Obtener productos
  const ventas = reserva.venta || []
  const productosComprados: string[] = []
  ventas.forEach((v: any) => {
    const detalles = v.detalle_venta || []
    detalles.forEach((d: any) => {
      if (d.producto?.nombre_producto) {
        productosComprados.push(d.producto.nombre_producto)
      }
    })
  })

  async function handleStatusChange(nuevoEstado: string) {
    setIsLoading(true)
    setErrorMsg('')
    setSuccessMsg('')

    const result = await actualizarEstadoReserva(reserva.id_reserva, nuevoEstado)
    setIsLoading(false)

    if (result?.error) {
      setErrorMsg(result.error)
    } else {
      setSuccessMsg(`✅ Reserva marcada como: ${nuevoEstado}`)
      setTimeout(() => {
        onClose()
      }, 1000)
    }
  }

  function estadoBadgeStyle(estado: string) {
    const map: Record<string, string> = {
      pendiente: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      confirmada: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      completada: 'bg-green-500/20 text-green-400 border-green-500/30',
      cancelada: 'bg-red-500/20 text-red-400 border-red-500/30',
    }
    return map[estado] || 'bg-brand-plomo text-white border-brand-white/10'
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-brand-plomo w-full max-w-md rounded-2xl shadow-2xl border border-brand-plomo-light overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-brand-plomo-light">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            Detalle de la Cita
          </h2>
          <button onClick={onClose} className="p-2 text-brand-white/60 hover:text-white hover:bg-brand-plomo-light rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-5">
          {errorMsg && <div className="p-3 text-sm text-red-200 bg-red-900/50 border border-red-500/50 rounded-lg">{errorMsg}</div>}
          {successMsg && <div className="p-3 text-sm text-green-200 bg-green-900/50 border border-green-500/50 rounded-lg">{successMsg}</div>}

          {/* Info Cita */}
          <div className="flex flex-col gap-3 bg-brand-black/40 p-4 rounded-xl border border-brand-plomo-light/30">
            <div className="flex items-center justify-between">
              <span className={`text-xs px-2 py-0.5 rounded-full border font-bold uppercase ${estadoBadgeStyle(reserva.estado)}`}>
                {reserva.estado}
              </span>
              <span className="text-xs text-brand-white/40">ID: #{reserva.id_reserva}</span>
            </div>

            <div className="flex items-center gap-3 mt-1">
              <div className="w-8 h-8 rounded-full bg-brand-plomo-light flex items-center justify-center font-bold text-white shrink-0">
                {clienteNombre.substring(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-brand-white/50">Cliente</p>
                <p className="text-sm font-semibold text-white truncate">{clienteNombre}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-brand-plomo-light flex items-center justify-center shrink-0">
                <Scissors className="w-4 h-4 text-brand-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-brand-white/50">Servicio solicitado</p>
                <p className="text-sm font-semibold text-white truncate">{servicioNombre} (${Number(precioServicio).toFixed(2)})</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-brand-plomo-light flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4 text-brand-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-brand-white/50">Fecha y Hora</p>
                <p className="text-sm font-semibold text-white truncate capitalize">{dateStr} · {timeStr}</p>
              </div>
            </div>

            {/* Productos Comprados */}
            <div className="border-t border-brand-plomo-light/50 pt-3 mt-1 flex flex-col gap-2">
              <p className="text-xs text-brand-white/50 flex items-center gap-1.5 font-medium">
                <ShoppingBag className="w-3.5 h-3.5 text-blue-400" />
                Productos del cliente:
              </p>
              {productosComprados.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 mt-0.5">
                  {productosComprados.map((prod, idx) => (
                    <span key={idx} className="text-xs bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2.5 py-1 rounded-md font-semibold">
                      📦 {prod}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-brand-white/30 italic">No ha comprado productos adicionales para esta cita.</p>
              )}
            </div>
          </div>

          {/* Cambiar Estado */}
          <div className="flex flex-col gap-2.5">
            <p className="text-xs font-semibold text-brand-white/60">Actualizar Estado de la Cita:</p>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => handleStatusChange('confirmada')}
                disabled={isLoading || reserva.estado === 'confirmada'}
                className="py-2.5 rounded-lg border border-blue-500/30 text-blue-400 bg-blue-500/5 hover:bg-blue-500/10 font-bold text-xs transition-colors disabled:opacity-40"
              >
                Confirmar
              </button>
              <button 
                onClick={() => handleStatusChange('completada')}
                disabled={isLoading || reserva.estado === 'completada'}
                className="py-2.5 rounded-lg border border-green-500/30 text-green-400 bg-green-500/5 hover:bg-green-500/10 font-bold text-xs transition-colors disabled:opacity-40 font-semibold"
              >
                Completar (Atendido)
              </button>
              <button 
                onClick={() => handleStatusChange('pendiente')}
                disabled={isLoading || reserva.estado === 'pendiente'}
                className="py-2.5 rounded-lg border border-yellow-500/30 text-yellow-400 bg-yellow-500/5 hover:bg-yellow-500/10 font-bold text-xs transition-colors disabled:opacity-40 col-span-2"
              >
                Volver a Pendiente
              </button>
              <button 
                onClick={() => handleStatusChange('cancelada')}
                disabled={isLoading || reserva.estado === 'cancelada'}
                className="py-2.5 rounded-lg border border-red-500/30 text-red-400 bg-red-500/5 hover:bg-red-500/10 font-bold text-xs transition-colors disabled:opacity-40 col-span-2"
              >
                Cancelar Cita
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
