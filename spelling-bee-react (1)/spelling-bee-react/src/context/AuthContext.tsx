import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { EVENTO_SESION, obtenerSesion } from '@/lib/storage'
import type { Sesion } from '@/types'

interface AuthValor {
  sesion: Sesion | null
}

const AuthContext = createContext<AuthValor | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => obtenerSesion())

  // Las actions del router cambian la sesión en localStorage y avisan con un evento
  useEffect(() => {
    const alCambiar = () => setSesion(obtenerSesion())
    window.addEventListener(EVENTO_SESION, alCambiar)
    return () => window.removeEventListener(EVENTO_SESION, alCambiar)
  }, [])

  return <AuthContext.Provider value={{ sesion }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return contexto
}
