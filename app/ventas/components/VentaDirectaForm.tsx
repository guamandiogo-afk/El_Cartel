'use client'

import { useState } from 'react'
import { ShoppingCart, Plus, Minus, Trash2, User, CreditCard } from 'lucide-react'
import { crearVentaDirecta } from '../actions'

type Producto = {
  id_producto: number
  nombre_producto: string
  precio: number
  descripcion?: string
  en_promocion?: boolean
  precio_promocion?: number
  descripcion_promocion?: string
}

type CartItem = Producto & { cantidad: number }

type Props = {
  productos: Producto[]
  barberos: { id_usuario: number; nombre: string; apellido: string }[]
  currentUserId?: number
  isAdmin: boolean
}

export default function VentaDirectaForm({ productos, barberos, currentUserId, isAdmin }: Props) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [nombreCliente, setNombreCliente] = useState('')
  const [metodoPago, setMetodoPago] = useState('efectivo')
  const [barberoId, setBarberoId] = useState(currentUserId?.toString() || '')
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

  function removeFromCart(id: number) {
    setCart(prev => prev.filter(i => i.id_producto !== id))
  }

  function updateQty(id: number, delta: number) {
    setCart(prev => prev.map(i => {
      if (i.id_producto !== id) return i
      const newQty = i.cantidad + delta
      return newQty <= 0 ? i : { ...i, cantidad: newQty }
    }).filter(i => i.cantidad > 0))
  }

  const total = cart.reduce((sum, i) => sum + i.precio * i.cantidad, 0)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (cart.length === 0) return setErrorMsg('Agrega al menos un producto')
    if (!barberoId) return setErrorMsg('Selecciona el barbero vendedor')

    setIsLoading(true)
    setErrorMsg('')
    setSuccessMsg('')

    const formData = new FormData()
    formData.set('id_barbero', barberoId)
    formData.set('nombre_cliente', nombreCliente || 'Cliente')
    formData.set('productos', JSON.stringify(cart.map(i => ({
      id_producto: i.id_producto,
      cantidad: i.cantidad,
      precio: i.precio,
    }))))
    formData.set('metodo_pago', metodoPago)

    const result = await crearVentaDirecta(formData)
    setIsLoading(false)

    if (result?.error) {
      setErrorMsg(result.error)
    } else {
      setSuccessMsg('✅ Venta registrada exitosamente')
      setCart([])
      setNombreCliente('')
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* Catálogo de Productos */}
      <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5">
        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-blue-400" />
          Catálogo de Productos
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
          {productos.map(prod => {
            const inCart = cart.find(i => i.id_producto === prod.id_producto)
            return (
              <button
                key={prod.id_producto}
                type="button"
                onClick={() => addToCart(prod)}
                className="flex flex-col items-start gap-1.5 p-4 rounded-xl bg-brand-black border border-brand-plomo-light hover:border-white/30 hover:bg-brand-plomo-light/20 transition-all text-left group relative"
              >
                {inCart && (
                  <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-green-500 text-white text-[10px] font-bold flex items-center justify-center z-10">
                    {inCart.cantidad}
                  </span>
                )}
                {prod.en_promocion && (
                  <span className="absolute top-2 right-2 bg-green-500/20 border border-green-500/30 text-green-400 font-extrabold text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded-md">
                    Promo
                  </span>
                )}
                <span className="text-sm font-semibold text-white group-hover:text-white">{prod.nombre_producto}</span>
                {prod.descripcion && <span className="text-xs text-brand-white/40 leading-snug">{prod.descripcion}</span>}
                <div className="mt-1 flex flex-col items-start">
                  {prod.en_promocion ? (
                    <div>
                      <span className="text-xs text-brand-white/40 line-through mr-1.5">
                        ${Number(prod.precio).toFixed(2)}
                      </span>
                      <span className="text-sm font-bold text-green-400">
                        ${Number(prod.precio_promocion).toFixed(2)}
                      </span>
                      {prod.descripcion_promocion && (
                        <p className="text-[9px] text-green-400/80 font-semibold mt-0.5">{prod.descripcion_promocion}</p>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm font-bold text-green-400">${Number(prod.precio).toFixed(2)}</span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Carrito + Formulario */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">

        {/* Carrito */}
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5 flex-1">
          <h3 className="text-base font-semibold text-white mb-4">Carrito de Venta</h3>

          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-brand-white/30 gap-2">
              <ShoppingCart className="w-10 h-10 opacity-30" />
              <p className="text-sm">Toca un producto para añadirlo</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2 max-h-[200px] overflow-y-auto">
              {cart.map(item => (
                <div key={item.id_producto} className="flex items-center gap-3 p-3 bg-brand-black rounded-xl">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{item.nombre_producto}</p>
                    <p className="text-xs text-brand-white/50">${Number(item.precio).toFixed(2)} c/u</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => updateQty(item.id_producto, -1)}
                      className="w-7 h-7 rounded-lg bg-brand-plomo-light flex items-center justify-center hover:bg-brand-white/20 transition-colors">
                      <Minus className="w-3 h-3 text-white" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-white">{item.cantidad}</span>
                    <button type="button" onClick={() => updateQty(item.id_producto, 1)}
                      className="w-7 h-7 rounded-lg bg-brand-plomo-light flex items-center justify-center hover:bg-brand-white/20 transition-colors">
                      <Plus className="w-3 h-3 text-white" />
                    </button>
                    <button type="button" onClick={() => removeFromCart(item.id_producto)}
                      className="w-7 h-7 rounded-lg bg-red-900/30 flex items-center justify-center hover:bg-red-900/60 transition-colors ml-1">
                      <Trash2 className="w-3 h-3 text-red-400" />
                    </button>
                  </div>
                  <span className="text-sm font-bold text-white w-16 text-right shrink-0">
                    ${(Number(item.precio) * item.cantidad).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {cart.length > 0 && (
            <div className="mt-4 pt-4 border-t border-brand-plomo-light flex justify-between items-center">
              <span className="text-sm text-brand-white/60">Total</span>
              <span className="text-xl font-bold text-white">${total.toFixed(2)}</span>
            </div>
          )}
        </div>

        {/* Datos de la Venta */}
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5 flex flex-col gap-4">
          <h3 className="text-base font-semibold text-white">Datos de la Venta</h3>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Cliente (opcional)</label>
            <input
              type="text"
              value={nombreCliente}
              onChange={e => setNombreCliente(e.target.value)}
              placeholder="Nombre del cliente..."
              className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm placeholder-brand-white/30 focus:outline-none focus:ring-1 focus:ring-white/20"
            />
          </div>

          {isAdmin && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-brand-white/60">Barbero Vendedor</label>
              <select value={barberoId} onChange={e => setBarberoId(e.target.value)} required
                className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20 appearance-none">
                <option value="">Seleccionar barbero...</option>
                {barberos.map(b => (
                  <option key={b.id_usuario} value={b.id_usuario}>{b.nombre} {b.apellido}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-brand-white/60 flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5" /> Método de Pago</label>
            <select value={metodoPago} onChange={e => setMetodoPago(e.target.value)}
              className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-white/20 appearance-none">
              <option value="efectivo">💵 Efectivo</option>
              <option value="tarjeta">💳 Tarjeta</option>
              <option value="qr">📱 Código QR (QR)</option>
            </select>
          </div>

          {errorMsg && (
            <p className="text-sm text-red-300 bg-red-900/30 border border-red-500/30 rounded-lg px-3 py-2">{errorMsg}</p>
          )}
          {successMsg && (
            <p className="text-sm text-green-300 bg-green-900/30 border border-green-500/30 rounded-lg px-3 py-2">{successMsg}</p>
          )}

          <button
            type="submit"
            disabled={isLoading || cart.length === 0}
            className="w-full py-3 rounded-xl bg-white text-brand-black font-bold text-sm hover:bg-white/90 transition-colors shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Registrando...' : `Registrar Venta — $${total.toFixed(2)}`}
          </button>
        </div>

      </form>
    </div>
  )
}
