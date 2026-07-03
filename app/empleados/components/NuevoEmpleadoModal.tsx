'use client'

import { useState, useRef, useEffect } from 'react'
import { X, UserPlus, Upload, Shield, Phone, Mail, IdCard, Lock, UserCog, Power, Building2 } from 'lucide-react'
import { crearEmpleado, editarEmpleado } from '../actions'

export default function NuevoEmpleadoModal({ 
  isOpen, 
  onClose,
  editUser = null,
  sucursales = []
}: { 
  isOpen: boolean; 
  onClose: () => void;
  editUser?: any | null;
  sucursales?: any[];
}) {
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [selectedRole, setSelectedRole] = useState('Barbero')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isEditing = !!editUser

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('')
      setSuccessMsg('')
      setPreviewUrl(editUser?.foto_perfil || null)
      setSelectedRole(editUser?.usuario_rol?.[0]?.rol?.nombre_rol || 'Barbero')
    }
  }, [isOpen, editUser])

  if (!isOpen) return null

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setErrorMsg('')
    setSuccessMsg('')

    const formData = new FormData(e.currentTarget)
    let result

    if (isEditing) {
      result = await editarEmpleado(editUser.id_usuario, formData)
    } else {
      result = await crearEmpleado(formData)
    }

    setIsLoading(false)
    if (result.error) {
      setErrorMsg(result.error)
    } else {
      setSuccessMsg(isEditing ? '✅ Cuenta actualizada exitosamente' : '✅ Cuenta creada exitosamente')
      setTimeout(() => {
        onClose()
      }, 1500)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-brand-plomo w-full max-w-2xl rounded-2xl shadow-2xl border border-brand-plomo-light overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between p-5 border-b border-brand-plomo-light shrink-0">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            {isEditing ? <UserCog className="w-5 h-5 text-yellow-400" /> : <UserPlus className="w-5 h-5 text-blue-400" />}
            {isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}
          </h2>
          <button onClick={onClose} className="p-2 text-brand-white/60 hover:text-white hover:bg-brand-plomo-light rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Modal */}
        <div className="p-6 overflow-y-auto">
          {errorMsg && <div className="p-3 mb-4 text-sm text-red-200 bg-red-900/50 border border-red-500/50 rounded-lg">{errorMsg}</div>}
          {successMsg && <div className="p-3 mb-4 text-sm text-green-200 bg-green-900/50 border border-green-500/50 rounded-lg">{successMsg}</div>}

          <form id="crearEmpleadoForm" onSubmit={handleSubmit} className="flex flex-col gap-6">
            
            {/* Foto Upload */}
            <div className="flex flex-col items-center gap-3">
              <div 
                className="w-24 h-24 rounded-full bg-brand-black border-2 border-brand-plomo-light flex items-center justify-center overflow-hidden relative group cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <UserPlus className="w-8 h-8 text-brand-white/20" />
                )}
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Upload className="w-6 h-6 text-white mb-1" />
                </div>
              </div>
              <p className="text-xs text-brand-white/50 text-center">Toca para subir o cambiar la foto <br/> (desde tu computadora o celular)</p>
              <input type="file" name="foto" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5">Nombre</label>
                <input type="text" name="nombre" defaultValue={editUser?.nombre} required placeholder="Nombre..." className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5">Apellido</label>
                <input type="text" name="apellido" defaultValue={editUser?.apellido} required placeholder="Apellido..." className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5"><IdCard className="w-3.5 h-3.5"/> Nro. Carnet (CI)</label>
                <input type="text" name="numero_carnet" defaultValue={editUser?.numero_carnet} placeholder="Ej. 12345678" className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5"/> Teléfono</label>
                <input type="tel" name="telefono" defaultValue={editUser?.telefono} placeholder="Ej. 70012345" className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20" />
              </div>
            </div>

            {!isEditing && (
              <div className="border-t border-brand-plomo-light pt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5"/> Correo Electrónico</label>
                  <input type="email" name="email" required placeholder="correo@ejemplo.com" className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5"><Lock className="w-3.5 h-3.5"/> Contraseña Temporal</label>
                  <input type="password" name="contrasena" required minLength={6} placeholder="Mínimo 6 caracteres" className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20" />
                </div>
              </div>
            )}

            <div className="border-t border-brand-plomo-light pt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5"><Shield className="w-3.5 h-3.5"/> Rol del Sistema</label>
                <select 
                  name="rol" 
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  required 
                  className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20 appearance-none font-semibold"
                >
                  <option value="Barbero">✂️ Barbero (Staff)</option>
                  <option value="Administrador">👑 Administrador (Dueño)</option>
                  <option value="Cliente">👤 Cliente Frecuente</option>
                </select>
                {!isEditing && <p className="text-[10px] text-brand-white/40 mt-1">Los Barberos se configurarán automáticamente con una comisión inicial base.</p>}
              </div>

              {selectedRole === 'Barbero' && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-blue-400 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5"/> Sucursal Asignada</label>
                  <select 
                    name="id_sucursal" 
                    defaultValue={editUser?.usuario_sucursal?.[0]?.sucursal?.id_sucursal || ''}
                    required 
                    className="w-full px-4 py-3 bg-blue-500/10 border border-blue-500/30 rounded-lg text-blue-400 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/50 appearance-none font-semibold"
                  >
                    <option value="" disabled>Selecciona una sucursal...</option>
                    {sucursales.map(s => (
                      <option key={s.id_sucursal} value={s.id_sucursal}>{s.nombre_sucursal}</option>
                    ))}
                  </select>
                </div>
              )}

              {isEditing && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5"><Power className="w-3.5 h-3.5"/> Estado de la Cuenta</label>
                  <select name="estado_cuenta" defaultValue={editUser.estado_cuenta} className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20 appearance-none font-semibold">
                    <option value="activo">🟢 Activo</option>
                    <option value="suspendido">🟠 Suspendido</option>
                    <option value="inactivo">🔴 Inactivo (Baja)</option>
                  </select>
                </div>
              )}
            </div>

          </form>
        </div>

        {/* Footer Modal */}
        <div className="p-5 border-t border-brand-plomo-light flex justify-end gap-3 bg-brand-black/30 shrink-0">
          <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg font-medium text-brand-white/80 hover:text-white hover:bg-brand-plomo-light transition-colors">
            Cancelar
          </button>
          <button type="submit" form="crearEmpleadoForm" disabled={isLoading} className={`px-6 py-2.5 rounded-lg font-bold text-white shadow-lg transition-all disabled:opacity-50 ${isEditing ? 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/20' : 'bg-blue-500 hover:bg-blue-600 shadow-blue-500/20'}`}>
            {isLoading ? 'Guardando...' : (isEditing ? 'Actualizar Usuario' : 'Crear Usuario')}
          </button>
        </div>

      </div>
    </div>
  )
}
