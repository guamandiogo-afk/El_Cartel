import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Scissors, DollarSign, ShoppingBag, Calendar } from 'lucide-react'
import NotificationBell from '../components/NotificationBell'

function formatCurrency(n: number) {
  return new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' }).format(n)
}

export default async function MiDiaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: currentUser } = await supabase
    .from('usuario')
    .select(`id_usuario, nombre, apellido, usuario_rol ( rol ( nombre_rol ) )`)
    .eq('auth_user_id', user.id)
    .single()

  const roles = currentUser?.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol) || []
  const isBarbero = roles.includes('Barbero')

  // Solo barberos pueden ver esta página
  if (!isBarbero) {
    redirect('/')
  }

  // ─── Parámetro de fecha (hoy por defecto) ───────────────────────────────
  const todayStr = new Date().toISOString().split('T')[0]
  const todayStart = new Date(todayStr)
  const todayEnd = new Date(todayStart)
  todayEnd.setDate(todayEnd.getDate() + 1)

  const idBarbero = currentUser?.id_usuario || 0

  // Comisión del barbero
  const { data: comision } = await supabase
    .from('configuracion_comision')
    .select('porcentaje_servicio, porcentaje_producto')
    .eq('id_barbero', idBarbero)
    .single()

  const pctServicio = comision?.porcentaje_servicio ?? 50
  const pctProducto = comision?.porcentaje_producto ?? 10

  // Reservas del día de este barbero
  const { data: reservasHoy } = await supabase
    .from('reserva')
    .select(`
      id_reserva, fecha, estado,
      servicio ( nombre_servicio, precio, duracion_min ),
      cliente ( nombre_invitado, usuario ( nombre, apellido ) ),
      venta (
        id_venta,
        detalle_venta (
          id_producto,
          producto ( nombre_producto )
        )
      )
    `)
    .eq('id_barbero', idBarbero)
    .gte('fecha', todayStart.toISOString())
    .lt('fecha', todayEnd.toISOString())
    .order('fecha', { ascending: true })

  // Ventas directas de productos hoy por este barbero
  const { data: ventasHoy } = await supabase
    .from('venta')
    .select(`
      id_venta, total, fecha,
      pago ( monto, porcentaje_barbero ),
      detalle_venta ( cantidad, precio, id_producto ),
      cliente ( nombre_invitado )
    `)
    .eq('id_barbero', idBarbero)
    .gte('fecha', todayStart.toISOString())
    .lt('fecha', todayEnd.toISOString())

  // Cálculos
  const cortesCompletados = reservasHoy?.filter(r => r.estado === 'completada') || []
  const totalCortes100 = cortesCompletados.reduce((sum, r) => {
    const s = r.servicio as any
    const precioCobrado = s?.en_promocion ? s.precio_promocion : s?.precio
    return sum + Number(precioCobrado || 0)
  }, 0)
  const gananciaDiaCortes = totalCortes100 * (pctServicio / 100)

  const totalProductosVendidos = ventasHoy?.reduce((sum, v) => {
    const soloProductos = v.detalle_venta?.filter((d: any) => d.id_producto)
      .reduce((s: number, d: any) => s + Number(d.precio) * d.cantidad, 0) || 0
    return sum + soloProductos
  }, 0) || 0
  const gananciaDiaProductos = totalProductosVendidos * (pctProducto / 100)

  const now = new Date()
  const proximasReservas = reservasHoy?.filter(r => new Date(r.fecha) >= now) || []
  const reservasPasadas = reservasHoy?.filter(r => new Date(r.fecha) < now) || []

  function clienteNombre(r: any) {
    const cli = r.cliente
    return cli?.usuario ? `${cli.usuario.nombre} ${cli.usuario.apellido}` : (cli?.nombre_invitado || 'Cliente')
  }

  function obtenerProductos(r: any) {
    const ventas = r.venta || []
    const productos: string[] = []
    ventas.forEach((v: any) => {
      v.detalle_venta?.forEach((d: any) => {
        if (d.producto?.nombre_producto) {
          productos.push(d.producto.nombre_producto)
        }
      })
    })
    return productos
  }

  function estadoBadge(estado: string) {
    const map: Record<string, string> = {
      pendiente: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      confirmada: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      completada: 'bg-green-500/20 text-green-400 border-green-500/30',
      cancelada: 'bg-red-500/20 text-red-400 border-red-500/30',
    }
    return map[estado] || 'bg-brand-plomo text-white'
  }

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto pb-12">

      {/* Header */}
      <div className="flex items-center justify-between mt-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Mi Día — {currentUser?.nombre}
          </h1>
          <p className="text-sm text-brand-white/50 mt-1 capitalize">
            {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <NotificationBell />
        </div>
      </div>

      {/* 3 CUADROS DE ESTADÍSTICAS */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-brand-white/60">Total Cortes (100%)</span>
            <div className="p-2.5 rounded-xl bg-blue-500/20">
              <Scissors className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{formatCurrency(totalCortes100)}</p>
          <p className="text-xs text-brand-white/40">{cortesCompletados.length} corte(s) completados hoy</p>
        </div>

        <div className="bg-gradient-to-br from-green-900/40 to-brand-plomo border border-green-500/20 rounded-2xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-green-300/80">Mi Ganancia (Cortes)</span>
            <div className="p-2.5 rounded-xl bg-green-500/20">
              <DollarSign className="w-5 h-5 text-green-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-green-400">{formatCurrency(gananciaDiaCortes)}</p>
          <p className="text-xs text-green-400/50">{pctServicio}% de los cortes realizados</p>
        </div>

        <div className="bg-gradient-to-br from-purple-900/40 to-brand-plomo border border-purple-500/20 rounded-2xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-purple-300/80">Ganancia en Productos</span>
            <div className="p-2.5 rounded-xl bg-purple-500/20">
              <ShoppingBag className="w-5 h-5 text-purple-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-purple-400">{formatCurrency(gananciaDiaProductos)}</p>
          <p className="text-xs text-purple-400/50">{pctProducto}% de ${totalProductosVendidos.toFixed(2)} vendidos</p>
        </div>
      </section>

      {/* AGENDA DEL DÍA */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Próximas Citas */}
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-400" />
            Próximas Citas ({proximasReservas.length})
          </h2>
          {proximasReservas.length === 0 ? (
            <p className="text-center text-brand-white/30 text-sm py-8">No hay más citas pendientes hoy</p>
          ) : (
            <div className="flex flex-col gap-2">
              {proximasReservas.map((r: any) => (
                <div key={r.id_reserva} className="flex items-center gap-3 p-3 bg-brand-black rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-[#7CD4FD]/20 flex items-center justify-center text-xs font-bold text-[#7CD4FD] shrink-0">
                    {clienteNombre(r).substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{clienteNombre(r)}</p>
                    <p className="text-xs text-brand-white/50">{(r.servicio as any)?.nombre_servicio}</p>
                    {obtenerProductos(r).length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {obtenerProductos(r).map((prod, idx) => (
                          <span key={idx} className="text-[9px] bg-blue-500/10 border border-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded font-bold">
                            📦 {prod}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-white">
                      {new Date(r.fecha).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${estadoBadge(r.estado)}`}>
                      {r.estado}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Citas Pasadas del Día */}
        <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5">
          <h2 className="text-base font-semibold text-white mb-4">
            Citas Anteriores Hoy ({reservasPasadas.length})
          </h2>
          {reservasPasadas.length === 0 ? (
            <p className="text-center text-brand-white/30 text-sm py-8">Aún no has atendido a nadie hoy</p>
          ) : (
            <div className="flex flex-col gap-2">
              {reservasPasadas.map((r: any) => (
                <div key={r.id_reserva} className="flex items-center gap-3 p-3 bg-brand-black rounded-xl opacity-70">
                  <div className="w-10 h-10 rounded-full bg-brand-plomo-light flex items-center justify-center text-xs font-bold text-white shrink-0">
                    {clienteNombre(r).substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{clienteNombre(r)}</p>
                    <p className="text-xs text-brand-white/50">{(r.servicio as any)?.nombre_servicio} · ${(r.servicio as any)?.precio}</p>
                    {obtenerProductos(r).length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {obtenerProductos(r).map((prod, idx) => (
                          <span key={idx} className="text-[9px] bg-blue-500/10 border border-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded font-bold">
                            📦 {prod}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-brand-white/40">
                      {new Date(r.fecha).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${estadoBadge(r.estado)}`}>
                      {r.estado}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </section>
    </div>
  )
}
