"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, Scissors, Grid, Calendar, Users, Settings, X, BarChart2, ShoppingBag, Sun, Award, UserCircle, Building2, LogOut, Package, MessageSquare, ClipboardCheck, Star, Home } from "lucide-react";
import { logout } from "../login/actions";
import RazorIcon from "./RazorIcon";

export function Navigation({ userRoles = [] }: { userRoles?: string[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const isAdmin = userRoles.includes('Administrador');
  const isBarbero = userRoles.includes('Barbero');

  const toggleSidebar = () => setIsOpen(!isOpen);

  // Ocultar la navegación completa si estamos en la página de login
  if (pathname === "/login") {
    return null;
  }

  return (
    <>
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-brand-plomo border-b border-brand-plomo-light shrink-0">
        <div className="flex items-center gap-2">
          <Scissors className="w-5 h-5 text-red-500" />
          <span className="text-lg font-black tracking-tight flex items-center gap-0.5">
            <span className="text-red-500 mr-1">EL</span>
            <span style={{ color: 'var(--logo-text)' }}>C</span>
            <RazorIcon className="w-[13px] h-[13px] text-red-500 inline-block mx-[0.5px]" />
            <span style={{ color: 'var(--logo-text)' }}>RTEL</span>
          </span>
        </div>
        <button 
          onClick={toggleSidebar} 
          className="text-brand-white/80 p-1.5 hover:bg-brand-plomo-light rounded-md transition-colors"
          aria-label="Abrir menú"
        >
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-brand-black/80 z-40 transition-opacity"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar (Desktop static & Mobile Drawer) */}
      <aside 
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-brand-plomo border-r border-brand-plomo-light flex flex-col h-full shrink-0 transform transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        <div className="p-6 flex items-center justify-between border-b border-brand-plomo-light">
          <div className="flex items-center gap-2">
            <Scissors className="w-5 h-5 text-red-500" />
            <span className="text-xl font-black tracking-wider flex items-center gap-0.5">
              <span className="text-red-500 mr-1.5">EL</span>
              <span style={{ color: 'var(--logo-text)' }}>C</span>
              <RazorIcon className="w-4 h-4 text-red-500 inline-block mx-[0.5px]" />
              <span style={{ color: 'var(--logo-text)' }}>RTEL</span>
            </span>
          </div>
          <button 
            onClick={toggleSidebar} 
            className="md:hidden p-1.5 text-brand-white/60 hover:text-white hover:bg-brand-plomo-light rounded-md transition-colors"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <nav className="flex-1 p-4 flex flex-col gap-5 overflow-y-auto">
          {/* VISTA DE ADMINISTRADOR */}
          {isAdmin && (
            <>
              {/* Grupo 1 */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-brand-white/30 tracking-widest uppercase mb-1 px-3">Principal</span>
                <Link href="/" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname === '/' ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md shadow-red-950/10' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <Grid className={`w-4 h-4 ${pathname === '/' ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Dashboard</span>
                </Link>
                <Link href="/reservas" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/reservas') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md shadow-red-950/10' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <Calendar className={`w-4 h-4 ${pathname.startsWith('/reservas') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Reservas</span>
                </Link>
                <Link href="/clientes" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/clientes') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md shadow-red-950/10' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <Users className={`w-4 h-4 ${pathname.startsWith('/clientes') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Clientes</span>
                </Link>
                <Link href="/reportes" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/reportes') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md shadow-red-950/10' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <BarChart2 className={`w-4 h-4 ${pathname.startsWith('/reportes') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Reportes</span>
                </Link>
              </div>

              {/* Grupo 2 */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-brand-white/30 tracking-widest uppercase mb-1 px-3">Equipo</span>
                <Link href="/barberos" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/barberos') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md shadow-red-950/10' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <Award className={`w-4 h-4 ${pathname.startsWith('/barberos') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Barberos</span>
                </Link>
                <Link href="/empleados" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/empleados') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md shadow-red-950/10' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <UserCircle className={`w-4 h-4 ${pathname.startsWith('/empleados') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Empleados</span>
                </Link>
              </div>

              {/* Grupo 3 */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-brand-white/30 tracking-widest uppercase mb-1 px-3">Administración</span>
                <Link href="/sucursales" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/sucursales') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md shadow-red-950/10' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <Building2 className={`w-4 h-4 ${pathname.startsWith('/sucursales') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Sucursales</span>
                </Link>
                <Link href="/servicios" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/servicios') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md shadow-red-950/10' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <Scissors className={`w-4 h-4 ${pathname.startsWith('/servicios') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Servicios</span>
                </Link>
                <Link href="/productos" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/productos') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md shadow-red-950/10' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <Package className={`w-4 h-4 ${pathname.startsWith('/productos') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Productos</span>
                </Link>
                <Link href="/ventas" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/ventas') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md shadow-red-950/10' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <ShoppingBag className={`w-4 h-4 ${pathname.startsWith('/ventas') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Ventas</span>
                </Link>
                <Link href="/mensajes" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/mensajes') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md shadow-red-950/10' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <MessageSquare className={`w-4 h-4 ${pathname.startsWith('/mensajes') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Mensajes</span>
                </Link>
              </div>
            </>
          )}

          {/* VISTA DE BARBERO (Y NO ADMIN) */}
          {isBarbero && !isAdmin && (
            <>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-brand-white/30 tracking-widest uppercase mb-1 px-3">Mi Día</span>
                <Link href="/mi-dia" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/mi-dia') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <Sun className={`w-4 h-4 ${pathname.startsWith('/mi-dia') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Mi Día</span>
                </Link>
                <Link href="/reservas" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/reservas') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <Calendar className={`w-4 h-4 ${pathname.startsWith('/reservas') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Reservas</span>
                </Link>
                <Link href="/mis-reportes" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/mis-reportes') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <BarChart2 className={`w-4 h-4 ${pathname.startsWith('/mis-reportes') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Mis Reportes</span>
                </Link>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-brand-white/30 tracking-widest uppercase mb-1 px-3">Control</span>
                <Link href="/asistencia" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/asistencia') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <ClipboardCheck className={`w-4 h-4 ${pathname.startsWith('/asistencia') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Asistencia</span>
                </Link>
                <Link href="/mensajes" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/mensajes') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                  <MessageSquare className={`w-4 h-4 ${pathname.startsWith('/mensajes') ? 'text-red-500' : 'text-brand-white/40'}`} />
                  <span>Mensajes</span>
                </Link>
              </div>
            </>
          )}

          {/* USUARIO COMÚN O INVITADO */}
          {!isAdmin && !isBarbero && (
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-brand-white/30 tracking-widest uppercase mb-1 px-3">Mi Portal</span>
              <Link href="/bienvenida" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname === '/bienvenida' ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                <Home className={`w-4 h-4 ${pathname === '/bienvenida' ? 'text-red-500' : 'text-brand-white/40'}`} />
                <span>Inicio</span>
              </Link>
              <Link href="/reservas" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/reservas') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                <Calendar className={`w-4 h-4 ${pathname.startsWith('/reservas') ? 'text-red-500' : 'text-brand-white/40'}`} />
                <span>Mis Reservas</span>
              </Link>
              <Link href="/compras" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/compras') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                <ShoppingBag className={`w-4 h-4 ${pathname.startsWith('/compras') ? 'text-red-500' : 'text-brand-white/40'}`} />
                <span>Tienda / Compras</span>
              </Link>
              <Link href="/resenas" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${pathname.startsWith('/resenas') ? 'bg-red-500/10 text-white border-l-4 border-red-500 font-bold shadow-md' : 'text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4'}`}>
                <Star className={`w-4 h-4 ${pathname.startsWith('/resenas') ? 'text-red-500' : 'text-brand-white/40'}`} />
                <span>Calificar Barbero</span>
              </Link>
            </div>
          )}
        </nav>
        
        <div className="p-4 border-t border-brand-plomo-light flex flex-col gap-1">
          <Link href="/configuracion" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-brand-white/50 hover:text-white hover:bg-brand-black/25 hover:pl-4 transition-all duration-200">
            <Settings className="w-4 h-4" />
            <span>Configuración</span>
          </Link>
          <form action={logout}>
            <button 
              type="submit" 
              className="w-full flex items-center gap-3 px-3 py-2.5 text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200 text-left font-bold text-[13px]"
            >
              <LogOut className="w-4 h-4" />
              <span>Cerrar Sesión</span>
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
