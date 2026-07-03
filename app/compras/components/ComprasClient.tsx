'use client'

import { useState } from 'react'
import { ShoppingCart, Plus, Minus, Trash2, CreditCard, Sparkles, Check, AlertCircle } from 'lucide-react'
import { comprarProductosCliente } from '../actions'

type Producto = {
  id_producto: number
  nombre_producto: string
  precio: number
  descripcion?: string
  en_promocion?: boolean
  precio_promocion?: number
  descripcion_promocion?: string
  imagen_url?: string
}

type Barbero = {
  id_usuario: number
  nombre: string
  apellido: string
}

type CartItem = Producto & { cantidad: number }

type Props = {
  productos: Producto[]
  barberos: Barbero[]
}

export default function ComprasClient({ productos, barberos }: Props) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [metodoPago, setMetodoPago] = useState('efectivo')
  const [barberoId, setBarberoId] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  function addToCart(producto: Producto) {
    const finalPrice = producto.en_promocion && producto.precio_promocion !== undefined && producto.precio_promocion !== null
      ? Number(producto.precio_promocion)
      : Number(producto.precio)
    
    setCart(prev => {
      const exists = prev.find(i => i.id_producto === producto.id_producto)
      if (exists) return prev.map(i => i.id_producto === producto.id_producto ? { ...i, cantidad: i.cantidad + 1 } : i)
      return [...prev, { ...producto, precio: finalPrice, cantidad: 1 }]
    })
  }

  function updateQty(id: number, delta: number) {
    setCart(prev => prev.map(i => {
      if (i.id_producto !== id) return i
      const newQty = i.cantidad + delta
      return newQty <= 0 ? i : { ...i, cantidad: newQty }
    }).filter(i => i.cantidad > 0))
  }

  function removeFromCart(id: number) {
    setCart(prev => prev.filter(i => i.id_producto !== id))
  }

  const total = cart.reduce((sum, i) => sum + i.precio * i.cantidad, 0)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (cart.length === 0) return setErrorMsg('Agrega al menos un producto al carrito')
    if (!barberoId) return setErrorMsg('Por favor selecciona quién te vendió o atendió para asignarle la comisión')

    setIsLoading(true)
    setErrorMsg('')
    setSuccessMsg('')

    const cleanCart = cart.map(i => ({
      id_producto: i.id_producto,
      cantidad: i.cantidad,
      precio: i.precio
    }))

    const result = await comprarProductosCliente(cleanCart, metodoPago, Number(barberoId))
    setIsLoading(false)

    if (result?.error) {
      setErrorMsg(result.error)
    } else {
      setSuccessMsg('¡Compra registrada exitosamente! Acércate a caja para confirmar tu pago.')
      setCart([])
      setBarberoId('')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header */}
      <div className="mt-2">
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <ShoppingCart className="w-7 h-7 text-red-500" />
          Tienda de Productos
        </h1>
        <p className="text-sm text-brand-white/50 mt-1">
          Adquiere ceras, aceites y lociones directamente desde tu cuenta y retíralos en el local.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Catálogo (2/3 de la pantalla) */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Catálogo Disponible</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {productos.map(p => {
                const finalPrice = p.en_promocion && p.precio_promocion !== undefined && p.precio_promocion !== null
                  ? Number(p.precio_promocion)
                  : Number(p.precio)
                
                return (
                  <div key={p.id_producto} className="bg-brand-black border border-brand-plomo-light/35 rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-red-500/25 transition-all">
                    <div className="flex gap-3">
                      {p.imagen_url ? (
                        <img src={p.imagen_url} alt={p.nombre_producto} className="w-16 h-16 rounded-lg object-cover bg-brand-plomo-light" />
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-brand-plomo-light flex items-center justify-center font-black text-brand-white/40 text-xs">Prod</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm text-white truncate">{p.nombre_producto}</h4>
                        <p className="text-[11px] text-brand-white/50 line-clamp-2 mt-0.5">{p.descripcion || 'Sin descripción disponible'}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-1">
                      <div>
                        {p.en_promocion ? (
                          <div className="flex flex-col">
                            <span className="text-xs text-red-400 font-extrabold">${finalPrice.toFixed(2)}</span>
                            <span className="text-[10px] text-brand-white/40 line-through">${Number(p.precio).toFixed(2)}</span>
                          </div>
                        ) : (
                          <span className="text-xs font-extrabold text-white">${finalPrice.toFixed(2)}</span>
                        )}
                      </div>
                      <button
                        onClick={() => addToCart(p)}
                        className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        Añadir
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Carrito de Compras (1/3 de la pantalla) */}
        <div className="lg:col-span-1">
          <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5 sticky top-24 flex flex-col gap-4 shadow-md">
            <h3 className="text-sm font-bold text-white flex items-center justify-between border-b border-brand-plomo-light/30 pb-3">
              <span>Resumen de Compra</span>
              <span className="bg-red-500/10 text-red-500 text-xs px-2 py-0.5 rounded-full font-black">{cart.length}</span>
            </h3>

            {cart.length === 0 ? (
              <div className="py-12 text-center text-brand-white/30 flex flex-col items-center gap-2">
                <ShoppingCart className="w-8 h-8 opacity-25" />
                <p className="text-xs">Tu carrito está vacío.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                
                {/* Items */}
                <div className="flex flex-col gap-2.5 max-h-[220px] overflow-y-auto pr-1">
                  {cart.map(item => (
                    <div key={item.id_producto} className="flex items-center justify-between bg-brand-black/40 border border-brand-plomo-light/20 rounded-xl p-2.5 text-xs">
                      <div className="flex-1 min-w-0 pr-2">
                        <p className="font-bold text-white truncate">{item.nombre_producto}</p>
                        <p className="text-[10px] text-brand-white/50">${item.precio.toFixed(2)} c/u</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => updateQty(item.id_producto, -1)} className="p-1 text-brand-white/40 hover:text-white"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="font-black text-white">{item.cantidad}</span>
                        <button type="button" onClick={() => updateQty(item.id_producto, 1)} className="p-1 text-brand-white/40 hover:text-white"><Plus className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => removeFromCart(item.id_producto)} className="p-1 text-red-500 hover:text-red-400 ml-1"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Asignar Barbero */}
                <div className="flex flex-col gap-1.5 pt-2 border-t border-brand-plomo-light/30">
                  <label className="text-xs font-bold text-brand-white/70">¿Quién te recomendó o atendió?</label>
                  <select
                    value={barberoId}
                    onChange={e => setBarberoId(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 bg-brand-black border border-brand-plomo-light/50 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="">Selecciona tu barbero...</option>
                    {barberos.map(b => (
                      <option key={b.id_usuario} value={b.id_usuario}>{b.nombre} {b.apellido}</option>
                    ))}
                  </select>
                </div>

                {/* Método de Pago */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-brand-white/70">Método de Pago</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMetodoPago('efectivo')}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${metodoPago === 'efectivo' ? 'bg-red-500/10 text-white border-red-500 shadow-sm' : 'bg-brand-black border-brand-plomo-light/50 text-brand-white/50'}`}
                    >
                      Efectivo
                    </button>
                    <button
                      type="button"
                      onClick={() => setMetodoPago('tarjeta')}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${metodoPago === 'tarjeta' ? 'bg-red-500/10 text-white border-red-500 shadow-sm' : 'bg-brand-black border-brand-plomo-light/50 text-brand-white/50'}`}
                    >
                      Tarjeta
                    </button>
                  </div>
                </div>

                {/* Total */}
                <div className="flex justify-between items-center pt-3 border-t border-brand-plomo-light/30 text-white font-black text-sm">
                  <span>Total</span>
                  <span className="text-lg text-emerald-400">${total.toFixed(2)}</span>
                </div>

                {errorMsg && (
                  <div className="p-3 bg-red-950/40 border border-red-500/35 text-[11px] text-red-200 rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-white hover:bg-red-500 hover:text-white text-brand-black font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? 'Registrando...' : 'Confirmar Pedido'}
                </button>
              </form>
            )}

            {successMsg && (
              <div className="p-3.5 bg-emerald-950/40 border border-emerald-500/35 text-[11px] text-emerald-200 rounded-xl flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  )
}
