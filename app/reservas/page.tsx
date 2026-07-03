import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import ReservasHeader from './components/ReservasHeader';

// Generar intervalos de tiempo de 9:00 AM a 9:00 PM cada 30 minutos
const timeSlots = [];
for (let hour = 9; hour <= 21; hour++) {
  timeSlots.push(`${hour.toString().padStart(2, '0')}:00`);
  if (hour < 21) {
    timeSlots.push(`${hour.toString().padStart(2, '0')}:30`);
  }
}

// Colores pasteles brillantes para las tarjetas
const CARD_COLORS = [
  'bg-[#7CD4FD] text-[#0A4A66]', // Azul claro
  'bg-[#FDBA74] text-[#7C2D12]', // Naranja/Dorado
  'bg-[#F9A8D4] text-[#831843]', // Rosa
  'bg-[#6EE7B7] text-[#064E3B]', // Verde menta
  'bg-[#C4B5FD] text-[#4C1D95]', // Morado claro
];

import ReservasCalendar from './components/ReservasCalendar';

export default async function ReservasPage({ searchParams }: { searchParams: { date?: string } }) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Determinar la fecha (hoy por defecto)
  let selectedDate = new Date();
  if (searchParams?.date) {
    selectedDate = new Date(searchParams.date);
  }
  
  const todayStart = new Date(selectedDate);
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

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

  // 1. Obtener Barberos a mostrar
  let barberos = []
  if (isBarbero && !isAdmin) {
    // Si es solo barbero, solo se ve a sí mismo
    barberos = [{
      id_usuario: currentUser.id_usuario,
      nombre: currentUser.nombre,
      apellido: currentUser.apellido
    }]
  } else {
    // Si es admin, ve a todos los barberos
    const { data: allBarberos } = await supabase
      .from('usuario')
      .select(`
        id_usuario, 
        nombre, 
        apellido, 
        usuario_rol!inner ( rol!inner ( nombre_rol ) )
      `)
      .eq('usuario_rol.rol.nombre_rol', 'Barbero')
    barberos = allBarberos || []
  }

  // 2. Obtener Reservas del día con productos comprados
  const { data: reservas } = await supabase
    .from('reserva')
    .select(`
      id_reserva, fecha, estado, id_barbero,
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
    .gte('fecha', todayStart.toISOString())
    .lt('fecha', todayEnd.toISOString());

  // 3. Obtener Servicios (para el Modal)
  const { data: servicios } = await supabase.from('servicio').select('*').order('nombre_servicio');

  // 4. Obtener Clientes (para el Modal)
  const { data: clientes } = await supabase
    .from('cliente')
    .select(`
      id_cliente, es_invitado, nombre_invitado, telefono_invitado,
      usuario ( nombre, apellido )
    `);

  // Formato de fecha para el Header
  const dateFormatted = selectedDate.toLocaleDateString('es-ES', { 
    weekday: 'long', day: 'numeric', month: 'short' 
  });

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] overflow-hidden">
      {/* Header del Calendario + Modal */}
      <ReservasHeader 
        dateFormatted={dateFormatted} 
        barberos={barberos || []} 
        servicios={servicios || []} 
        clientes={clientes || []} 
      />

      {/* Main Calendar View (Componente de Cliente Interactivo) */}
      <ReservasCalendar 
        barberos={barberos || []} 
        reservas={reservas || []} 
        timeSlots={timeSlots} 
      />
    </div>
  );
}
