'use client'

import { useState } from 'react'
import { Plus, Search, Scissors, DollarSign, Clock, Pencil, Trash2 } from 'lucide-react'
import ServicioModal from './ServicioModal'
import RegistrarCorteModal from './RegistrarCorteModal'
import { eliminarServicio } from '../actions'

type Props = {
  servicios: any[]
  barberos: any[]
}

export default function ServiciosClient({ servicios, barberos }: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isCorteModalOpen, setIsCorteModalOpen] = useState(false)
  const [servicioEditar, setServicioEditar] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState('')

  function handleEditar(servicio: any) {
    setServicioEditar(servicio)
    setIsModalOpen(true)
  }

  function handleNuevo() {
    setServicioEditar(null)
    setIsModalOpen(true)
  }

  async function handleEliminar(id: number) {
    if (!confirm('¿Estás seguro de eliminar este servicio? No se puede eliminar si tiene reservas vinculadas.')) return
    const result = await eliminarServicio(id)
    if (result?.error) alert(result.error)
  }

  const filtrados = servicios.filter(s => {
    const term = searchTerm.toLowerCase()
    return s.nombre_servicio.toLowerCase().includes(term) || (s.descripcion || '').toLowerCase().includes(term)
  })

  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Servicios</h1>
          <p className="text-sm text-brand-white/50 mt-1">Gestiona los cortes y servicios que ofrece tu barbería</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={() => setIsCorteModalOpen(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg font-bold transition-all shadow-lg active:scale-95">
            <Plus className="w-5 h-5" />
            Registrar Corte Directo
          </button>
          <button onClick={handleNuevo} className="flex items-center gap-2 bg-white text-brand-black px-5 py-2.5 rounded-lg font-bold hover:bg-white/90 transition-all shadow-lg active:scale-95">
            <Plus className="w-5 h-5" />
            Nuevo Servicio
          </button>
        </div>
      </div>

      {/* Buscador */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-white/40" />
        <input
          type="text"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="Buscar servicio por nombre..."
          className="w-full pl-11 pr-4 py-3 bg-brand-plomo border border-brand-plomo-light rounded-xl text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
        />
      </div>

      {/* Grid de Servicios */}
      {filtrados.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-brand-white/30 gap-3">
          <Scissors className="w-16 h-16 opacity-20" />
          <p className="text-lg">{searchTerm ? 'No se encontraron resultados' : 'No hay servicios registrados. ¡Crea el primero!'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrados.map((serv: any) => (
            <div key={serv.id_servicio} className="bg-brand-plomo border border-brand-plomo-light rounded-2xl overflow-hidden hover:border-brand-white/20 transition-colors group relative">
              
              {/* Encabezado con gradiente */}
              <div className="bg-gradient-to-r from-blue-900/40 to-brand-plomo p-5 border-b border-brand-plomo-light/30 relative">
                {serv.en_promocion && (
                  <span className="absolute top-4 right-4 bg-green-500 text-white font-extrabold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-white/10 shadow-lg">
                    Promo
                  </span>
                )}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-blue-500/20 rounded-xl shrink-0">
                      <Scissors className="w-5 h-5 text-blue-400" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-white truncate">{serv.nombre_servicio}</h3>
                      {serv.descripcion && (
                        <p className="text-xs text-brand-white/50 mt-0.5 line-clamp-2">{serv.descripcion}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    <span className="text-xs text-brand-white/50 font-medium">Precio</span>
                  </div>
                  {serv.en_promocion ? (
                    <div className="text-right">
                      <span className="text-xs text-brand-white/40 line-through mr-1.5 font-medium">
                        ${Number(serv.precio).toFixed(2)}
                      </span>
                      <span className="text-xl font-bold text-green-400">
                        ${Number(serv.precio_promocion).toFixed(2)}
                      </span>
                      {serv.descripcion_promocion && (
                        <p className="text-[10px] text-green-400 font-semibold mt-0.5">{serv.descripcion_promocion}</p>
                      )}
                    </div>
                  ) : (
                    <span className="text-xl font-bold text-green-400">${Number(serv.precio).toFixed(2)}</span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-yellow-400" />
                    <span className="text-xs text-brand-white/50 font-medium">Duración</span>
                  </div>
                  <span className="text-sm font-bold text-white">{serv.duracion_min} min</span>
                </div>

                {/* Acciones */}
                <div className="flex gap-2 pt-2 border-t border-brand-plomo-light/30 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEditar(serv)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 transition-colors">
                    <Pencil className="w-3 h-3" /> Editar Precio
                  </button>
                  <button onClick={() => handleEliminar(serv.id_servicio)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-colors">
                    <Trash2 className="w-3 h-3" /> Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ServicioModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setServicioEditar(null) }}
        servicioEditar={servicioEditar}
      />

      <RegistrarCorteModal
        isOpen={isCorteModalOpen}
        onClose={() => setIsCorteModalOpen(false)}
        servicios={servicios}
        barberos={barberos}
      />
    </>
  )
}
