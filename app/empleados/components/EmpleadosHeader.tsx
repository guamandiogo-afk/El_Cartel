'use client'

import { useState } from 'react'
import { Plus, Users } from 'lucide-react'
import NuevoEmpleadoModal from './NuevoEmpleadoModal'

export default function EmpleadosHeader() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <div className="flex items-center justify-between mt-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-1">
            Gestión de Personal
          </h1>
          <p className="text-sm text-brand-white/50">
            Administra a tus barberos, cajeros y clientes registrados
          </p>
        </div>
        <button 
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2.5 rounded-lg font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Nuevo Usuario</span>
        </button>
      </div>

      <NuevoEmpleadoModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  )
}
