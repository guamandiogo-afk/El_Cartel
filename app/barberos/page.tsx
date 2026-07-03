import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Scissors, DollarSign, ShoppingBag, Users, TrendingUp, Award } from 'lucide-react'

function formatCurrency(n: number) {
  return new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' }).format(n)
}

export default async function BarberosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Fechas del día actual
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const todayEnd = new Date(todayStart)
  todayEnd.setDate(todayEnd.getDate() + 1)

  // 1. Obtener todos los barberos
  const { data: currentUser } = await supabase
    .from('usuario')
    .select(`usuario_rol ( rol ( nombre_rol ) )`)
    .eq('auth_user_id', user.id)
    .single()
  
  const roles = currentUser?.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol) || []
  const isAdmin = roles.includes('Administrador')

  if (!isAdmin) {
    redirect('/')
  }

  const { data: barberos } = await supabase
    .from('usuario')
    .select(`
      id_usuario, nombre, apellido, email,
      usuario_rol!inner ( rol!inner ( nombre_rol ) ),
      configuracion_comision ( porcentaje_servicio, porcentaje_producto )
    `)
    .eq('usuario_rol.rol.nombre_rol', 'Barbero')

  // 2. Obtener TODAS las reservas de hoy (para todos los barberos)
  const { data: reservasHoy } = await supabase
    .from('reserva')
    .select(`
      id_reserva, id_barbero, estado,
      servicio ( precio, nombre_servicio, en_promocion, precio_promocion )
    `)
    .gte('fecha', todayStart.toISOString())
    .lt('fecha', todayEnd.toISOString())

  // 3. Obtener TODAS las ventas de productos de hoy
  const { data: ventasHoy } = await supabase
    .from('venta')
    .select(`
      id_venta, id_barbero, total,
      detalle_venta ( cantidad, precio, id_producto )
    `)
    .gte('fecha', todayStart.toISOString())
    .lt('fecha', todayEnd.toISOString())

  // 4. Calcular estadísticas por barbero
  const barberoStats = (barberos || []).map((barbero: any) => {
    const id = barbero.id_usuario
    const pctServicio = barbero.configuracion_comision?.[0]?.porcentaje_servicio ?? 50
    const pctProducto = barbero.configuracion_comision?.[0]?.porcentaje_producto ?? 10

    // Reservas de este barbero hoy
    const misReservas = reservasHoy?.filter(r => r.id_barbero === id) || []
    const completadas = misReservas.filter(r => r.estado === 'completada')
    const pendientes = misReservas.filter(r => r.estado === 'pendiente' || r.estado === 'confirmada')
    const totalCortesCount = completadas.length
    
    const totalCortes100 = completadas.reduce((sum, r) => {
      const s = r.servicio as any
      const precioCobrado = s?.en_promocion ? s.precio_promocion : s?.precio
      return sum + Number(precioCobrado || 0)
    }, 0)
    const gananciaCortes = totalCortes100 * (pctServicio / 100)

    // Ventas de productos de este barbero hoy
    const misVentas = ventasHoy?.filter(v => v.id_barbero === id) || []
    const totalProductos = misVentas.reduce((sum, v) => {
      const soloProds = v.detalle_venta?.filter((d: any) => d.id_producto)
        .reduce((s: number, d: any) => s + Number(d.precio) * d.cantidad, 0) || 0
      return sum + soloProds
    }, 0)
    const gananciaProductos = totalProductos * (pctProducto / 100)

    return {
      id,
      nombre: barbero.nombre,
      apellido: barbero.apellido,
      email: barbero.email,
      pctServicio,
      pctProducto,
      totalCortesCount,
      pendientesCount: pendientes.length,
      totalCortes100,
      gananciaCortes,
      totalProductos,
      gananciaProductos,
      totalGenerado: totalCortes100 + totalProductos,
    }
  }).sort((a, b) => b.totalGenerado - a.totalGenerado)

  // Totales globales del día
  const totalIngresoDia = barberoStats.reduce((s, b) => s + b.totalGenerado, 0)
  const totalCortesDia = barberoStats.reduce((s, b) => s + b.totalCortesCount, 0)
  const totalProductosDia = barberoStats.reduce((s, b) => s + b.totalProductos, 0)

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12">

      {/* Header */}
      <div className="flex items-center justify-between mt-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-1">
            Barberos — Rendimiento del Día
          </h1>
          <p className="text-sm text-brand-white/50 capitalize">
            {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-brand-plomo border border-brand-plomo-light rounded-xl text-sm text-brand-white/60">
          <Users className="w-4 h-4 text-blue-400" />
          {barberoStats.length} barbero(s) activo(s)
        </div>
      </div>

      {/* KPI Globales del Día */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-brand-white/60">Cortes Realizados Hoy</span>
            <div className="p-2.5 rounded-xl bg-blue-500/20"><Scissors className="w-5 h-5 text-blue-400" /></div>
          </div>
          <p className="text-3xl font-bold text-white">{totalCortesDia}</p>
          <p className="text-xs text-brand-white/40">Entre todos los barberos</p>
        </div>

        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-brand-white/60">Dinero Total Generado</span>
            <div className="p-2.5 rounded-xl bg-green-500/20"><DollarSign className="w-5 h-5 text-green-400" /></div>
          </div>
          <p className="text-3xl font-bold text-green-400">{formatCurrency(totalIngresoDia)}</p>
          <p className="text-xs text-brand-white/40">Cortes + productos vendidos</p>
        </div>

        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-brand-white/60">Productos Vendidos</span>
            <div className="p-2.5 rounded-xl bg-purple-500/20"><ShoppingBag className="w-5 h-5 text-purple-400" /></div>
          </div>
          <p className="text-3xl font-bold text-purple-400">{formatCurrency(totalProductosDia)}</p>
          <p className="text-xs text-brand-white/40">Total de productos facturados hoy</p>
        </div>
      </section>

      {/* Tarjetas de Barberos */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-yellow-400" />
          Detalle por Barbero
        </h2>

        {barberoStats.length === 0 ? (
          <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-10 text-center">
            <Users className="w-12 h-12 mx-auto mb-3 text-brand-white/20" />
            <p className="text-brand-white/40 text-sm">No hay barberos registrados aún</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {barberoStats.map((b, i) => (
              <div key={b.id} className="bg-brand-plomo border border-brand-plomo-light rounded-2xl overflow-hidden shadow-sm hover:border-brand-white/20 transition-colors">
                
                {/* Header del Barbero */}
                <div className="flex items-center gap-4 p-5 border-b border-brand-plomo-light/40">
                  <div className="relative shrink-0">
                    <div className="w-14 h-14 rounded-full bg-brand-black border-2 border-brand-plomo-light flex items-center justify-center text-lg font-bold text-white shadow-inner">
                      {b.nombre[0]}{b.apellido[0]}
                    </div>
                    {i === 0 && barberoStats.length > 1 && b.totalGenerado > 0 && (
                      <span className="absolute -top-1 -right-1 text-yellow-400 text-sm">⭐</span>
                    )}
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-brand-plomo"></span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-white">{b.nombre} {b.apellido}</h3>
                    <p className="text-xs text-brand-white/40">{b.email}</p>
                    <p className="text-xs text-brand-white/50 mt-1">
                      Comisión: <span className="text-green-400 font-semibold">{b.pctServicio}%</span> cortes · <span className="text-purple-400 font-semibold">{b.pctProducto}%</span> productos
                    </p>
                  </div>
                  {b.pendientesCount > 0 && (
                    <div className="shrink-0 px-3 py-1.5 bg-yellow-500/15 border border-yellow-500/30 rounded-lg text-center">
                      <p className="text-lg font-bold text-yellow-400">{b.pendientesCount}</p>
                      <p className="text-[9px] text-yellow-400/60 uppercase font-semibold">Pendientes</p>
                    </div>
                  )}
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 divide-x divide-brand-plomo-light/30">
                  
                  {/* Cortes Realizados */}
                  <div className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1.5 mb-2">
                      <Scissors className="w-3.5 h-3.5 text-blue-400" />
                      <span className="text-[10px] text-brand-white/50 uppercase font-semibold">Cortes</span>
                    </div>
                    <p className="text-xl font-bold text-white">{b.totalCortesCount}</p>
                    <p className="text-xs text-brand-white/40 mt-1">{formatCurrency(b.totalCortes100)}</p>
                  </div>

                  {/* Ganancia por Cortes */}
                  <div className="p-4 text-center bg-green-500/[0.03]">
                    <div className="flex items-center justify-center gap-1.5 mb-2">
                      <DollarSign className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-[10px] text-green-400/60 uppercase font-semibold">Su Ganancia</span>
                    </div>
                    <p className="text-xl font-bold text-green-400">{formatCurrency(b.gananciaCortes)}</p>
                    <p className="text-xs text-green-400/40 mt-1">{b.pctServicio}% de cortes</p>
                  </div>

                  {/* Ganancia por Productos */}
                  <div className="p-4 text-center bg-purple-500/[0.03]">
                    <div className="flex items-center justify-center gap-1.5 mb-2">
                      <ShoppingBag className="w-3.5 h-3.5 text-purple-400" />
                      <span className="text-[10px] text-purple-400/60 uppercase font-semibold">Productos</span>
                    </div>
                    <p className="text-xl font-bold text-purple-400">{formatCurrency(b.gananciaProductos)}</p>
                    <p className="text-xs text-purple-400/40 mt-1">{b.pctProducto}% de {formatCurrency(b.totalProductos)}</p>
                  </div>

                </div>

                {/* Footer: Total Generado */}
                <div className="flex items-center justify-between px-5 py-3 bg-brand-black/40 border-t border-brand-plomo-light/20">
                  <span className="text-xs text-brand-white/50 font-medium flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5" /> Total generado hoy
                  </span>
                  <span className="text-base font-bold text-white">{formatCurrency(b.totalGenerado)}</span>
                </div>

              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  )
}
