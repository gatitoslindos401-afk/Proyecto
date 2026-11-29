import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  subtitulo?: string;
  children: React.ReactNode;
}

export function Modal({ abierto, onCerrar, titulo, subtitulo, children }: ModalProps) {
  useEffect(() => {
    if (!abierto) return;
    const manejarEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', manejarEsc);
    return () => window.removeEventListener('keydown', manejarEsc);
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B0C1A]/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-titulo"
    >
      <div className="w-full max-w-lg rounded-[24px] border border-[var(--app-border)] bg-[var(--app-surface)] p-6 shadow-[0_20px_50px_rgba(27,12,26,0.35)]">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h3 id="modal-titulo" className="text-xl font-bold text-[var(--app-text)]">
              {titulo}
            </h3>
            {subtitulo && (
              <p className="mt-1 text-sm text-[var(--app-text-muted)]">{subtitulo}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar ventana"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--app-border)] text-[var(--app-text-secondary)] hover:bg-[#F3EEF6] dark:hover:bg-[#4B2138]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}