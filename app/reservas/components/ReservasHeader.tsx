'use client';

import { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Filter, Settings } from 'lucide-react';
import NuevaReservaModal from './NuevaReservaModal';

type HeaderProps = {
  dateFormatted: string;
  barberos: any[];
  servicios: any[];
  clientes: any[];
}

export default function ReservasHeader({ dateFormatted, barberos, servicios, clientes }: HeaderProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <header className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-brand-plomo-light shrink-0">
        <div className="flex items-center gap-2">
          <button className="p-2 bg-brand-plomo border border-brand-plomo-light rounded-lg hover:bg-brand-plomo-light transition-colors text-white">
            Hoy
          </button>
          <div className="flex items-center bg-brand-plomo border border-brand-plomo-light rounded-lg overflow-hidden">
            <button className="p-2 hover:bg-brand-plomo-light transition-colors text-white">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="px-4 font-semibold text-white capitalize min-w-[150px] text-center">
              {dateFormatted}
            </span>
            <button className="p-2 hover:bg-brand-plomo-light transition-colors text-white">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="p-2.5 bg-brand-plomo border border-brand-plomo-light rounded-lg hover:bg-brand-plomo-light transition-colors text-white" aria-label="Filtros">
            <Filter className="w-5 h-5" />
          </button>
          <button className="p-2.5 bg-brand-plomo border border-brand-plomo-light rounded-lg hover:bg-brand-plomo-light transition-colors text-white" aria-label="Ajustes">
            <Settings className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-white text-brand-black px-4 py-2.5 rounded-lg font-bold hover:bg-white/90 transition-colors shadow-lg ml-2"
          >
            <Plus className="w-5 h-5" />
            Añadir
          </button>
        </div>
      </header>

      <NuevaReservaModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        barberos={barberos}
        servicios={servicios}
        clientes={clientes}
      />
    </>
  );
}
