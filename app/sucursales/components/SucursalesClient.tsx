'use client'

import { useState } from 'react'
import { Plus, Building2, MapPin, Phone, Edit, Users } from 'lucide-react'
import NuevaSucursalModal from './NuevaSucursalModal'

export default function SucursalesClient({ sucursales }: { sucursales: any[] }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [sucursalToEdit, setSucursalToEdit] = useState<any>(null)

  function openNewSucursal() {
    setSucursalToEdit(null)
    setIsModalOpen(true)
  }

  function openEditSucursal(sucursal: any) {
    setSucursalToEdit(sucursal)
    setIsModalOpen(true)
  }

  return (
    <>
      <div className="flex items-center justify-between mt-2 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-1">
            Gestión de Sucursales
          </h1>
          <p className="text-sm text-brand-white/50">
            Administra las diferentes ubicaciones de tu barbería
          </p>
        </div>
        <button 
          onClick={openNewSucursal}
          className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2.5 rounded-lg font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Nueva Sucursal</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sucursales.map(s => (
          <div key={s.id_sucursal} className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5 relative overflow-hidden group hover:border-brand-white/20 transition-colors shadow-sm flex flex-col">
            
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 border-2 border-blue-500/30 flex items-center justify-center text-blue-400">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-white truncate">{s.nombre_sucursal}</h3>
                <span className="inline-block mt-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border bg-brand-plomo-light text-brand-white/70 border-brand-white/10">
                  {s.ciudad || 'Sin Ciudad'}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 text-sm flex-1">
              {s.direccion && (
                <div className="flex items-center gap-2 text-brand-white/60">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span className="truncate">{s.direccion}</span>
                </div>
              )}
              {s.telefono && (
                <div className="flex items-center gap-2 text-brand-white/60">
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>{s.telefono}</span>
                </div>
              )}
              
              <div className="flex items-center gap-2 text-blue-400 font-medium mt-2">
                <Users className="w-4 h-4 shrink-0" />
                <span>{s.usuario_sucursal?.[0]?.count || 0} empleado(s) asignado(s)</span>
              </div>

              <div className="flex flex-1 items-end pt-4 mt-auto">
                <div className="w-full flex items-center justify-end border-t border-brand-plomo-light/50 pt-3">
                  <button 
                    onClick={() => openEditSucursal(s)}
                    className="p-1.5 bg-brand-plomo-light/50 hover:bg-brand-white/10 text-brand-white/70 hover:text-white rounded-lg transition-colors flex items-center gap-2 text-xs font-semibold px-3"
                  >
                    <Edit className="w-3.5 h-3.5" /> Editar
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <NuevaSucursalModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        editSucursal={sucursalToEdit} 
      />
    </>
  )
}
