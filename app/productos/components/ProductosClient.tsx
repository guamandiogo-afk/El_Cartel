'use client'

import { useState } from 'react'
import { Plus, Search, Package, DollarSign, Archive, Pencil, Trash2, AlertTriangle } from 'lucide-react'
import ProductoModal from './ProductoModal'
import { eliminarProducto } from '../actions'

type Props = {
  productos: any[]
}

export default function ProductosClient({ productos }: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [productoEditar, setProductoEditar] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState('')

  function handleEditar(producto: any) {
    setProductoEditar(producto)
    setIsModalOpen(true)
  }

  function handleNuevo() {
    setProductoEditar(null)
    setIsModalOpen(true)
  }

  async function handleEliminar(id: number) {
    if (!confirm('¿Estás seguro de eliminar este producto? Se borrarán sus datos de inventario.')) return
    const result = await eliminarProducto(id)
    if (result?.error) alert(result.error)
  }

  const filtrados = productos.filter(p => {
    const term = searchTerm.toLowerCase()
    return p.nombre_producto.toLowerCase().includes(term) || (p.descripcion || '').toLowerCase().includes(term)
  })

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Productos</h1>
          <p className="text-sm text-brand-white/50 mt-1">Gestiona el catálogo de productos y controla el stock</p>
        </div>
        <button onClick={handleNuevo} className="flex items-center gap-2 bg-white text-brand-black px-5 py-2.5 rounded-lg font-bold hover:bg-white/90 transition-colors shadow-lg">
          <Plus className="w-5 h-5" />
          Nuevo Producto
        </button>
      </div>

      {/* Buscador */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-white/40" />
        <input
          type="text"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="Buscar producto por nombre o descripción..."
          className="w-full pl-11 pr-4 py-3 bg-brand-plomo border border-brand-plomo-light rounded-xl text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
        />
      </div>

      {/* Grid de Productos */}
      {filtrados.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-brand-white/30 gap-3">
          <Package className="w-16 h-16 opacity-20" />
          <p className="text-lg">{searchTerm ? 'No se encontraron resultados' : 'No hay productos registrados'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrados.map((prod: any) => {
            const stock = prod.inventario_producto?.[0]?.cantidad ?? 0
            
            // Determinar colores y alertas de stock
            let stockBadgeClass = "bg-green-500/10 text-green-400 border-green-500/30"
            let stockLabel = `${stock} uds.`
            let isLowStock = false

            if (stock <= 3) {
              stockBadgeClass = "bg-red-500/20 text-red-400 border-red-500/35 animate-pulse"
              stockLabel = `¡Crítico! ${stock} uds.`
              isLowStock = true
            } else if (stock <= 5) {
              stockBadgeClass = "bg-yellow-500/25 text-yellow-400 border-yellow-500/40"
              stockLabel = `Bajo stock: ${stock} uds.`
              isLowStock = true
            }

            return (
              <div key={prod.id_producto} className="bg-brand-plomo border border-brand-plomo-light rounded-2xl overflow-hidden hover:border-brand-white/20 transition-colors group relative flex flex-col justify-between">
                
                {/* Encabezado del Producto (con vista previa de foto) */}
                <div className="bg-gradient-to-r from-purple-900/20 to-brand-plomo p-5 border-b border-brand-plomo-light/30 relative">
                  {prod.en_promocion && (
                    <span className="absolute top-4 right-4 bg-green-500 text-white font-extrabold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-white/10 shadow-lg">
                      Promo
                    </span>
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-4">
                      {/* Vista previa de foto o icono */}
                      <div className="w-14 h-14 rounded-xl bg-brand-black border border-brand-plomo-light/60 overflow-hidden shrink-0 flex items-center justify-center shadow-inner relative group-hover:scale-105 transition-transform duration-300">
                        {prod.imagen_url ? (
                          <img 
                            src={prod.imagen_url} 
                            alt={prod.nombre_producto} 
                            className="w-full h-full object-cover" 
                          />
                        ) : (
                          <Package className="w-6 h-6 text-purple-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-white truncate">{prod.nombre_producto}</h3>
                        {prod.descripcion && (
                          <p className="text-xs text-brand-white/50 mt-1 line-clamp-2 leading-relaxed">{prod.descripcion}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5 flex flex-col gap-4 flex-1 justify-between">
                  <div className="flex flex-col gap-3">
                    
                    {/* Precio */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-green-400" />
                        <span className="text-xs text-brand-white/50 font-medium">Precio</span>
                      </div>
                      {prod.en_promocion ? (
                        <div className="text-right">
                          <span className="text-xs text-brand-white/40 line-through mr-1.5 font-medium">
                            ${Number(prod.precio).toFixed(2)}
                          </span>
                          <span className="text-xl font-bold text-green-400">
                            ${Number(prod.precio_promocion).toFixed(2)}
                          </span>
                          {prod.descripcion_promocion && (
                            <p className="text-[10px] text-green-400 font-semibold mt-0.5">{prod.descripcion_promocion}</p>
                          )}
                        </div>
                      ) : (
                        <span className="text-xl font-bold text-green-400">${Number(prod.precio).toFixed(2)}</span>
                      )}
                    </div>

                    {/* Stock */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Archive className="w-4 h-4 text-brand-white/50" />
                        <span className="text-xs text-brand-white/50 font-medium">Stock Disponible</span>
                      </div>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${stockBadgeClass} flex items-center gap-1`}>
                        {isLowStock && <AlertTriangle className="w-3.5 h-3.5" />}
                        {stockLabel}
                      </span>
                    </div>

                  </div>

                  {/* Acciones */}
                  <div className="flex gap-2 pt-3 border-t border-brand-plomo-light/30 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEditar(prod)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 transition-colors">
                      <Pencil className="w-3.5 h-3.5" /> Editar
                    </button>
                    <button onClick={() => handleEliminar(prod.id_producto)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" /> Eliminar
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ProductoModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setProductoEditar(null) }}
        productoEditar={productoEditar}
      />
    </>
  )
}
