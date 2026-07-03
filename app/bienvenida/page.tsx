import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Calendar, ShoppingBag, Star, Sparkles, Scissors, Clock } from 'lucide-react'
import Link from 'next/link'

export default async function BienvenidaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: usuario } = await supabase
    .from('usuario')
    .select('nombre, apellido')
    .eq('auth_user_id', user.id)
    .single()

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8 pb-12 pt-4">
      {/* Banner de Bienvenida */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-plomo to-brand-black border border-brand-plomo-light/60 p-8 md:p-12 shadow-2xl flex flex-col gap-4">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -ml-20 -mb-20"></div>
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-xs font-bold text-red-400 self-start">
          <Sparkles className="w-3.5 h-3.5" />
          Club El Cartel
        </div>

        <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-none">
          ¡Hola, <span className="text-red-500">{usuario?.nombre || 'Bienvenido'}</span>!
        </h1>
        <p className="text-sm md:text-base text-brand-white/60 max-w-xl">
          Te damos la bienvenida a tu portal de **El Cartel**. Desde aquí puedes agendar tus turnos con tus barberos favoritos, comprar nuestros productos premium y calificar tu experiencia de forma anónima.
        </p>
      </div>

      {/* Grid de Accesos Rápidos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Agendar Cita */}
        <Link href="/reservas" className="group bg-brand-plomo border border-brand-plomo-light hover:border-red-500/50 rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between gap-6 shadow-md hover:shadow-red-500/5 hover:-translate-y-1">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-red-500/15 rounded-xl text-red-500 group-hover:scale-110 transition-transform">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-red-500 transition-colors">Agendar Cita</h3>
            <p className="text-xs text-brand-white/50">Reserva tu turno en línea con tu barbero de confianza.</p>
          </div>
        </Link>

        {/* Tienda de Productos */}
        <Link href="/compras" className="group bg-brand-plomo border border-brand-plomo-light hover:border-blue-500/50 rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between gap-6 shadow-md hover:shadow-blue-500/5 hover:-translate-y-1">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-blue-500/15 rounded-xl text-blue-500 group-hover:scale-110 transition-transform">
              <ShoppingBag className="w-6 h-6" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-blue-500 transition-colors">Tienda Premium</h3>
            <p className="text-xs text-brand-white/50">Adquiere tus ceras, pomadas y productos para el cuidado de tu barba.</p>
          </div>
        </Link>

        {/* Calificar Servicio */}
        <Link href="/resenas" className="group bg-brand-plomo border border-brand-plomo-light hover:border-yellow-500/50 rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between gap-6 shadow-md hover:shadow-yellow-500/5 hover:-translate-y-1">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-yellow-500/15 rounded-xl text-yellow-500 group-hover:scale-110 transition-transform">
              <Star className="w-6 h-6" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-yellow-500 transition-colors">Calificar Barbero</h3>
            <p className="text-xs text-brand-white/50">Deja una reseña 100% anónima para ayudarnos a mejorar.</p>
          </div>
        </Link>
      </div>

      {/* Información del Local */}
      <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6 shadow-md flex flex-col md:flex-row gap-6 justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-brand-black rounded-xl border border-brand-plomo-light">
            <Scissors className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">¿Listos para tu cambio de look?</h4>
            <p className="text-xs text-brand-white/50">Revisa los horarios disponibles en la pestaña de agendamiento.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-brand-black px-4 py-2.5 rounded-xl border border-brand-plomo-light text-xs font-bold text-brand-white/70">
          <Clock className="w-4 h-4 text-red-500" />
          Lunes a Sábado: 9:00 AM - 9:00 PM
        </div>
      </div>
    </div>
  )
}
