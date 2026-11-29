import React from 'react';
import { Button as BaseButton } from '@base-ui/react/button';

type VarianteBoton = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: VarianteBoton;
  size?: 'sm' | 'md' | 'lg';
}

const ESTILOS_VARIANTE: Record<VarianteBoton, string> = {
  primary:
    'bg-[#6D3C52] text-[#F8F7FF] hover:bg-[#4B2138] active:bg-[#2D222F] shadow-sm',
  secondary:
    'bg-[#9C7A97] text-[#F8F7FF] hover:bg-[#765D67] active:bg-[#4B2138] shadow-sm',
  outline:
    'border border-[#D5C5C8] dark:border-[#765D67] bg-[var(--app-surface)] text-[var(--app-text)] hover:bg-[#F3EEF6] dark:hover:bg-[#4B2138]',
  danger:
    'bg-[#FFDBDA] text-[#570210] border border-[#DB7F8E] hover:bg-[#f8c4c2]',
  ghost:
    'bg-transparent text-[var(--app-text-secondary)] hover:bg-[#F3EEF6] dark:hover:bg-[#3B283C]',
};

const ESTILOS_TAMANO: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'min-h-[36px] px-3 text-sm rounded-[12px]',
  md: 'min-h-[44px] px-5 text-base rounded-[12px]', // tap-target-min: 44px
  lg: 'min-h-[52px] px-6 text-lg rounded-[12px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${ESTILOS_VARIANTE[variant]} ${ESTILOS_TAMANO[size]} ${className}`}
      {...props}
    >
      {children}
    </BaseButton>
  );
}