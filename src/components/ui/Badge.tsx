import React from 'react';

type TipoEstadoBadge = 'exito' | 'error' | 'advertencia' | 'info' | 'neutro';

interface BadgeProps {
  tipo?: TipoEstadoBadge;
  children: React.ReactNode;
  className?: string;
}

// Colores exactos de Planeación 2 — Sección 1C
const CLASES_BADGE: Record<TipoEstadoBadge, string> = {
  exito: 'bg-[#8BE8CB] text-[#193A31] border-[#3EB9A8]',
  error: 'bg-[#FFDBDA] text-[#570210] border-[#DB7F8E]',
  advertencia: 'bg-[#FFD8BE] text-[#49273F] border-[#FADCD5]',
  info: 'bg-[#E1FDFE] text-[#211828] border-[#8097B7]',
  neutro: 'bg-[#D5C5C8] text-[#303633] border-[#9DA3A4]',
};

export function Badge({ tipo = 'neutro', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${CLASES_BADGE[tipo]} ${className}`}
    >
      {children}
    </span>
  );
}