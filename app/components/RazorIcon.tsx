import React from 'react'

export default function RazorIcon({ className = 'w-5 h-5', style = {} }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
    >
      {/* Anillos para los dedos en la parte superior (base de la A) */}
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      
      {/* Hojas de la tijera apuntando hacia abajo cruzándose para formar el cuerpo */}
      <line x1="6" y1="6" x2="18" y2="20" />
      <line x1="18" y1="6" x2="6" y2="20" />
      
      {/* Tornillo de articulación central */}
      <circle cx="12" cy="13" r="1" fill="currentColor" />
      
      {/* Travesaño de la A entre los dos mangos superiores */}
      <line x1="9" y1="10" x2="15" y2="10" strokeWidth="2" />
    </svg>
  )
}
