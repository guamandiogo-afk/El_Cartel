"use client";

import { Scissors } from "lucide-react";
import { useState } from "react";
import RazorIcon from "../components/RazorIcon";
import { login, signup } from "./actions";

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Manejar el submit del formulario conectando con los Server Actions
  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setErrorMsg("");
    
    let result;
    if (isLogin) {
      result = await login(formData);
    } else {
      result = await signup(formData);
    }

    if (result?.error) {
      setErrorMsg(result.error);
    }
    setIsLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-brand-black via-[#0b0c10] to-red-950/20 p-4 relative z-50">
      <div className="w-full max-w-md bg-brand-plomo/90 backdrop-blur-md border border-brand-plomo-light/65 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-8 flex flex-col items-center">
        
        {/* Logo and Header */}
        <div className="flex flex-col items-center gap-2 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-red-600/10 border border-red-500/30 rounded-2xl flex items-center justify-center shadow-lg shadow-red-950/20 rotate-3 hover:rotate-0 transition-transform">
              <Scissors className="w-6 h-6 text-red-500" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tighter flex items-center gap-0.5">
              <span className="text-red-500 drop-shadow-[0_2px_10px_rgba(239,68,68,0.45)] font-black mr-1.5">EL</span>
              <span style={{ color: 'var(--logo-text)' }} className="drop-shadow-[0_2px_8px_rgba(255,255,255,0.15)] font-black">C</span>
              <RazorIcon className="w-5 h-5 text-red-500 inline-block mx-[0.5px] drop-shadow-[0_2px_10px_rgba(239,68,68,0.45)]" />
              <span style={{ color: 'var(--logo-text)' }} className="drop-shadow-[0_2px_8px_rgba(255,255,255,0.15)] font-black">RTEL</span>
            </h1>
          </div>
          <p className="text-brand-white/50 text-xs tracking-wide uppercase font-semibold">
            {isLogin ? "Acceso al Sistema" : "Registro de Cuenta"}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex w-full bg-brand-black/60 rounded-xl p-1 mb-6 border border-brand-plomo-light/45">
          <button 
            type="button"
            onClick={() => { setIsLogin(true); setErrorMsg(""); }}
            className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${isLogin ? 'bg-brand-plomo text-white border border-brand-plomo-light/30 shadow-lg' : 'text-brand-white/40 hover:text-brand-white/80'}`}
          >
            Iniciar Sesión
          </button>
          <button 
            type="button"
            onClick={() => { setIsLogin(false); setErrorMsg(""); }}
            className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${!isLogin ? 'bg-brand-plomo text-white border border-brand-plomo-light/30 shadow-lg' : 'text-brand-white/40 hover:text-brand-white/80'}`}
          >
            Registrarse
          </button>
        </div>

        {/* Error Message */}
        {errorMsg && (
          <div className="w-full p-3.5 mb-4 text-xs text-red-200 bg-red-950/40 border border-red-500/35 rounded-xl">
            {errorMsg}
          </div>
        )}

        {/* Form */}
        <form action={handleSubmit} className="w-full flex flex-col gap-4">
          
          {!isLogin && (
            <div className="flex gap-4">
              <div className="flex flex-col gap-1.5 flex-1">
                <label htmlFor="nombre" className="text-xs font-bold text-brand-white/70">Nombre</label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  placeholder="Carlos"
                  required={!isLogin}
                  className="w-full px-4 py-3 bg-brand-black/50 border border-brand-plomo-light/50 rounded-xl text-white text-sm placeholder-brand-white/20 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500/40 transition-all"
                />
              </div>
              <div className="flex flex-col gap-1.5 flex-1">
                <label htmlFor="apellido" className="text-xs font-bold text-brand-white/70">Apellido</label>
                <input
                  type="text"
                  id="apellido"
                  name="apellido"
                  placeholder="García"
                  required={!isLogin}
                  className="w-full px-4 py-3 bg-brand-black/50 border border-brand-plomo-light/50 rounded-xl text-white text-sm placeholder-brand-white/20 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500/40 transition-all"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-xs font-bold text-brand-white/70">
              Correo Electrónico
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="tu@correo.com"
              required
              className="w-full px-4 py-3 bg-brand-black/50 border border-brand-plomo-light/50 rounded-xl text-white text-sm placeholder-brand-white/20 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500/40 transition-all"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label htmlFor="password" className="text-xs font-bold text-brand-white/70">
                Contraseña
              </label>
              {isLogin && (
                <a href="#" className="text-[10px] text-brand-white/40 hover:text-white transition-colors">
                  ¿Olvidaste tu contraseña?
                </a>
              )}
            </div>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="••••••••"
              required
              className="w-full px-4 py-3 bg-brand-black/50 border border-brand-plomo-light/50 rounded-xl text-white text-sm placeholder-brand-white/20 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500/40 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-4 bg-white text-brand-black font-extrabold py-3.5 px-4 rounded-xl hover:bg-red-500 hover:text-white transition-all duration-300 shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-sm uppercase tracking-wider"
          >
            {isLoading ? "Cargando..." : (isLogin ? "Entrar al Sistema" : "Crear Cuenta")}
          </button>
        </form>
        
      </div>
    </div>
  );
}
