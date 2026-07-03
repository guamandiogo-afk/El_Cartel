'use client'

import { useState } from 'react'
import { Plus, Users, Mail, Phone, IdCard, CalendarDays, Edit, Building2 } from 'lucide-react'
import NuevoEmpleadoModal from './NuevoEmpleadoModal'

export default function EmpleadosClient({ usuarios, sucursales }: { usuarios: any[], sucursales: any[] }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [userToEdit, setUserToEdit] = useState<any>(null)

  function openNewUser() {
    setUserToEdit(null)
    setIsModalOpen(true)
  }

  function openEditUser(user: any) {
    setUserToEdit(user)
    setIsModalOpen(true)
  }

  function getBadgeColor(rol: string) {
    if (rol === 'Administrador') return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    if (rol === 'Barbero') return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    return 'bg-brand-plomo-light text-brand-white/70 border-brand-white/10'
  }

  function getStatusBadge(status: string) {
    if (status === 'activo') return null // No mostramos nada si está activo para no saturar
    if (status === 'suspendido') return <div className="absolute top-0 right-0 bg-yellow-500/20 text-yellow-400 text-[10px] font-bold px-3 py-1 rounded-bl-xl border-b border-l border-yellow-500/30 uppercase">Suspendido</div>
    if (status === 'inactivo') return <div className="absolute top-0 right-0 bg-red-500/20 text-red-400 text-[10px] font-bold px-3 py-1 rounded-bl-xl border-b border-l border-red-500/30 uppercase">Inactivo (Baja)</div>
    return null
  }

  return (
    <>
      <div className="flex items-center justify-between mt-2 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-1">
            Gestión de Personal
          </h1>
          <p className="text-sm text-brand-white/50">
            Administra a tus barberos y personal del equipo
          </p>
        </div>
        <button 
          onClick={openNewUser}
          className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2.5 rounded-lg font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Nuevo Usuario</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {usuarios.map(u => {
          const mainRole = u.usuario_rol?.[0]?.rol?.nombre_rol || 'Usuario'
          const isFaded = u.estado_cuenta !== 'activo'
          
          return (
            <div key={u.id_usuario} className={`bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5 relative overflow-hidden group hover:border-brand-white/20 transition-colors shadow-sm flex flex-col ${isFaded ? 'opacity-70' : ''}`}>
              
              {getStatusBadge(u.estado_cuenta)}

              <div className="flex items-center gap-4 mb-4">
                {u.foto_perfil ? (
                  <img src={u.foto_perfil} alt={u.nombre} className={`w-14 h-14 rounded-full object-cover border-2 ${isFaded ? 'border-brand-white/10 grayscale' : 'border-brand-plomo-light'}`} />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-brand-black border-2 border-brand-plomo-light flex items-center justify-center text-lg font-bold text-white">
                    {u.nombre[0]}{u.apellido[0]}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-bold text-white truncate">{u.nombre} {u.apellido}</h3>
                  <span className={`inline-block mt-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${getBadgeColor(mainRole)}`}>
                    {mainRole}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 text-sm flex-1">
                {mainRole === 'Barbero' && u.usuario_sucursal?.[0]?.sucursal && (
                  <div className="flex items-center gap-2 text-blue-400 font-medium mb-1 bg-blue-500/10 px-2 py-1 rounded-md w-fit">
                    <Building2 className="w-4 h-4 shrink-0" />
                    <span>{u.usuario_sucursal[0].sucursal.nombre_sucursal}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-brand-white/60">
                  <Mail className="w-4 h-4" />
                  <span className="truncate">{u.email}</span>
                </div>
                {u.telefono && (
                  <div className="flex items-center gap-2 text-brand-white/60">
                    <Phone className="w-4 h-4" />
                    <span>{u.telefono}</span>
                  </div>
                )}
                {u.numero_carnet && (
                  <div className="flex items-center gap-2 text-brand-white/60">
                    <IdCard className="w-4 h-4" />
                    <span>{u.numero_carnet}</span>
                  </div>
                )}
                <div className="flex flex-1 items-end pt-4 mt-auto">
                  <div className="w-full flex items-center justify-between border-t border-brand-plomo-light/50 pt-3">
                    <div className="flex items-center gap-2 text-brand-white/40 text-xs">
                      <CalendarDays className="w-3.5 h-3.5" />
                      <span>{new Date(u.fecha_creacion).toLocaleDateString()}</span>
                    </div>
                    <button 
                      onClick={() => openEditUser(u)}
                      className="p-1.5 bg-brand-plomo-light/50 hover:bg-brand-white/10 text-brand-white/70 hover:text-white rounded-lg transition-colors"
                      title="Editar Usuario"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <NuevoEmpleadoModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        editUser={userToEdit} 
        sucursales={sucursales}
      />
    </>
  )
}
