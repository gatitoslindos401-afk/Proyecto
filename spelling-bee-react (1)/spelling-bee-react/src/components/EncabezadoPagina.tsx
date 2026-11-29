import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { useAuth } from '@/context/AuthContext'

export function EncabezadoPagina({ titulo, children }: { titulo: string; children?: ReactNode }) {
  const { pathname } = useLocation()
  const { sesion } = useAuth()

  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold">{titulo}</h1>
        <p className="text-sm text-muted-foreground">
          Acceso {sesion?.rol} · Ruta {pathname}
        </p>
      </div>
      {children}
    </div>
  )
}
