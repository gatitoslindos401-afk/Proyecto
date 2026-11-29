import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  destacada?: boolean;
}

export function Card({ children, className = '', destacada = false }: CardProps) {
  return (
    <section
      className={`rounded-[16px] border p-6 transition-colors ${
        destacada
          ? 'border-[#9381FF] bg-[#F3EEF6] dark:bg-[#3B283C] shadow-[0_8px_24px_rgba(147,129,255,0.16)]'
          : 'border-[var(--app-border)] bg-[var(--app-surface)] shadow-[0_4px_16px_rgba(147,129,255,0.08)]'
      } ${className}`}
    >
      {children}
    </section>
  );
}