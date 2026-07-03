import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ShoppingBag, Scissors, DollarSign, TrendingUp, Settings2 } from 'lucide-react'
import VentaDirectaForm from './components/VentaDirectaForm'
import ComisionesPanel from './components/ComisionesPanel'

function formatCurrency(n: number) {
  return new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' }).format(n)
}

export default async function VentasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Obtener perfil y rol del usuario actual
  const { data: currentUser } = await supabase
    .from('usuario')
    .select(`
      id_usuario, nombre, apellido,
      usuario_rol ( rol ( nombre_rol ) )
    `)
    .eq('auth_user_id', user.id)
    .single()

  const roles = currentUser?.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol) || []
  const isAdmin = roles.includes('Administrador')
  const isBarbero = roles.includes('Barbero')

  // Catálogo de productos
  const { data: productos } = await supabase
    .from('producto')
    .select('*')
    .order('nombre_producto')

  // Barberos activos (para admin) o sólo el usuario actual (para barbero)
  const { data: barberosRaw } = await supabase
    .from('usuario')
    .select(`
      id_usuario, nombre, apellido,
      usuario_rol!inner ( rol!inner ( nombre_rol ) ),
      configuracion_comision ( porcentaje_servicio, porcentaje_producto )
    `)
    .eq('usuario_rol.rol.nombre_rol', 'Barbero')

  const barberos = barberosRaw || []

  // ─── Estadísticas del día actual para el BARBERO actual ───────────────
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const todayEnd = new Date(todayStart)
  todayEnd.setDate(todayEnd.getDate() + 1)

  // Reservas completadas hoy por este barbero
  const { data: reservasHoy } = await supabase
    .from('reserva')
    .select(`
      id_reserva, estado,
      servicio ( precio, en_promocion, precio_promocion )
    `)
    .eq('id_barbero', currentUser?.id_usuario || 0)
    .eq('estado', 'completada')
    .gte('fecha', todayStart.toISOString())
    .lt('fecha', todayEnd.toISOString())

  // Ventas de productos hechas hoy por este barbero
  const { data: ventasProductosHoy } = await supabase
    .from('venta')
    .select(`
      id_venta, total,
      pago ( monto, porcentaje_barbero ),
      detalle_venta ( cantidad, precio, id_producto )
    `)
    .eq('id_barbero', currentUser?.id_usuario || 0)
    .gte('fecha', todayStart.toISOString())
    .lt('fecha', todayEnd.toISOString())

  // Comisión configurada del barbero actual
  const { data: miComision } = await supabase
    .from('configuracion_comision')
    .select('porcentaje_servicio, porcentaje_producto')
    .eq('id_barbero', currentUser?.id_usuario || 0)
    .single()

  const pctServicio = miComision?.porcentaje_servicio ?? 50
  const pctProducto = miComision?.porcentaje_producto ?? 10

  // Cálculos del día
  const totalCortes100 = reservasHoy?.reduce((sum, r) => {
    const s = r.servicio as any
    const precioCobrado = s?.en_promocion ? s.precio_promocion : s?.precio
    return sum + Number(precioCobrado || 0)
  }, 0) || 0
  const gananciaDiaCortes = totalCortes100 * (pctServicio / 100)

  const totalProductosVendidos = ventasProductosHoy?.reduce((sum, v) => {
    const soloProductos = v.detalle_venta?.filter((d: any) => d.id_producto).reduce((s: number, d: any) => s + Number(d.precio) * d.cantidad, 0) || 0
    return sum + soloProductos
  }, 0) || 0
  const gananciaDiaProductos = totalProductosVendidos * (pctProducto / 100)

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12">

      {/* Header */}
      <div className="flex items-center justify-between mt-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-1">
            {isAdmin ? 'Módulo de Ventas' : 'Mis Ventas'}
          </h1>
          <p className="text-sm text-brand-white/50">
            {isAdmin ? 'Administración de ventas directas y comisiones' : `Bienvenido, ${currentUser?.nombre}. Aquí puedes registrar tus ventas del día.`}
          </p>
        </div>
      </div>

      {/* ── ESTADÍSTICAS DEL BARBERO (3 cuadros del día) ── */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4">
          {isAdmin ? 'Mi Resumen del Día' : 'Mi Resumen de Hoy'} ·{' '}
          <span className="text-brand-white/40 font-normal text-sm">
            {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
          </span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

          {/* Cuadro 1: Total Cortes (100%) */}
          <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-5 flex flex-col gap-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-brand-white/60 font-medium">Total Cortes del Día</span>
              <div className="p-2.5 rounded-xl bg-blue-500/20">
                <Scissors className="w-5 h-5 text-blue-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white tracking-tight">{formatCurrency(totalCortes100)}</p>
            <p className="text-xs text-brand-white/40">
              Monto total de {reservasHoy?.length || 0} corte(s) completados · 100%
            </p>
          </div>

          {/* Cuadro 2: Mi Ganancia por Cortes (% configurado) */}
          <div className="bg-gradient-to-br from-green-900/40 to-brand-plomo border border-green-500/20 rounded-2xl p-5 flex flex-col gap-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-green-300/80 font-medium">Mi Ganancia (Cortes)</span>
              <div className="p-2.5 rounded-xl bg-green-500/20">
                <DollarSign className="w-5 h-5 text-green-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-green-400 tracking-tight">{formatCurrency(gananciaDiaCortes)}</p>
            <p className="text-xs text-green-400/50">
              {pctServicio}% de los cortes realizados hoy
            </p>
          </div>

          {/* Cuadro 3: Ganancia por Productos */}
          <div className="bg-gradient-to-br from-purple-900/40 to-brand-plomo border border-purple-500/20 rounded-2xl p-5 flex flex-col gap-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-purple-300/80 font-medium">Ganancia por Productos</span>
              <div className="p-2.5 rounded-xl bg-purple-500/20">
                <TrendingUp className="w-5 h-5 text-purple-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-purple-400 tracking-tight">{formatCurrency(gananciaDiaProductos)}</p>
            <p className="text-xs text-purple-400/50">
              {pctProducto}% de ${totalProductosVendidos.toFixed(2)} en productos vendidos hoy
            </p>
          </div>

        </div>
      </section>

      {/* ── VENTA DIRECTA ── */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-orange-400" />
          Registrar Venta Directa
        </h2>
        <VentaDirectaForm
          productos={productos || []}
          barberos={barberos.map((b: any) => ({ id_usuario: b.id_usuario, nombre: b.nombre, apellido: b.apellido }))}
          currentUserId={currentUser?.id_usuario}
          isAdmin={isAdmin}
        />
      </section>

      {/* ── CONFIGURACIÓN DE COMISIONES (Solo Admin) ── */}
      {isAdmin && (
        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-yellow-500/20 rounded-xl">
              <Settings2 className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Configuración de Comisiones</h2>
              <p className="text-xs text-brand-white/50">Ajusta el % de ganancia para cada barbero individualmente</p>
            </div>
          </div>
          <ComisionesPanel barberos={barberos} />
        </section>
      )}

    </div>
  )
}
