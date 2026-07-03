import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Scissors, DollarSign, Package, TrendingUp, TrendingDown, CalendarDays, BarChart2, Minus } from 'lucide-react'
import BuscadorDia from './components/BuscadorDia'

function formatCurrency(n: number) {
  return new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' }).format(n)
}

export default async function MisReportesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: currentUser } = await supabase
    .from('usuario')
    .select(`id_usuario, nombre, apellido, usuario_rol ( rol ( nombre_rol ) )`)
    .eq('auth_user_id', user.id)
    .single()

  const roles = currentUser?.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol) || []
  if (!roles.includes('Barbero')) redirect('/')

  const idBarbero = currentUser?.id_usuario || 0

  // Comisión
  const { data: comision } = await supabase
    .from('configuracion_comision')
    .select('porcentaje_servicio, porcentaje_producto')
    .eq('id_barbero', idBarbero)
    .single()

  const pctServicio = comision?.porcentaje_servicio ?? 50
  const pctProducto = comision?.porcentaje_producto ?? 10

  // ─── Fechas ──────────────────────────────
  const ahora = new Date()
  const hoyStr = ahora.toISOString().split('T')[0]
  const hoyStart = new Date(hoyStr)
  const hoyEnd = new Date(hoyStart)
  hoyEnd.setDate(hoyEnd.getDate() + 1)

  // Ayer
  const ayerStart = new Date(hoyStart)
  ayerStart.setDate(ayerStart.getDate() - 1)
  const ayerEnd = new Date(hoyStart)

  // Esta semana (lunes a hoy)
  const diaSemana = ahora.getDay()
  const diffLunes = diaSemana === 0 ? 6 : diaSemana - 1
  const lunesEsta = new Date(hoyStart)
  lunesEsta.setDate(lunesEsta.getDate() - diffLunes)

  // Semana anterior
  const lunesAnterior = new Date(lunesEsta)
  lunesAnterior.setDate(lunesAnterior.getDate() - 7)
  const domingoAnterior = new Date(lunesEsta)

  // ─── Queries ──────────────────────────────
  // Todas las reservas completadas del barbero (histórico)
  const { data: todasReservas } = await supabase
    .from('reserva')
    .select(`id_reserva, fecha, estado, servicio ( nombre_servicio, precio )`)
    .eq('id_barbero', idBarbero)
    .eq('estado', 'completada')
    .order('fecha', { ascending: false })

  // Todas las ventas de productos del barbero
  const { data: todasVentas } = await supabase
    .from('venta')
    .select(`id_venta, total, fecha, detalle_venta ( cantidad, precio, id_producto, producto ( nombre_producto ) )`)
    .eq('id_barbero', idBarbero)
    .order('fecha', { ascending: false })

  // ─── Cálculos Globales ──────────────────────────────
  const totalCortes100 = todasReservas?.reduce((sum, r) => sum + Number((r.servicio as any)?.precio || 0), 0) || 0
  const gananciaServicios50 = totalCortes100 * (pctServicio / 100)

  const totalProductosGlobal = todasVentas?.reduce((sum, v) => {
    return sum + (v.detalle_venta?.reduce((s: number, d: any) => s + Number(d.precio) * d.cantidad, 0) || 0)
  }, 0) || 0
  const gananciaProductos = totalProductosGlobal * (pctProducto / 100)

  // ─── Cálculos por Período ──────────────────────────────
  function calcularPeriodo(reservas: any[], ventas: any[], inicio: Date, fin: Date) {
    const resFiltered = reservas?.filter(r => {
      const f = new Date(r.fecha)
      return f >= inicio && f < fin
    }) || []
    const ventFiltered = ventas?.filter(v => {
      const f = new Date(v.fecha)
      return f >= inicio && f < fin
    }) || []

    const cortes = resFiltered.length
    const totalServicios = resFiltered.reduce((s, r) => s + Number((r.servicio as any)?.precio || 0), 0)
    const totalProds = ventFiltered.reduce((s, v) => s + (v.detalle_venta?.reduce((ss: number, d: any) => ss + Number(d.precio) * d.cantidad, 0) || 0), 0)

    return {
      cortes,
      totalServicios,
      gananciaServicios: totalServicios * (pctServicio / 100),
      totalProductos: totalProds,
      gananciaProductos: totalProds * (pctProducto / 100),
      gananciaTotal: totalServicios * (pctServicio / 100) + totalProds * (pctProducto / 100),
    }
  }

  const hoy = calcularPeriodo(todasReservas || [], todasVentas || [], hoyStart, hoyEnd)
  const ayer = calcularPeriodo(todasReservas || [], todasVentas || [], ayerStart, ayerEnd)
  const semanaActual = calcularPeriodo(todasReservas || [], todasVentas || [], lunesEsta, hoyEnd)
  const semanaAnterior = calcularPeriodo(todasReservas || [], todasVentas || [], lunesAnterior, domingoAnterior)

  // ─── Mejor día ──────────────────────────────
  const gananciasPorDia: Record<string, number> = {}
  todasReservas?.forEach(r => {
    const dia = new Date(r.fecha).toISOString().split('T')[0]
    gananciasPorDia[dia] = (gananciasPorDia[dia] || 0) + Number((r.servicio as any)?.precio || 0) * (pctServicio / 100)
  })
  todasVentas?.forEach(v => {
    const dia = new Date(v.fecha).toISOString().split('T')[0]
    const totalProds = v.detalle_venta?.reduce((s: number, d: any) => s + Number(d.precio) * d.cantidad, 0) || 0
    gananciasPorDia[dia] = (gananciasPorDia[dia] || 0) + totalProds * (pctProducto / 100)
  })

  let mejorDia = ''
  let mejorDiaGanancia = 0
  Object.entries(gananciasPorDia).forEach(([dia, ganancia]) => {
    if (ganancia > mejorDiaGanancia) {
      mejorDia = dia
      mejorDiaGanancia = ganancia
    }
  })

  // ─── Productos más vendidos ──────────────────────────────
  const productoContador: Record<string, number> = {}
  todasVentas?.forEach(v => {
    v.detalle_venta?.forEach((d: any) => {
      const nombre = d.producto?.nombre_producto || 'Producto'
      productoContador[nombre] = (productoContador[nombre] || 0) + d.cantidad
    })
  })
  const topProductos = Object.entries(productoContador)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  // ─── Comparativa ──────────────────────────────
  function compIcon(actual: number, anterior: number) {
    if (actual > anterior) return <TrendingUp className="w-4 h-4 text-emerald-400" />
    if (actual < anterior) return <TrendingDown className="w-4 h-4 text-red-400" />
    return <Minus className="w-4 h-4 text-brand-white/40" />
  }

  function compColor(actual: number, anterior: number) {
    if (actual > anterior) return 'text-emerald-400'
    if (actual < anterior) return 'text-red-400'
    return 'text-brand-white/40'
  }

  function compPct(actual: number, anterior: number) {
    if (anterior === 0) return actual > 0 ? '+100%' : '—'
    const diff = ((actual - anterior) / anterior) * 100
    return `${diff > 0 ? '+' : ''}${diff.toFixed(0)}%`
  }

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto pb-12">

      {/* Header */}
      <div className="mt-2">
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <BarChart2 className="w-7 h-7 text-red-500" />
          Mis Reportes
        </h1>
        <p className="text-sm text-brand-white/50 mt-1">
          {currentUser?.nombre} {currentUser?.apellido} — Resumen de ganancias y estadísticas
        </p>
      </div>

      {/* Buscador por Día */}
      <BuscadorDia
        idBarbero={idBarbero}
        pctServicio={pctServicio}
        pctProducto={pctProducto}
        todasReservas={todasReservas || []}
        todasVentas={todasVentas || []}
      />

      {/* ─── TARJETAS GLOBALES ──────────────────────────── */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-brand-white/60 font-bold uppercase tracking-wider">Valor Cortes (100%)</span>
            <div className="p-2.5 rounded-xl bg-blue-500/15"><Scissors className="w-4 h-4 text-blue-400" /></div>
          </div>
          <p className="text-2xl font-black text-white">{formatCurrency(totalCortes100)}</p>
          <p className="text-[10px] text-brand-white/40 mt-1">{todasReservas?.length || 0} servicios realizados</p>
        </div>

        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-brand-white/60 font-bold uppercase tracking-wider">Mi Ganancia ({pctServicio}%)</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/15"><DollarSign className="w-4 h-4 text-emerald-400" /></div>
          </div>
          <p className="text-2xl font-black text-emerald-400">{formatCurrency(gananciaServicios50)}</p>
          <p className="text-[10px] text-brand-white/40 mt-1">Servicios de corte</p>
        </div>

        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-brand-white/60 font-bold uppercase tracking-wider">Productos ({pctProducto}%)</span>
            <div className="p-2.5 rounded-xl bg-purple-500/15"><Package className="w-4 h-4 text-purple-400" /></div>
          </div>
          <p className="text-2xl font-black text-purple-400">{formatCurrency(gananciaProductos)}</p>
          <p className="text-[10px] text-brand-white/40 mt-1">{Object.values(productoContador).reduce((a, b) => a + b, 0)} unidades vendidas</p>
        </div>
      </section>

      {/* ─── COMPARATIVA HOY vs AYER ──────────────────────────── */}
      <section className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6">
        <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-brand-white/60" /> Hoy vs Ayer
        </h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-brand-black/40 border border-brand-plomo-light/30 rounded-xl p-4 text-center">
            <p className="text-[10px] text-brand-white/50 font-bold uppercase mb-1">Cortes</p>
            <p className="text-xl font-black text-white">{hoy.cortes}</p>
            <div className="flex items-center justify-center gap-1 mt-1">
              {compIcon(hoy.cortes, ayer.cortes)}
              <span className={`text-[11px] font-bold ${compColor(hoy.cortes, ayer.cortes)}`}>
                {compPct(hoy.cortes, ayer.cortes)} vs ayer ({ayer.cortes})
              </span>
            </div>
          </div>
          <div className="bg-brand-black/40 border border-brand-plomo-light/30 rounded-xl p-4 text-center">
            <p className="text-[10px] text-brand-white/50 font-bold uppercase mb-1">Ganancia Servicios</p>
            <p className="text-xl font-black text-emerald-400">{formatCurrency(hoy.gananciaServicios)}</p>
            <div className="flex items-center justify-center gap-1 mt-1">
              {compIcon(hoy.gananciaServicios, ayer.gananciaServicios)}
              <span className={`text-[11px] font-bold ${compColor(hoy.gananciaServicios, ayer.gananciaServicios)}`}>
                {compPct(hoy.gananciaServicios, ayer.gananciaServicios)} vs ayer
              </span>
            </div>
          </div>
          <div className="bg-brand-black/40 border border-brand-plomo-light/30 rounded-xl p-4 text-center">
            <p className="text-[10px] text-brand-white/50 font-bold uppercase mb-1">Ganancia Total</p>
            <p className="text-xl font-black text-white">{formatCurrency(hoy.gananciaTotal)}</p>
            <div className="flex items-center justify-center gap-1 mt-1">
              {compIcon(hoy.gananciaTotal, ayer.gananciaTotal)}
              <span className={`text-[11px] font-bold ${compColor(hoy.gananciaTotal, ayer.gananciaTotal)}`}>
                {compPct(hoy.gananciaTotal, ayer.gananciaTotal)} vs ayer
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── COMPARATIVA SEMANA ACTUAL vs SEMANA ANTERIOR ──────────────────────────── */}
      <section className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6">
        <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-brand-white/60" /> Esta Semana vs Semana Anterior
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {/* Semana Actual */}
          <div className="bg-brand-black/40 border border-brand-plomo-light/30 rounded-xl p-5">
            <p className="text-[10px] text-brand-white/50 font-bold uppercase tracking-wider mb-3">Esta Semana</p>
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-brand-white/60">Cortes</span>
                <span className="text-sm font-bold text-white">{semanaActual.cortes}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-brand-white/60">Servicios ({pctServicio}%)</span>
                <span className="text-sm font-bold text-emerald-400">{formatCurrency(semanaActual.gananciaServicios)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-brand-white/60">Productos ({pctProducto}%)</span>
                <span className="text-sm font-bold text-purple-400">{formatCurrency(semanaActual.gananciaProductos)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-brand-plomo-light/30">
                <span className="text-xs text-brand-white/80 font-bold">Total</span>
                <span className="text-base font-black text-white">{formatCurrency(semanaActual.gananciaTotal)}</span>
              </div>
            </div>
          </div>

          {/* Semana Anterior */}
          <div className="bg-brand-black/40 border border-brand-plomo-light/30 rounded-xl p-5">
            <p className="text-[10px] text-brand-white/50 font-bold uppercase tracking-wider mb-3">Semana Anterior</p>
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-brand-white/60">Cortes</span>
                <span className="text-sm font-bold text-white">{semanaAnterior.cortes}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-brand-white/60">Servicios ({pctServicio}%)</span>
                <span className="text-sm font-bold text-emerald-400">{formatCurrency(semanaAnterior.gananciaServicios)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-brand-white/60">Productos ({pctProducto}%)</span>
                <span className="text-sm font-bold text-purple-400">{formatCurrency(semanaAnterior.gananciaProductos)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-brand-plomo-light/30">
                <span className="text-xs text-brand-white/80 font-bold">Total</span>
                <span className="text-base font-black text-white">{formatCurrency(semanaAnterior.gananciaTotal)}</span>
              </div>
            </div>
          </div>

          {/* Diferencia */}
          <div className="col-span-2 bg-brand-black/60 border border-brand-plomo-light/20 rounded-xl p-4 flex items-center justify-center gap-4">
            {compIcon(semanaActual.gananciaTotal, semanaAnterior.gananciaTotal)}
            <span className={`text-sm font-bold ${compColor(semanaActual.gananciaTotal, semanaAnterior.gananciaTotal)}`}>
              {compPct(semanaActual.gananciaTotal, semanaAnterior.gananciaTotal)} comparado con la semana anterior
            </span>
          </div>
        </div>
      </section>

      {/* ─── MEJOR DÍA + PRODUCTOS TOP ──────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Mejor Día */}
        <section className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6">
          <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            🏆 Tu Mejor Día
          </h2>
          {mejorDia ? (
            <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/25 rounded-xl p-5 text-center">
              <p className="text-xs text-brand-white/60 font-bold uppercase mb-1">Fecha</p>
              <p className="text-sm font-black text-white capitalize mb-3">
                {new Date(mejorDia + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
              <p className="text-3xl font-black text-yellow-400">{formatCurrency(mejorDiaGanancia)}</p>
              <p className="text-[10px] text-brand-white/40 mt-1">Ganancia neta ese día</p>
            </div>
          ) : (
            <p className="text-xs text-brand-white/40 text-center py-8">Sin datos aún</p>
          )}
        </section>

        {/* Productos Más Vendidos */}
        <section className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6">
          <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Package className="w-4 h-4 text-brand-white/60" /> Top Productos Vendidos
          </h2>
          {topProductos.length === 0 ? (
            <p className="text-xs text-brand-white/40 text-center py-8">Sin ventas de productos aún</p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {topProductos.map(([nombre, cantidad], i) => {
                const maxCant = topProductos[0][1] as number
                const pct = (cantidad / maxCant) * 100
                return (
                  <div key={nombre} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-brand-white/80 font-bold flex items-center gap-2">
                        <span className="text-[10px] text-brand-white/30 w-4">#{i + 1}</span>
                        {nombre}
                      </span>
                      <span className="text-xs text-brand-white/60 font-bold">{cantidad} uds.</span>
                    </div>
                    <div className="w-full bg-brand-black/50 rounded-full h-1.5">
                      <div
                        className="bg-gradient-to-r from-red-500 to-red-400 h-1.5 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
