import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import {
  DollarSign,
  Scissors,
  TrendingUp,
  ShoppingBag,
  Award,
  BarChart2,
  CreditCard,
  Activity,
  Landmark,
} from 'lucide-react'
import { PaymentPieChart, ServiceBarChart } from './components/Charts'

// ------------ Helpers ------------
function formatCurrency(n: number) {
  return new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' }).format(n)
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: any
  label: string
  value: string
  sub?: string
  accent: string
}) {
  return (
    <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5 flex flex-col gap-3 shadow-sm hover:border-brand-white/20 transition-colors">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-brand-white/60">{label}</span>
        <div className={`p-2.5 rounded-xl ${accent}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
      {sub && <p className="text-xs text-brand-white/50 mt-1">{sub}</p>}
    </div>
  )
}

// ------------ Page Component ------------
export default async function ReportesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // ====================================================================
  //  QUERIES A LA BASE DE DATOS
  // ====================================================================

  // 1. Todas las ventas (con pagos y detalles)
  const { data: ventas } = await supabase
    .from('venta')
    .select(`
      id_venta, total, fecha, id_barbero,
      pago ( monto, metodo_pago, porcentaje_barbero ),
      detalle_venta ( cantidad, precio, id_servicio, id_producto ),
      usuario:id_barbero ( nombre, apellido ),
      sucursal:id_sucursal ( nombre_sucursal )
    `)
    .order('fecha', { ascending: false })

  // 2. Todos los servicios (para mapear nombres)
  const { data: servicios } = await supabase.from('servicio').select('id_servicio, nombre_servicio')
  const servicioMap: Record<number, string> = {}
  servicios?.forEach((s: any) => { servicioMap[s.id_servicio] = s.nombre_servicio })

  // 3. Todos los productos (para mapear nombres)
  const { data: productos } = await supabase.from('producto').select('id_producto, nombre_producto')
  const productoMap: Record<number, string> = {}
  productos?.forEach((p: any) => { productoMap[p.id_producto] = p.nombre_producto })

  // 4. Comisiones configuradas por barbero
  const { data: comisiones } = await supabase
    .from('configuracion_comision')
    .select('id_barbero, porcentaje_servicio, porcentaje_producto')

  // ====================================================================
  //  KPI CALCULATIONS
  // ====================================================================
  const totalIngresos = ventas?.reduce((sum, v) => sum + Number(v.total), 0) || 0

  // Días únicos con ventas (para promedio diario)
  const diasConVentas = new Set(ventas?.map(v => v.fecha?.substring(0, 10))).size || 1
  const promedioDiario = totalIngresos / diasConVentas

  // Servicios realizados (detalles que tengan id_servicio)
  let totalServiciosCount = 0
  ventas?.forEach(v => {
    v.detalle_venta?.forEach((d: any) => {
      if (d.id_servicio) totalServiciosCount += d.cantidad
    })
  })

  // ====================================================================
  //  MÉTODOS DE PAGO (para el Pie Chart)
  // ====================================================================
  const paymentMap: Record<string, { count: number; amount: number }> = {}
  ventas?.forEach(v => {
    v.pago?.forEach((p: any) => {
      const m = p.metodo_pago || 'otro'
      if (!paymentMap[m]) paymentMap[m] = { count: 0, amount: 0 }
      paymentMap[m].count++
      paymentMap[m].amount += Number(p.monto)
    })
  })
  const paymentLabel: Record<string, string> = {
    efectivo: 'Efectivo',
    tarjeta: 'Tarjeta',
    transferencia: 'Transferencia',
    qr: 'Código QR (QR)',
    otro: 'Otro',
  }
  const paymentChartData = Object.entries(paymentMap).map(([key, val]) => ({
    name: paymentLabel[key] || key,
    value: val.count,
    amount: val.amount,
  }))

  // ====================================================================
  //  TOP SERVICIOS (para el Bar Chart)
  // ====================================================================
  const serviceCount: Record<number, number> = {}
  ventas?.forEach(v => {
    v.detalle_venta?.forEach((d: any) => {
      if (d.id_servicio) {
        serviceCount[d.id_servicio] = (serviceCount[d.id_servicio] || 0) + d.cantidad
      }
    })
  })
  const serviceChartData = Object.entries(serviceCount)
    .map(([id, cantidad]) => ({ name: servicioMap[Number(id)] || 'Servicio', cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 6)

  // ====================================================================
  //  TOP PRODUCTOS
  // ====================================================================
  const productCount: Record<number, { cantidad: number; ingresos: number }> = {}
  ventas?.forEach(v => {
    v.detalle_venta?.forEach((d: any) => {
      if (d.id_producto) {
        if (!productCount[d.id_producto]) productCount[d.id_producto] = { cantidad: 0, ingresos: 0 }
        productCount[d.id_producto].cantidad += d.cantidad
        productCount[d.id_producto].ingresos += Number(d.precio) * d.cantidad
      }
    })
  })
  const topProductos = Object.entries(productCount)
    .map(([id, data]) => ({ nombre: productoMap[Number(id)] || 'Producto', ...data }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 6)

  // ====================================================================
  //  DESEMPEÑO DE BARBEROS (solo efectivo)
  // ====================================================================
  const barberoMap: Record<number, {
    nombre: string
    sucursal: string
    cortes: number
    ingresoEfectivo: number
    totalVentas: number
  }> = {}

  ventas?.forEach((v: any) => {
    if (!v.id_barbero) return
    const id = v.id_barbero
    if (!barberoMap[id]) {
      barberoMap[id] = {
        nombre: `${v.usuario?.nombre || ''} ${v.usuario?.apellido || ''}`.trim(),
        sucursal: v.sucursal?.nombre_sucursal || '-',
        cortes: 0,
        ingresoEfectivo: 0,
        totalVentas: 0,
      }
    }
    barberoMap[id].totalVentas++

    // Contar cortes (servicios)
    v.detalle_venta?.forEach((d: any) => {
      if (d.id_servicio) barberoMap[id].cortes += d.cantidad
    })

    // Sumar solo pagos en efectivo
    v.pago?.forEach((p: any) => {
      if (p.metodo_pago === 'efectivo') {
        barberoMap[id].ingresoEfectivo += Number(p.monto)
      }
    })
  })

  const topBarberos = Object.values(barberoMap).sort((a, b) => b.cortes - a.cortes)

  // ====================================================================
  //  GANANCIA DEL ADMINISTRADOR POR BARBERO
  // ====================================================================
  const comisionMap: Record<number, { porcentaje_servicio: number; porcentaje_producto: number }> = {}
  comisiones?.forEach((c: any) => {
    comisionMap[c.id_barbero] = {
      porcentaje_servicio: Number(c.porcentaje_servicio) || 50,
      porcentaje_producto: Number(c.porcentaje_producto) || 10,
    }
  })

  const gananciaAdmin: Record<number, {
    nombre: string
    gananciaServicios: number
    gananciaProductos: number
    totalServicios: number
    totalProductos: number
    pctServicio: number
    pctProducto: number
  }> = {}

  ventas?.forEach((v: any) => {
    if (!v.id_barbero) return
    const id = v.id_barbero
    const comision = comisionMap[id] || { porcentaje_servicio: 50, porcentaje_producto: 10 }
    const pctAdminServicio = 100 - comision.porcentaje_servicio
    const pctAdminProducto = 100 - comision.porcentaje_producto

    if (!gananciaAdmin[id]) {
      gananciaAdmin[id] = {
        nombre: `${v.usuario?.nombre || ''} ${v.usuario?.apellido || ''}`.trim(),
        gananciaServicios: 0,
        gananciaProductos: 0,
        totalServicios: 0,
        totalProductos: 0,
        pctServicio: pctAdminServicio,
        pctProducto: pctAdminProducto,
      }
    }

    v.detalle_venta?.forEach((d: any) => {
      const monto = Number(d.precio) * d.cantidad
      if (d.id_servicio) {
        gananciaAdmin[id].totalServicios += monto
        gananciaAdmin[id].gananciaServicios += monto * (pctAdminServicio / 100)
      }
      if (d.id_producto) {
        gananciaAdmin[id].totalProductos += monto
        gananciaAdmin[id].gananciaProductos += monto * (pctAdminProducto / 100)
      }
    })
  })

  const listaGananciaAdmin = Object.values(gananciaAdmin).sort(
    (a, b) => (b.gananciaServicios + b.gananciaProductos) - (a.gananciaServicios + a.gananciaProductos)
  )
  const totalGananciaAdmin = listaGananciaAdmin.reduce(
    (sum, b) => sum + b.gananciaServicios + b.gananciaProductos, 0
  )

  // ====================================================================
  //  BADGE DE VARIACIÓN (simulado: comparando promedio actual vs $30 meta)
  // ====================================================================
  const metaDiaria = 100
  const pctMeta = Math.min(Math.round((promedioDiario / metaDiaria) * 100), 999)

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex items-center justify-between mt-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-1">
            Reportes & Estadísticas
          </h1>
          <p className="text-sm text-brand-white/50">Vista general del rendimiento de la barbería</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-brand-plomo border border-brand-plomo-light rounded-xl text-sm text-brand-white/60">
          <Activity className="w-4 h-4 text-green-400" />
          Datos en tiempo real
        </div>
      </div>

      {/* KPI CARDS */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={DollarSign}
          label="Ingresos Totales"
          value={formatCurrency(totalIngresos)}
          sub="Suma de todas las ventas registradas"
          accent="bg-green-500/20 text-green-400"
        />
        <StatCard
          icon={Scissors}
          label="Servicios Realizados"
          value={totalServiciosCount.toString()}
          sub="Total de servicios facturados"
          accent="bg-blue-500/20 text-blue-400"
        />
        <StatCard
          icon={TrendingUp}
          label="Promedio Diario"
          value={formatCurrency(promedioDiario)}
          sub={`${pctMeta}% de la meta diaria ($${metaDiaria})`}
          accent="bg-purple-500/20 text-purple-400"
        />
        <StatCard
          icon={ShoppingBag}
          label="Días Activos"
          value={diasConVentas.toString()}
          sub="Días con al menos una venta registrada"
          accent="bg-orange-500/20 text-orange-400"
        />
      </section>

      {/* CHARTS ROW */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Métodos de pago */}
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 bg-purple-500/20 rounded-xl">
              <CreditCard className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Métodos de Pago</h2>
              <p className="text-xs text-brand-white/50">Distribución de transacciones</p>
            </div>
          </div>
          {paymentChartData.length > 0 ? (
            <PaymentPieChart data={paymentChartData} />
          ) : (
            <div className="h-[280px] flex items-center justify-center text-brand-white/30 text-sm">
              No hay datos de pagos aún
            </div>
          )}
        </div>

        {/* Top Servicios */}
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 bg-blue-500/20 rounded-xl">
              <BarChart2 className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Servicios Más Solicitados</h2>
              <p className="text-xs text-brand-white/50">Top 6 por cantidad de veces realizado</p>
            </div>
          </div>
          {serviceChartData.length > 0 ? (
            <ServiceBarChart data={serviceChartData} />
          ) : (
            <div className="h-[280px] flex items-center justify-center text-brand-white/30 text-sm">
              No hay datos de servicios aún
            </div>
          )}
        </div>
      </section>

      {/* BOTTOM TABLES */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Productos Más Vendidos */}
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 bg-orange-500/20 rounded-xl">
              <ShoppingBag className="w-5 h-5 text-orange-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Productos Más Vendidos</h2>
              <p className="text-xs text-brand-white/50">Ceras, shampoos, tintes, etc.</p>
            </div>
          </div>
          {topProductos.length === 0 ? (
            <p className="text-center text-brand-white/30 text-sm py-10">No hay ventas de productos aún</p>
          ) : (
            <div className="flex flex-col gap-2">
              {topProductos.map((prod, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-brand-black/40 transition-colors group">
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0
                      ${i === 0 ? 'bg-yellow-400/20 text-yellow-400' : i === 1 ? 'bg-slate-400/20 text-slate-400' : i === 2 ? 'bg-orange-700/20 text-orange-700' : 'bg-brand-black text-brand-white/40'}`}>
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium text-white group-hover:text-white/90">{prod.nombre}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">{prod.cantidad} uds.</p>
                    <p className="text-xs text-green-400">{formatCurrency(prod.ingresos)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Desempeño de Barberos */}
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 bg-yellow-500/20 rounded-xl">
              <Award className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Desempeño de Barberos</h2>
              <p className="text-xs text-brand-white/50">Cortes, sucursal e ingresos en efectivo</p>
            </div>
          </div>
          {topBarberos.length === 0 ? (
            <p className="text-center text-brand-white/30 text-sm py-10">No hay datos de barberos aún</p>
          ) : (
            <div className="overflow-x-auto -mx-1">
              <table className="w-full text-sm min-w-[400px]">
                <thead>
                  <tr className="text-left border-b border-brand-plomo-light">
                    <th className="pb-3 pr-3 text-xs font-semibold text-brand-white/40 uppercase">Barbero</th>
                    <th className="pb-3 pr-3 text-xs font-semibold text-brand-white/40 uppercase">Sucursal</th>
                    <th className="pb-3 pr-3 text-xs font-semibold text-brand-white/40 uppercase text-center">Ventas</th>
                    <th className="pb-3 pr-3 text-xs font-semibold text-brand-white/40 uppercase text-center">Cortes</th>
                    <th className="pb-3 text-xs font-semibold text-brand-white/40 uppercase text-right">💵 Efectivo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-plomo-light/30">
                  {topBarberos.map((b, i) => (
                    <tr key={i} className="hover:bg-brand-black/40 transition-colors">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-brand-black border border-brand-plomo-light flex items-center justify-center text-xs font-bold text-white shrink-0">
                            {b.nombre.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                          </div>
                          <span className="font-medium text-white">{b.nombre}</span>
                          {i === 0 && <span className="text-yellow-400 text-xs">★</span>}
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-brand-white/60 text-xs">{b.sucursal}</td>
                      <td className="py-3 pr-3 text-center">
                        <span className="px-2 py-1 bg-brand-black rounded-md text-white font-semibold text-xs">{b.totalVentas}</span>
                      </td>
                      <td className="py-3 pr-3 text-center">
                        <span className="px-2 py-1 bg-blue-500/10 text-blue-400 rounded-md font-semibold text-xs">{b.cortes}</span>
                      </td>
                      <td className="py-3 text-right">
                        <span className="font-bold text-green-400">{formatCurrency(b.ingresoEfectivo)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </section>

      {/* ============================================================= */}
      {/*  GANANCIA DEL ADMINISTRADOR POR BARBERO                       */}
      {/* ============================================================= */}
      <section className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 rounded-xl">
              <Landmark className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Mi Ganancia por Barbero</h2>
              <p className="text-xs text-brand-white/50">Lo que tú ganas del trabajo de cada barbero (tu porcentaje)</p>
            </div>
          </div>
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-2 rounded-xl text-lg font-bold">
            {formatCurrency(totalGananciaAdmin)}
          </div>
        </div>

        {listaGananciaAdmin.length === 0 ? (
          <p className="text-center text-brand-white/30 text-sm py-10">No hay datos de ganancias aún</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {listaGananciaAdmin.map((b, i) => {
              const totalBarbero = b.gananciaServicios + b.gananciaProductos
              return (
                <div key={i} className="bg-brand-black border border-brand-plomo-light/50 rounded-xl p-5 flex flex-col gap-4 hover:border-emerald-500/30 transition-colors">
                  {/* Header del barbero */}
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-brand-plomo border-2 border-emerald-500/30 flex items-center justify-center text-sm font-bold text-white shrink-0">
                      {b.nombre.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">{b.nombre}</h3>
                      <p className="text-[11px] text-brand-white/40">Tu ganancia total</p>
                    </div>
                    <span className="ml-auto text-lg font-bold text-emerald-400 shrink-0">
                      {formatCurrency(totalBarbero)}
                    </span>
                  </div>

                  {/* Desglose */}
                  <div className="flex flex-col gap-2.5">
                    {/* Servicios */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Scissors className="w-3.5 h-3.5 text-blue-400" />
                        <span className="text-xs text-brand-white/60">Servicios ({b.pctServicio}% tuyo)</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-white">{formatCurrency(b.gananciaServicios)}</span>
                        <span className="text-[10px] text-brand-white/30 ml-1">de {formatCurrency(b.totalServicios)}</span>
                      </div>
                    </div>

                    {/* Productos */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShoppingBag className="w-3.5 h-3.5 text-orange-400" />
                        <span className="text-xs text-brand-white/60">Productos ({b.pctProducto}% tuyo)</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-white">{formatCurrency(b.gananciaProductos)}</span>
                        <span className="text-[10px] text-brand-white/30 ml-1">de {formatCurrency(b.totalProductos)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Barra de progreso visual */}
                  <div className="mt-1">
                    <div className="w-full h-1.5 bg-brand-plomo-light rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-500"
                        style={{ width: `${totalGananciaAdmin > 0 ? Math.round((totalBarbero / totalGananciaAdmin) * 100) : 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
