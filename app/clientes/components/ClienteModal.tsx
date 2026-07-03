'use client'

import { useState } from 'react'
import { X, User, Phone, Plus, Pencil } from 'lucide-react'
import { crearCliente, editarCliente } from '../actions'

type Props = {
  isOpen: boolean
  onClose: () => void
  clienteEditar?: any
}

export default function ClienteModal({ isOpen, onClose, clienteEditar }: Props) {
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  if (!isOpen) return null

  const isEdit = !!clienteEditar

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setErrorMsg('')

    const result = isEdit
      ? await editarCliente(clienteEditar.id_cliente, formData)
      : await crearCliente(formData)

    setIsLoading(false)
    if (result?.error) {
      setErrorMsg(result.error)
    } else {
      onClose()
    }
  }

  const nombre = isEdit ? (clienteEditar.usuario ? `${clienteEditar.usuario.nombre} ${clienteEditar.usuario.apellido}` : clienteEditar.nombre_invitado) : ''
  const telefono = isEdit ? (clienteEditar.telefono_invitado || '') : ''

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-brand-plomo w-full max-w-md rounded-2xl shadow-2xl border border-brand-plomo-light overflow-hidden">

        <div className="flex items-center justify-between p-5 border-b border-brand-plomo-light">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            {isEdit ? <Pencil className="w-5 h-5 text-yellow-400" /> : <Plus className="w-5 h-5 text-green-400" />}
            {isEdit ? 'Editar Cliente' : 'Nuevo Cliente'}
          </h2>
          <button onClick={onClose} className="p-2 text-brand-white/60 hover:text-white hover:bg-brand-plomo-light rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form action={handleSubmit} className="p-6 flex flex-col gap-5">
          {errorMsg && (
            <div className="p-3 text-sm text-red-200 bg-red-900/50 border border-red-500/50 rounded-lg">{errorMsg}</div>
          )}

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
              <User className="w-4 h-4" /> Nombre completo
            </label>
            <input
              name="nombre"
              required
              defaultValue={nombre}
              placeholder="Ej. Juan Pérez"
              className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
              <Phone className="w-4 h-4" /> Teléfono (opcional)
            </label>
            <input
              name="telefono"
              defaultValue={telefono}
              placeholder="Ej. 70012345"
              className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
            />
          </div>

          {!isEdit && (
            <>
              <div className="border-t border-brand-plomo-light my-2 pt-4">
                <h3 className="text-xs font-bold text-red-500 uppercase tracking-wider mb-2">Credenciales (Opcional - Crear Cuenta de Usuario)</h3>
                <p className="text-[10px] text-brand-white/40 mb-3">Si completas estos campos, el cliente podrá iniciar sesión en el sistema para agendar y dejar reseñas.</p>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-brand-white/80">
                  Correo Electrónico
                </label>
                <input
                  name="email"
                  type="email"
                  placeholder="cliente@correo.com"
                  className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-brand-white/80">
                  Contraseña
                </label>
                <input
                  name="password"
                  type="password"
                  placeholder="Contraseña del cliente"
                  className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg text-brand-white/80 hover:text-white hover:bg-brand-plomo-light transition-colors font-medium">
              Cancelar
            </button>
            <button type="submit" disabled={isLoading} className="px-6 py-2.5 rounded-lg bg-white text-brand-black font-bold hover:bg-white/90 shadow-lg transition-colors disabled:opacity-50">
              {isLoading ? 'Guardando...' : (isEdit ? 'Guardar Cambios' : 'Crear Cliente')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
