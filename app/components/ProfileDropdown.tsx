"use client";

import { useState, useRef, useEffect } from "react";
import { User, LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { logout } from "../login/actions";

export default function ProfileDropdown({ usuario }: { usuario: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const iniciales = `${usuario?.nombre?.[0] || ""}${usuario?.apellido?.[0] || ""}`.toUpperCase();

  // Cerrar al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 p-1 pr-3 rounded-full hover:bg-brand-plomo-light/30 transition-colors border border-transparent hover:border-brand-plomo-light"
      >
        <div className="w-10 h-10 rounded-full bg-brand-plomo-light flex items-center justify-center text-white font-bold text-sm shadow-inner overflow-hidden">
          {usuario?.foto_perfil ? (
            <img src={usuario.foto_perfil} alt="Perfil" className="w-full h-full object-cover" />
          ) : (
            iniciales || <User className="w-5 h-5" />
          )}
        </div>
        <div className="hidden md:flex flex-col items-start">
          <span className="text-sm font-semibold text-white leading-none">{usuario?.nombre}</span>
          <span className="text-xs text-brand-white/60 mt-1 leading-none">{usuario?.usuario_rol?.[0]?.rol?.nombre_rol || 'Usuario'}</span>
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-brand-plomo border border-brand-plomo-light rounded-xl shadow-xl overflow-hidden z-50">
          <div className="p-4 border-b border-brand-plomo-light/50">
            <p className="text-sm font-semibold text-white">{usuario?.nombre} {usuario?.apellido}</p>
            <p className="text-xs text-brand-white/60 mt-1 truncate">{usuario?.email}</p>
          </div>
          <div className="p-2">
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-brand-white/80 hover:text-white hover:bg-brand-plomo-light/50 rounded-lg transition-colors text-left">
              <User className="w-4 h-4" /> Mi Perfil
            </button>
            <Link href="/configuracion" className="w-full flex items-center gap-3 px-3 py-2 text-sm text-brand-white/80 hover:text-white hover:bg-brand-plomo-light/50 rounded-lg transition-colors text-left">
              <Settings className="w-4 h-4" /> Configuración
            </Link>
          </div>
          <div className="p-2 border-t border-brand-plomo-light/50">
            <form action={logout}>
              <button 
                type="submit" 
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors text-left font-medium"
              >
                <LogOut className="w-4 h-4" /> Cerrar Sesión
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
