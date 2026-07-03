'use client'

import { useState } from 'react'
import ActualizarEstadoModal from './ActualizarEstadoModal'

// Colores pasteles brillantes para las tarjetas
const CARD_COLORS = [
  'bg-[#7CD4FD] text-[#0A4A66]', // Azul claro
  'bg-[#FDBA74] text-[#7C2D12]', // Naranja/Dorado
  'bg-[#F9A8D4] text-[#831843]', // Rosa
  'bg-[#6EE7B7] text-[#064E3B]', // Verde menta
  'bg-[#C4B5FD] text-[#4C1D95]', // Morado claro
];

export default function ReservasCalendar({ barberos, reservas, timeSlots }: { barberos: any[], reservas: any[], timeSlots: string[] }) {
  const [selectedReserva, setSelectedReserva] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  function handleCardClick(reserva: any) {
    setSelectedReserva(reserva);
    setIsModalOpen(true);
  }

  function getEstadoStyle(estado: string) {
    if (estado === 'cancelada') return 'opacity-40 line-through brightness-75';
    if (estado === 'completada') return 'brightness-90 saturate-50 border-green-500/40';
    return '';
  }

  return (
    <>
      <div className="flex-1 overflow-auto mt-4 bg-brand-black border border-brand-plomo-light rounded-xl flex">
        
        {/* Columna de Horas Fija */}
        <div className="w-20 shrink-0 border-r border-brand-plomo-light bg-brand-black z-10 sticky left-0">
          <div className="h-20 border-b border-brand-plomo-light bg-brand-plomo flex items-center justify-center sticky top-0 z-20">
            <span className="text-xs font-semibold text-brand-white/50 uppercase">Hora</span>
          </div>
          <div className="relative" style={{ height: `${timeSlots.length * 60}px` }}>
            {timeSlots.map((time, index) => {
              const isHour = time.endsWith(':00');
              return (
                <div 
                  key={time} 
                  className={`absolute w-full flex justify-end pr-2 -mt-3`}
                  style={{ top: `${index * 60}px` }}
                >
                  <span className={`text-xs ${isHour ? 'font-bold text-brand-white/80' : 'text-brand-white/40'}`}>
                    {time}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Columnas de Barberos (Scroll Horizontal) */}
        <div className="flex flex-1 overflow-x-auto min-w-max relative font-sans">
          {(!barberos || barberos.length === 0) ? (
            <div className="p-8 text-brand-white/50 w-full flex justify-center">No hay barberos asignados</div>
          ) : (
            barberos.map((barbero: any) => (
              <div key={barbero.id_usuario} className="flex-1 min-w-[200px] border-r border-brand-plomo-light/30 flex flex-col">
                
                {/* Header del Barbero Fijo Arriba */}
                <div className="h-20 bg-brand-plomo border-b border-brand-plomo-light flex flex-col items-center justify-center p-2 sticky top-0 z-10">
                  <div className="w-10 h-10 rounded-full bg-brand-black border-2 border-brand-plomo-light flex items-center justify-center font-bold text-white mb-1 shadow-inner relative">
                    {barbero.nombre[0]}{barbero.apellido[0]}
                    <span className="absolute bottom-0 right-[-2px] w-2.5 h-2.5 bg-green-500 rounded-full border border-brand-plomo"></span>
                  </div>
                  <span className="text-sm font-semibold text-white whitespace-nowrap">{barbero.nombre}</span>
                </div>

                {/* Grid del Barbero */}
                <div className="relative flex-1" style={{ height: `${timeSlots.length * 60}px` }}>
                  
                  {/* Líneas horizontales de fondo */}
                  {timeSlots.map((_, i) => (
                    <div 
                      key={i} 
                      className={`absolute w-full border-b ${i % 2 === 0 ? 'border-brand-plomo-light/30' : 'border-brand-plomo-light/10 border-dashed'}`}
                      style={{ top: `${i * 60}px`, height: '60px' }}
                    />
                  ))}

                  {/* Renderizar Reservas */}
                  {reservas?.filter(r => r.id_barbero === barbero.id_usuario).map((reserva, i) => {
                    const d = new Date(reserva.fecha);
                    const hours = d.getHours();
                    const minutes = d.getMinutes();
                    
                    // Solo dibujar si está dentro del horario (9 AM - 9 PM)
                    if (hours < 9 || hours > 21) return null;

                    // Calcular la posición Y basada en la hora (cada 30 min = 60px)
                    const hourIndex = hours - 9;
                    const topPixels = (hourIndex * 2 * 60) + ((minutes / 30) * 60);
                    
                    // Duración en minutos
                    const duracionMin = reserva.servicio?.duracion_min || 30;
                    const heightPixels = (duracionMin / 30) * 60;

                    const cli = reserva.cliente;
                    const clienteNombre = cli?.usuario ? `${cli.usuario.nombre} ${cli.usuario.apellido}` : (cli?.nombre_invitado || 'Cliente');
                    const servicioNombre = reserva.servicio?.nombre_servicio || 'Servicio';
                    
                    const colorClass = CARD_COLORS[i % CARD_COLORS.length];
                    const estadoClass = getEstadoStyle(reserva.estado);

                    // Obtener productos
                    const ventas = reserva.venta || [];
                    const productosComprados: string[] = [];
                    ventas.forEach((v: any) => {
                      const detalles = v.detalle_venta || [];
                      detalles.forEach((d: any) => {
                        if (d.producto?.nombre_producto) {
                          productosComprados.push(d.producto.nombre_producto);
                        }
                      });
                    });

                    return (
                      <div 
                        key={reserva.id_reserva}
                        onClick={() => handleCardClick(reserva)}
                        className={`absolute left-1 right-1 rounded-md p-2 shadow-md cursor-pointer hover:brightness-110 hover:scale-[1.01] transition-all border border-black/10 overflow-hidden flex flex-col justify-between ${colorClass} ${estadoClass}`}
                        style={{ 
                          top: `${topPixels}px`, 
                          height: `${heightPixels - 2}px`, 
                          zIndex: 5 
                        }}
                      >
                        <div>
                          <div className="text-[10px] font-bold opacity-80 mb-0.5 flex justify-between items-center">
                            <span>
                              {d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {reserva.estado !== 'pendiente' && (
                              <span className="text-[8px] uppercase tracking-wide px-1 rounded bg-black/15 font-extrabold border border-black/5">
                                {reserva.estado}
                              </span>
                            )}
                          </div>
                          <h4 className="font-extrabold text-xs leading-snug truncate">{clienteNombre}</h4>
                          <p className="text-[10px] mt-0.5 truncate font-semibold opacity-95">{servicioNombre}</p>
                        </div>
                        
                        {/* Productos */}
                        <div className="mt-1.5 flex flex-wrap gap-0.5 overflow-hidden max-h-5">
                          {productosComprados.length > 0 ? (
                            productosComprados.map((p, pIdx) => (
                              <span key={pIdx} className="px-1.5 py-0.5 rounded bg-black/20 text-[8px] font-extrabold uppercase text-white/90 truncate border border-white/5">
                                📦 {p}
                              </span>
                            ))
                          ) : (
                            <span className="text-[8px] opacity-40 italic">Sin productos</span>
                          )}
                        </div>
                      </div>
                    );
                  })}

                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <ActualizarEstadoModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        reserva={selectedReserva} 
      />
    </>
  )
}
