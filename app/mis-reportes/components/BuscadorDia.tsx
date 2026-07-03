'use client'

import { useState } from 'react'
import { CalendarSearch, Scissors, DollarSign, Package, Search } from 'lucide-react'

type Props = {
  idBarbero: number
  pctServicio: number
  pctProducto: number
  todasReservas: any[]
  todasVentas: any[]
}

export default function BuscadorDia({ idBarbero, pctServicio, pctProducto, todasReservas, todasVentas }: Props) {
  const [fechaSeleccionada, setFechaSeleccionada] = useState('')
  const [resultado, setResultado] = useState<any>(null)

  function formatCurrency(n: number) {
    return new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' }).format(n)
  }

  function buscarDia(fecha: string) {
    setFechaSeleccionada(fecha)
    if (!fecha) {
      setResultado(null)
      return
    }

    const inicio = new Date(fecha + 'T00:00:00')
    const fin = new Date(fecha + 'T23:59:59')

    const reservasDia = todasReservas.filter(r => {
      const f = new Date(r.fecha)
      return f >= inicio && f <= fin
    })

    const ventasDia = todasVentas.filter(v => {
      const f = new Date(v.fecha)
      return f >= inicio && f <= fin
    })

    const cortes = reservasDia.length
    const totalServicios = reservasDia.reduce((s: number, r: any) => s + Number(r.servicio?.precio || 0), 0)
    const gananciaServicios = totalServicios * (pctServicio / 100)

    const totalProductos = ventasDia.reduce((s: number, v: any) => {
      return s + (v.detalle_venta?.reduce((ss: number, d: any) => ss + Number(d.precio) * d.cantidad, 0) || 0)
    }, 0)
    const gananciaProductos = totalProductos * (pctProducto / 100)

    // Detalle de servicios
    const serviciosDetalle = reservasDia.map((r: any) => ({
      nombre: r.servicio?.nombre_servicio || 'Servicio',
      precio: Number(r.servicio?.precio || 0),
    }))

    // Detalle de productos
    const productosDetalle: { nombre: string; cantidad: number; subtotal: number }[] = []
    ventasDia.forEach((v: any) => {
      v.detalle_venta?.forEach((d: any) => {
        const nombre = d.producto?.nombre_producto || 'Producto'
        const existing = productosDetalle.find(p => p.nombre === nombre)
        if (existing) {
          existing.cantidad += d.cantidad
          existing.subtotal += Number(d.precio) * d.cantidad
        } else {
          productosDetalle.push({ nombre, cantidad: d.cantidad, subtotal: Number(d.precio) * d.cantidad })
        }
      })
    })

    setResultado({
      cortes,
      totalServicios,
      gananciaServicios,
      totalProductos,
      gananciaProductos,
      gananciaTotal: gananciaServicios + gananciaProductos,
      serviciosDetalle,
      productosDetalle,
    })
  }

  const fechaLabel = fechaSeleccionada
    ? new Date(fechaSeleccionada + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : ''

  return (
    <section className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6">
      <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
        <CalendarSearch className="w-4 h-4 text-red-500" /> Buscar por Día
      </h2>

      {/* Input de Fecha */}
      <div className="flex gap-3 mb-5">
        <input
          type="date"
          value={fechaSeleccionada}
          onChange={e => buscarDia(e.target.value)}
          max={new Date().toISOString().split('T')[0]}
          className="flex-1 px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500/40 transition-all cursor-pointer [color-scheme:dark]"
        />
      </div>

      {/* Resultados */}
      {resultado && (
        <div className="flex flex-col gap-4 animate-in fade-in-50 duration-300">
          <p className="text-xs text-brand-white/50 font-bold capitalize">{fechaLabel}</p>

          {/* Tarjetas Resumen */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-brand-black/40 border border-brand-plomo-light/30 rounded-xl p-4 text-center">
              <Scissors className="w-4 h-4 text-blue-400 mx-auto mb-1" />
              <p className="text-[10px] text-brand-white/50 font-bold uppercase">Cortes</p>
              <p className="text-lg font-black text-white">{resultado.cortes}</p>
            </div>
            <div className="bg-brand-black/40 border border-brand-plomo-light/30 rounded-xl p-4 text-center">
              <DollarSign className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <p className="text-[10px] text-brand-white/50 font-bold uppercase">Mi Ganancia</p>
              <p className="text-lg font-black text-emerald-400">{formatCurrency(resultado.gananciaTotal)}</p>
            </div>
            <div className="bg-brand-black/40 border border-brand-plomo-light/30 rounded-xl p-4 text-center">
              <Package className="w-4 h-4 text-purple-400 mx-auto mb-1" />
              <p className="text-[10px] text-brand-white/50 font-bold uppercase">Productos</p>
              <p className="text-lg font-black text-purple-400">{formatCurrency(resultado.gananciaProductos)}</p>
            </div>
          </div>

          {/* Desglose de Servicios */}
          {resultado.serviciosDetalle.length > 0 && (
            <div className="bg-brand-black/30 border border-brand-plomo-light/20 rounded-xl p-4">
              <p className="text-[10px] text-brand-white/40 font-bold uppercase tracking-wider mb-2">Servicios realizados</p>
              <div className="flex flex-col gap-1.5">
                {resultado.serviciosDetalle.map((s: any, i: number) => (
                  <div key={i} className="flex justify-between items-center text-xs">
                    <span className="text-brand-white/70">{s.nombre}</span>
                    <span className="text-brand-white/50 font-bold">{formatCurrency(s.precio)}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center text-xs pt-2 border-t border-brand-plomo-light/20 mt-1">
                  <span className="text-white font-bold">Total (100%)</span>
                  <span className="text-white font-black">{formatCurrency(resultado.totalServicios)}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-emerald-400 font-bold">Tu Ganancia ({pctServicio}%)</span>
                  <span className="text-emerald-400 font-black">{formatCurrency(resultado.gananciaServicios)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Desglose de Productos */}
          {resultado.productosDetalle.length > 0 && (
            <div className="bg-brand-black/30 border border-brand-plomo-light/20 rounded-xl p-4">
              <p className="text-[10px] text-brand-white/40 font-bold uppercase tracking-wider mb-2">Productos vendidos</p>
              <div className="flex flex-col gap-1.5">
                {resultado.productosDetalle.map((p: any, i: number) => (
                  <div key={i} className="flex justify-between items-center text-xs">
                    <span className="text-brand-white/70">{p.nombre} (x{p.cantidad})</span>
                    <span className="text-brand-white/50 font-bold">{formatCurrency(p.subtotal)}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center text-xs pt-2 border-t border-brand-plomo-light/20 mt-1">
                  <span className="text-purple-400 font-bold">Tu Ganancia ({pctProducto}%)</span>
                  <span className="text-purple-400 font-black">{formatCurrency(resultado.gananciaProductos)}</span>
                </div>
              </div>
            </div>
          )}

          {resultado.cortes === 0 && resultado.productosDetalle.length === 0 && (
            <p className="text-xs text-brand-white/40 text-center py-6">No hubo actividad registrada este día</p>
          )}
        </div>
      )}

      {!resultado && (
        <div className="flex flex-col items-center justify-center py-8 text-brand-white/25 gap-2">
          <Search className="w-8 h-8 opacity-30" />
          <p className="text-xs font-semibold">Selecciona una fecha para ver tu resumen del día</p>
        </div>
      )}
    </section>
  )
}
