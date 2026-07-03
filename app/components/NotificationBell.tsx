'use client'

import { useState, useEffect, useRef } from 'react'
import { Bell, Check, Mail, MessageSquare } from 'lucide-react'
import Link from 'next/link'
import { obtenerMensajesNoLeidos, marcarMensajeLeido } from '../mensajes/actions'

export default function NotificationBell() {
  const [mensajes, setMensajes] = useState<any[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Cargar notificaciones al montar
  useEffect(() => {
    async function loadNotifications() {
      const data = await obtenerMensajesNoLeidos()
      setMensajes(data)
    }
    loadNotifications()

    // Poll cada 30 segundos de forma segura
    const interval = setInterval(loadNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  // Cerrar al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  async function handleMarkRead(e: React.MouseEvent, id: number) {
    e.stopPropagation()
    e.preventDefault()
    
    // Optimistic UI update
    setMensajes(prev => prev.filter(m => m.id_mensaje !== id))
    
    await marcarMensajeLeido(id)
  }

  const unreadCount = mensajes.length

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Botón Campana */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 bg-brand-plomo border border-brand-plomo-light hover:border-brand-white/20 text-brand-white hover:text-white rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
        aria-label="Notificaciones"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white shadow-lg animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Menú Desplegable */}
      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-80 bg-brand-plomo border border-brand-plomo-light/80 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in-50 slide-in-from-top-2 duration-200">
          
          {/* Header */}
          <div className="p-4 border-b border-brand-plomo-light/50 flex items-center justify-between bg-brand-black/25">
            <span className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              Notificaciones
            </span>
            {unreadCount > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 font-bold">
                {unreadCount} nuevas
              </span>
            )}
          </div>

          {/* Listado */}
          <div className="max-h-[280px] overflow-y-auto divide-y divide-brand-plomo-light/30">
            {unreadCount === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-brand-white/40 gap-2">
                <Mail className="w-8 h-8 opacity-25" />
                <p className="text-xs font-semibold">No tienes mensajes nuevos</p>
              </div>
            ) : (
              mensajes.map(m => (
                <div
                  key={m.id_mensaje}
                  className="p-4 hover:bg-brand-black/20 transition-colors flex items-start justify-between gap-3 group relative"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      De: {m.emisor?.nombre} {m.emisor?.apellido}
                    </p>
                    <p className="text-xs text-brand-white/70 mt-1 line-clamp-2 leading-relaxed">
                      {m.mensaje}
                    </p>
                    <p className="text-[9px] text-brand-white/40 mt-1.5 font-medium">
                      {new Date(m.fecha_envio).toLocaleTimeString('es-ES', {
                        hour: '2-digit',
                        minute: '2-digit',
                        day: 'numeric',
                        month: 'short'
                      })}
                    </p>
                  </div>
                  <button
                    onClick={(e) => handleMarkRead(e, m.id_mensaje)}
                    className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors cursor-pointer shrink-0"
                    title="Marcar como leído"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <Link
            href="/mensajes"
            onClick={() => setIsOpen(false)}
            className="block text-center py-3 bg-brand-black/45 border-t border-brand-plomo-light/50 text-xs font-bold text-brand-white/60 hover:text-white hover:bg-brand-black/70 transition-colors"
          >
            Ver todos los mensajes
          </Link>
        </div>
      )}
    </div>
  )
}
