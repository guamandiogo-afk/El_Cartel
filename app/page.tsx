import { ArrowRight, Calendar, Clock, DollarSign, Plus, UserPlus, Scissors, ShieldAlert } from "lucide-react";
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import ProfileDropdown from "./components/ProfileDropdown";
import NotificationBell from "./components/NotificationBell";

// Función auxiliar para formatear la hora (ej: 14:00)
function formatTime(dateString: string) {
  return new Date(dateString).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

export default async function Home() {
  const supabase = await createClient()

  // 1. Obtener la sesión actual de Supabase
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 2. Obtener el perfil y el rol desde la base de datos PostgreSQL
  const { data: usuario } = await supabase
    .from('usuario')
    .select(`
      id_usuario,
      nombre, 
      apellido,
      email,
      usuario_rol (
        rol (
          nombre_rol
        )
      )
    `)
    .eq('auth_user_id', user.id)
    .single()

  // Extraer los nombres de los roles que tenga este usuario
  const roles = usuario?.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol) || []
  const isAdmin = roles.includes('Administrador')
  const isBarbero = roles.includes('Barbero')

  // Si es Barbero y no es Admin, redireccionar automáticamente a su panel de "Mi Día"
  if (isBarbero && !isAdmin) {
    redirect('/mi-dia')
  }

  // Si no es admin (y no es barbero redireccionado), mostrar acceso restringido
  if (!isAdmin) {
    return (
      <div className="flex flex-col gap-6 p-4">
        <header className="flex justify-end">
          <ProfileDropdown usuario={usuario} />
        </header>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <ShieldAlert className="w-16 h-16 text-brand-plomo-light" />
          <h1 className="text-2xl font-bold text-white">Acceso Restringido</h1>
          <p className="text-brand-white/60 text-center max-w-md">
            Bienvenido, {usuario?.nombre}. Actualmente eres un cliente o no tienes permisos de Administrador para ver este panel.
          </p>
        </div>
      </div>
    )
  }

  // ==========================================
  // CONSULTAS REALES A LA BASE DE DATOS
  // ==========================================
  
  // Calcular inicio y fin del día actual
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  // A. Obtener Reservas de hoy
  const { data: reservasHoy } = await supabase
    .from('reserva')
    .select(`
      id_reserva, fecha, estado,
      servicio ( nombre_servicio, precio ),
      cliente ( nombre_invitado, usuario ( nombre, apellido ) ),
      barbero:id_barbero ( nombre, apellido )
    `)
    .gte('fecha', todayStart.toISOString())
    .lt('fecha', todayEnd.toISOString())
    .order('fecha', { ascending: true })

  // B. Calcular Estadísticas
  const totalReservas = reservasHoy?.length || 0;
  
  // Sumar precios de servicios de reservas no canceladas
  const ingresosEst = reservasHoy
    ?.filter(r => r.estado !== 'cancelada')
    ?.reduce((sum, r) => {
      // TypeScript safety para el acceso anidado
      const precio = (r.servicio as any)?.precio;
      return sum + (Number(precio) || 0);
    }, 0) || 0;
  
  // Filtrar los próximos turnos (desde la hora actual hacia adelante)
  const now = new Date();
  const proximosTurnos = reservasHoy?.filter(r => new Date(r.fecha) >= now).slice(0, 5) || [];

  // C. Obtener el estado del equipo (Barberos)
  const { data: barberosData } = await supabase
    .from('usuario')
    .select(`
      id_usuario, 
      nombre, 
      apellido, 
      usuario_rol!inner ( rol!inner ( nombre_rol ) )
    `)
    .eq('usuario_rol.rol.nombre_rol', 'Barbero');

  // D. Obtener productos con stock bajo (<= 5)
  const { data: stockBajo } = await supabase
    .from('inventario_producto')
    .select(`
      cantidad,
      producto (
        nombre_producto
      )
    `)
    .lte('cantidad', 5)
    .order('cantidad', { ascending: true });

  // E. Obtener total facturado histórico
  const { data: todasVentas } = await supabase.from('venta').select('total')
  const gananciasTotales = todasVentas?.reduce((sum, v) => sum + Number(v.total), 0) || 0

  // F. Obtener todas las reservas completadas
  const { data: reservasCompletadas } = await supabase
    .from('reserva')
    .select('estado, servicio ( precio )')
    .eq('estado', 'completada')

  const totalServicios = reservasCompletadas?.reduce((sum, r) => sum + Number((r.servicio as any)?.precio || 0), 0) || 0
  const miBeneficioCortes = totalServicios * 0.5

  const stockCriticoCount = stockBajo?.filter((p: any) => p.cantidad <= 3).length || 0
  const stockBajoCount = stockBajo?.filter((p: any) => p.cantidad > 3 && p.cantidad <= 5).length || 0

  return (
    <div className="flex flex-col gap-6 md:gap-8 max-w-6xl mx-auto">
      
      {/* Header section con Perfil */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-1 md:mb-2">
            Bienvenido, {usuario?.nombre || 'Administrador'}
          </h1>
          <p className="text-sm md:text-base text-brand-white/60">
            Aquí está el resumen del día para tu barbería. {isAdmin ? "(Rol: Admin)" : "(Sin Rol)"}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button className="flex items-center justify-center gap-2 bg-white text-brand-black px-4 py-2.5 rounded-lg font-semibold hover:bg-white/90 transition-colors shadow-lg whitespace-nowrap cursor-pointer">
            <Plus className="w-5 h-5" />
            Nueva Reserva
          </button>
          
          {/* Campanita de Notificaciones */}
          <NotificationBell />
          
          {/* Dropdown de Perfil Dinámico */}
          <ProfileDropdown usuario={usuario} />
        </div>
      </header>

      {/* Alertas de Stock */}
      {stockBajo && stockBajo.length > 0 && (
        <section className="flex flex-col gap-3">
          {stockBajo.map((inv: any, index: number) => {
            const prod = inv.producto
            const cantidad = inv.cantidad
            const isCritical = cantidad <= 3

            return (
              <div 
                key={index} 
                className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border gap-3 ${
                  isCritical 
                    ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                    : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'
                } shadow-sm`}
              >
                <div className="flex items-center gap-3">
                  <ShieldAlert className={`w-5 h-5 shrink-0 ${isCritical ? 'text-red-400' : 'text-yellow-400'}`} />
                  <p className="text-sm">
                    <span className="font-bold">{isCritical ? 'CRÍTICO: ' : 'ADVERTENCIA: '}</span>
                    El producto <span className="font-semibold text-white">{prod?.nombre_producto}</span> está por agotarse en inventario.
                  </p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-bold border shrink-0 text-center ${
                  isCritical 
                    ? 'bg-red-500/20 border-red-500/30 text-red-300' 
                    : 'bg-yellow-500/20 border-yellow-500/30 text-yellow-300'
                }`}>
                  Quedan {cantidad} unidades
                </span>
              </div>
            )
          })}
        </section>
      )}

      {/* Stats Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
        {/* Reservas de Hoy */}
        <div className="bg-brand-plomo p-5 md:p-6 rounded-2xl border border-brand-plomo-light flex flex-col justify-between shadow-sm hover:border-brand-white/10 transition-all">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h3 className="text-xs md:text-sm text-brand-white/60 font-semibold uppercase tracking-wider">Reservas de Hoy</h3>
            <div className="p-2 bg-brand-plomo-light rounded-xl">
              <Calendar className="w-4 h-4 md:w-5 md:h-5 text-brand-white" />
            </div>
          </div>
          <p className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">{totalReservas}</p>
          <span className="text-[10px] text-brand-white/40 mt-1 font-medium">Hoy</span>
        </div>
        
        {/* Ganancias Totales */}
        <div className="bg-brand-plomo p-5 md:p-6 rounded-2xl border border-brand-plomo-light flex flex-col justify-between shadow-sm hover:border-brand-white/10 transition-all">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h3 className="text-xs md:text-sm text-brand-white/60 font-semibold uppercase tracking-wider">Ganancias Totales</h3>
            <div className="p-2 bg-green-500/10 rounded-xl">
              <DollarSign className="w-4 h-4 md:w-5 md:h-5 text-green-400" />
            </div>
          </div>
          <p className="text-2xl md:text-4xl font-extrabold text-green-400 tracking-tight">${gananciasTotales.toFixed(2)}</p>
          <span className="text-[10px] text-brand-white/40 mt-1 font-medium">Histórico</span>
        </div>
        
        {/* Mi Beneficio de Barberos */}
        <div className="bg-brand-plomo p-5 md:p-6 rounded-2xl border border-brand-plomo-light flex flex-col justify-between shadow-sm hover:border-brand-white/10 transition-all">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h3 className="text-xs md:text-sm text-brand-white/60 font-semibold uppercase tracking-wider">Mi Beneficio (50%)</h3>
            <div className="p-2 bg-blue-500/10 rounded-xl">
              <Scissors className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
            </div>
          </div>
          <p className="text-2xl md:text-4xl font-extrabold text-blue-400 tracking-tight">${miBeneficioCortes.toFixed(2)}</p>
          <span className="text-[10px] text-brand-white/40 mt-1 font-medium">De cortes de barberos</span>
        </div>
        
        {/* Alerta de Stock */}
        <div className={`p-5 md:p-6 rounded-2xl border flex flex-col justify-between shadow-sm transition-all ${
          stockCriticoCount > 0 
            ? 'bg-red-500/5 border-red-500/25' 
            : stockBajoCount > 0 
              ? 'bg-yellow-500/5 border-yellow-500/25' 
              : 'bg-brand-plomo border-brand-plomo-light'
        }`}>
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h3 className="text-xs md:text-sm text-brand-white/60 font-semibold uppercase tracking-wider">Alerta de Stock</h3>
            <div className={`p-2 rounded-xl ${
              stockCriticoCount > 0 
                ? 'bg-red-500/20 text-red-400' 
                : stockBajoCount > 0 
                  ? 'bg-yellow-500/20 text-yellow-400' 
                  : 'bg-brand-plomo-light text-brand-white/60'
            }`}>
              <ShieldAlert className="w-4 h-4 md:w-5 md:h-5" />
            </div>
          </div>
          <div>
            <p className={`text-2xl md:text-4xl font-extrabold tracking-tight ${
              stockCriticoCount > 0 
                ? 'text-red-400' 
                : stockBajoCount > 0 
                  ? 'text-yellow-400' 
                  : 'text-white'
            }`}>
              {stockCriticoCount + stockBajoCount} prod.
            </p>
            <span className="text-[10px] text-brand-white/40 mt-1 block font-medium">
              {stockCriticoCount > 0 
                ? `¡Hay ${stockCriticoCount} en estado crítico!` 
                : stockBajoCount > 0 
                  ? `Hay ${stockBajoCount} productos bajos` 
                  : 'Inventario al día'}
            </span>
          </div>
        </div>
      </section>

      {/* Main Grid: Reservations & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-8">
        
        {/* Próximos Turnos (Conectados a BD) */}
        <section className="lg:col-span-2 flex flex-col h-full">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h2 className="text-lg md:text-xl font-semibold text-white">Próximos Turnos</h2>
            <a href="#" className="flex items-center gap-1 text-sm font-medium text-brand-white/60 hover:text-white transition-colors p-2">
              Ver todos <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="bg-brand-plomo rounded-2xl border border-brand-plomo-light overflow-hidden shadow-sm flex-1">
            <div className="flex flex-col h-full">
              
              {proximosTurnos.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-10 h-full text-brand-white/40">
                  <Calendar className="w-12 h-12 mb-3 opacity-20" />
                  <p>No hay próximos turnos para hoy</p>
                </div>
              ) : (
                proximosTurnos.map((turno: any, i: number) => {
                  // Resolver el nombre del cliente (invitado o registrado)
                  const cli = turno.cliente;
                  const clienteNombre = cli?.usuario ? `${cli.usuario.nombre} ${cli.usuario.apellido}` : (cli?.nombre_invitado || 'Cliente');
                  const iniciales = clienteNombre.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
                  
                  return (
                    <div key={turno.id_reserva || i} className="p-4 md:p-5 border-b border-brand-plomo-light/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0 hover:bg-brand-plomo-light/30 transition-colors cursor-pointer">
                      <div className="flex items-center gap-3 md:gap-4">
                        <div className="h-10 w-10 md:h-11 md:w-11 rounded-full bg-brand-plomo-light flex items-center shrink-0 justify-center font-bold text-brand-white shadow-inner text-sm md:text-base">
                          {iniciales}
                        </div>
                        <div>
                          <h4 className="font-semibold text-white text-[14px] md:text-[15px]">{clienteNombre}</h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="inline-block w-2 h-2 rounded-full bg-blue-500"></span>
                            <p className="text-xs md:text-sm text-brand-white/60">
                              {(turno.servicio as any)?.nombre_servicio || 'Servicio General'}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="text-left sm:text-right pl-14 sm:pl-0">
                        <p className="font-semibold text-white text-sm md:text-base">{formatTime(turno.fecha)}</p>
                        <p className="text-[10px] md:text-xs text-brand-white/40 font-medium uppercase mt-0.5 md:mt-1">Con {(turno.barbero as any)?.nombre}</p>
                      </div>
                    </div>
                  );
                })
              )}

            </div>
          </div>
        </section>

        {/* Staff Status & Activity (Conectado a BD) */}
        <div className="flex flex-col gap-6 md:gap-8">
          
          {/* Staff Status */}
          <section>
            <h2 className="text-lg md:text-xl font-semibold text-white mb-3 md:mb-4">Estado del Equipo</h2>
            <div className="bg-brand-plomo rounded-2xl border border-brand-plomo-light p-5 shadow-sm flex flex-col gap-4">
              
              {(!barberosData || barberosData.length === 0) ? (
                <p className="text-sm text-brand-white/50 text-center py-4">No hay barberos registrados.</p>
              ) : (
                barberosData.map((barbero: any) => (
                  <div key={barbero.id_usuario} className="flex justify-between items-center group cursor-pointer hover:bg-brand-plomo-light/20 p-2 -mx-2 rounded-lg transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <div className="w-10 h-10 rounded-full bg-brand-black flex items-center justify-center text-white border-2 border-brand-plomo-light font-bold">
                          {barbero.nombre[0]}{barbero.apellido[0]}
                        </div>
                        <span className="h-3 w-3 rounded-full bg-green-500 absolute bottom-0 right-[-2px] border-2 border-brand-plomo"></span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-white text-sm md:text-[15px]">{barbero.nombre} {barbero.apellido}</h4>
                        <p className="text-xs text-brand-white/60 mt-0.5">Barbero</p>
                      </div>
                    </div>
                  </div>
                ))
              )}

            </div>
          </section>

          {/* Activity Feed (Mocked visual por ahora, podrías conectarlo a la tabla venta o mensaje_personal) */}
          <section>
            <h2 className="text-lg md:text-xl font-semibold text-white mb-3 md:mb-4">Actividad Reciente</h2>
            <div className="bg-brand-plomo rounded-2xl border border-brand-plomo-light p-5 shadow-sm">
              <div className="flex flex-col gap-6">
                <div className="flex relative pl-5">
                  <span className="absolute left-0 top-1.5 h-2 w-2 rounded-full bg-blue-500 ring-4 ring-brand-plomo"></span>
                  <div className="flex-1 border-l border-brand-plomo-light pl-4 -ml-[23px] pb-1">
                    <p className="text-[13px] md:text-sm text-white">Ingresaste al sistema</p>
                    <p className="text-xs text-brand-white/50 mt-1">Recién</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
          
        </div>
      </div>
    </div>
  );
}
