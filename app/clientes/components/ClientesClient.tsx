'use client'

import { useState } from 'react'
import { Plus, Search, Phone, Pencil, Trash2, Users } from 'lucide-react'
import ClienteModal from './ClienteModal'
import { eliminarCliente } from '../actions'

type Props = {
  clientes: any[]
}

export default function ClientesClient({ clientes }: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [clienteEditar, setClienteEditar] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState('')

  function handleEditar(cliente: any) {
    setClienteEditar(cliente)
    setIsModalOpen(true)
  }

  function handleNuevo() {
    setClienteEditar(null)
    setIsModalOpen(true)
  }

  async function handleEliminar(id: number) {
    if (!confirm('¿Estás seguro de eliminar este cliente?')) return
    await eliminarCliente(id)
  }

  const filtrados = clientes.filter(cli => {
    const nombre = cli.usuario ? `${cli.usuario.nombre} ${cli.usuario.apellido}` : (cli.nombre_invitado || '')
    const tel = cli.telefono_invitado || ''
    const term = searchTerm.toLowerCase()
    return nombre.toLowerCase().includes(term) || tel.includes(term)
  })

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Clientes</h1>
          <p className="text-sm text-brand-white/50 mt-1">{clientes.length} clientes registrados</p>
        </div>
        <button onClick={handleNuevo} className="flex items-center gap-2 bg-white text-brand-black px-5 py-2.5 rounded-lg font-bold hover:bg-white/90 transition-colors shadow-lg">
          <Plus className="w-5 h-5" />
          Nuevo Cliente
        </button>
      </div>

      {/* Buscador */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-white/40" />
        <input
          type="text"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="Buscar por nombre o teléfono..."
          className="w-full pl-11 pr-4 py-3 bg-brand-plomo border border-brand-plomo-light rounded-xl text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
        />
      </div>

      {/* Tabla / Grid */}
      {filtrados.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-brand-white/30 gap-3">
          <Users className="w-16 h-16 opacity-20" />
          <p className="text-lg">{searchTerm ? 'No se encontraron resultados' : 'No hay clientes registrados'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrados.map((cli: any) => {
            const nombre = cli.usuario ? `${cli.usuario.nombre} ${cli.usuario.apellido}` : (cli.nombre_invitado || 'Sin nombre')
            const telefono = cli.telefono_invitado || 'Sin teléfono'
            const iniciales = nombre.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
            const esRegistrado = !!cli.usuario

            return (
              <div key={cli.id_cliente} className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5 flex flex-col gap-4 hover:border-brand-white/20 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-brand-black flex items-center justify-center text-white font-bold border-2 border-brand-plomo-light shrink-0 shadow-inner">
                    {iniciales}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{nombre}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Phone className="w-3 h-3 text-brand-white/40" />
                      <span className="text-xs text-brand-white/50">{telefono}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${esRegistrado ? 'bg-green-500/15 text-green-400 border border-green-500/30' : 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30'}`}>
                    {esRegistrado ? 'Registrado' : 'Invitado'}
                  </span>
                </div>

                {/* Acciones */}
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEditar(cli)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 transition-colors">
                    <Pencil className="w-3 h-3" /> Editar
                  </button>
                  <button onClick={() => handleEliminar(cli.id_cliente)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-colors">
                    <Trash2 className="w-3 h-3" /> Eliminar
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ClienteModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setClienteEditar(null) }}
        clienteEditar={clienteEditar}
      />
    </>
  )
}
