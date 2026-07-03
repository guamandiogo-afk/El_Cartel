'use client'

import { useState } from 'react'
import { X, Calendar, Clock, User, Scissors, CheckCircle2 } from 'lucide-react'
import { crearReserva } from '../actions'

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  barberos: any[];
  servicios: any[];
  clientes: any[];
}

export default function NuevaReservaModal({ isOpen, onClose, barberos, servicios, clientes }: ModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  if (!isOpen) return null

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setErrorMsg('')
    
    const result = await crearReserva(formData)
    
    if (result?.error) {
      setErrorMsg(result.error)
      setIsLoading(false)
    } else {
      setIsLoading(false)
      onClose() // Cerrar modal al éxito
    }
  }

  // Generar opciones de hora (9:00 a 21:00 cada 30 min)
  const timeOptions = []
  for (let hour = 9; hour <= 21; hour++) {
    timeOptions.push(`${hour.toString().padStart(2, '0')}:00`)
    if (hour < 21) {
      timeOptions.push(`${hour.toString().padStart(2, '0')}:30`)
    }
  }

  // Fecha por defecto: hoy
  const todayStr = new Date().toISOString().split('T')[0]

  const defaultBarbero = barberos.length === 1 ? barberos[0].id_usuario.toString() : ""

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-brand-plomo w-full max-w-lg rounded-2xl shadow-2xl border border-brand-plomo-light overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between p-5 border-b border-brand-plomo-light">
          <h2 className="text-xl font-bold text-white">Añadir Nueva Reserva</h2>
          <button onClick={onClose} className="p-2 text-brand-white/60 hover:text-white hover:bg-brand-plomo-light rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Modal */}
        <div className="p-6 overflow-y-auto">
          {errorMsg && (
            <div className="p-3 mb-4 text-sm text-red-200 bg-red-900/50 border border-red-500/50 rounded-lg">
              {errorMsg}
            </div>
          )}

          <form id="reservaForm" action={handleSubmit} className="flex flex-col gap-5">
            
            {/* Cliente */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
                <User className="w-4 h-4" /> Cliente
              </label>
              <select 
                name="id_cliente" 
                required 
                className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-white/20 appearance-none"
              >
                <option value="">Selecciona un cliente...</option>
                {clientes.map(cli => (
                  <option key={cli.id_cliente} value={cli.id_cliente}>
                    {cli.nombre_invitado || (cli.usuario ? `${cli.usuario.nombre} ${cli.usuario.apellido}` : 'Cliente')} 
                    {cli.telefono_invitado ? ` (${cli.telefono_invitado})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Barbero */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
                <Scissors className="w-4 h-4" /> Barbero
              </label>
              <select 
                name="id_barbero" 
                required 
                defaultValue={defaultBarbero}
                className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-white/20 appearance-none"
              >
                {barberos.length > 1 && <option value="">¿Con quién será el turno?</option>}
                {barberos.map(barbero => (
                  <option key={barbero.id_usuario} value={barbero.id_usuario}>
                    {barbero.nombre} {barbero.apellido}
                  </option>
                ))}
              </select>
            </div>

            {/* Servicio */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
                <Scissors className="w-4 h-4" /> Servicio Principal
              </label>
              <select 
                name="id_servicio" 
                required 
                className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-white/20 appearance-none"
              >
                <option value="">Selecciona el servicio...</option>
                {servicios.map(serv => {
                  const precioMostrado = serv.en_promocion ? serv.precio_promocion : serv.precio;
                  const promoLabel = serv.en_promocion ? " (¡PROMO!)" : "";
                  return (
                    <option key={serv.id_servicio} value={serv.id_servicio}>
                      {serv.nombre_servicio} - ${Number(precioMostrado).toFixed(2)}{promoLabel} ({serv.duracion_min} min)
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Estado */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Estado Inicial de la Cita
              </label>
              <select 
                name="estado" 
                required 
                defaultValue="pendiente"
                className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-white/20 appearance-none font-semibold"
              >
                <option value="pendiente">⏳ Pendiente (Reserva futura)</option>
                <option value="confirmada">📅 Confirmada</option>
                <option value="completada">✅ Completada (Atendido / Corte realizado)</option>
              </select>
            </div>

            {/* Fecha y Hora */}
            <div className="flex gap-4">
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Fecha
                </label>
                <input 
                  type="date" 
                  name="fecha" 
                  required 
                  defaultValue={todayStr}
                  className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-white/20"
                />
              </div>
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Hora
                </label>
                <select 
                  name="hora" 
                  required 
                  className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-white/20 appearance-none"
                >
                  <option value="">Hora...</option>
                  {timeOptions.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
            </div>

          </form>
        </div>

        {/* Footer Modal */}
        <div className="p-5 border-t border-brand-plomo-light flex justify-end gap-3 bg-brand-black/30">
          <button 
            type="button" 
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg font-medium text-brand-white/80 hover:text-white hover:bg-brand-plomo-light transition-colors"
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            form="reservaForm"
            disabled={isLoading}
            className="px-6 py-2.5 rounded-lg font-bold bg-white text-brand-black hover:bg-white/90 shadow-lg transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Guardando...' : 'Agendar Cita'}
          </button>
        </div>

      </div>
    </div>
  )
}
