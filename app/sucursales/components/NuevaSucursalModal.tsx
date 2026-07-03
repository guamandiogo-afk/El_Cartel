'use client'

import { useState, useEffect } from 'react'
import { X, Building2, MapPin, Phone, Building } from 'lucide-react'
import { crearSucursal, editarSucursal } from '../actions'

export default function NuevaSucursalModal({
  isOpen,
  onClose,
  editSucursal = null
}: {
  isOpen: boolean;
  onClose: () => void;
  editSucursal?: any | null;
}) {
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const isEditing = !!editSucursal

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('')
      setSuccessMsg('')
    }
  }, [isOpen, editSucursal])

  if (!isOpen) return null

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setErrorMsg('')
    setSuccessMsg('')

    const formData = new FormData(e.currentTarget)
    let result

    if (isEditing) {
      result = await editarSucursal(editSucursal.id_sucursal, formData)
    } else {
      result = await crearSucursal(formData)
    }

    setIsLoading(false)
    if (result.error) {
      setErrorMsg(result.error)
    } else {
      setSuccessMsg(isEditing ? '✅ Sucursal actualizada' : '✅ Sucursal creada')
      setTimeout(() => {
        onClose()
      }, 1500)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-brand-plomo w-full max-w-lg rounded-2xl shadow-2xl border border-brand-plomo-light overflow-hidden flex flex-col">
        
        <div className="flex items-center justify-between p-5 border-b border-brand-plomo-light">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-400" />
            {isEditing ? 'Editar Sucursal' : 'Nueva Sucursal'}
          </h2>
          <button onClick={onClose} className="p-2 text-brand-white/60 hover:text-white hover:bg-brand-plomo-light rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {errorMsg && <div className="p-3 mb-4 text-sm text-red-200 bg-red-900/50 border border-red-500/50 rounded-lg">{errorMsg}</div>}
          {successMsg && <div className="p-3 mb-4 text-sm text-green-200 bg-green-900/50 border border-green-500/50 rounded-lg">{successMsg}</div>}

          <form id="sucursalForm" onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5">Nombre de la Sucursal</label>
              <input type="text" name="nombre_sucursal" defaultValue={editSucursal?.nombre_sucursal} required placeholder="Ej. Central, Norte, etc." className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5"/> Dirección</label>
              <input type="text" name="direccion" defaultValue={editSucursal?.direccion} placeholder="Dirección completa" className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20" />
            </div>
            <div className="grid grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5"><Building className="w-3.5 h-3.5"/> Ciudad</label>
                <input type="text" name="ciudad" defaultValue={editSucursal?.ciudad} placeholder="Ciudad" className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5"/> Teléfono</label>
                <input type="tel" name="telefono" defaultValue={editSucursal?.telefono} placeholder="Teléfono" className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20" />
              </div>
            </div>
          </form>
        </div>

        <div className="p-5 border-t border-brand-plomo-light flex justify-end gap-3 bg-brand-black/30">
          <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg font-medium text-brand-white/80 hover:text-white hover:bg-brand-plomo-light transition-colors">
            Cancelar
          </button>
          <button type="submit" form="sucursalForm" disabled={isLoading} className={`px-6 py-2.5 rounded-lg font-bold text-white shadow-lg transition-all disabled:opacity-50 ${isEditing ? 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/20' : 'bg-blue-500 hover:bg-blue-600 shadow-blue-500/20'}`}>
            {isLoading ? 'Guardando...' : (isEditing ? 'Actualizar' : 'Crear')}
          </button>
        </div>

      </div>
    </div>
  )
}
