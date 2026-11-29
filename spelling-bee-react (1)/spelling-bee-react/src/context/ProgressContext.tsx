import { createContext, useCallback, useContext, useEffect, useReducer, type ReactNode } from 'react'
import { useAuth } from '@/context/AuthContext'
import { guardarIntentos, obtenerIntentos } from '@/lib/storage'
import type { Intento } from '@/types'

// ---- Reducer: toda la historia del alumno son sus intentos ----
interface Estado {
  intentos: Intento[]
}

type Accion = { tipo: 'agregar'; intento: Intento } | { tipo: 'reiniciar' }

function reducer(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'agregar':
      return { intentos: [...estado.intentos, accion.intento] }
    case 'reiniciar':
      return { intentos: [] }
  }
}

interface ProgressValor {
  intentos: Intento[]
  registrarIntento: (intento: Intento) => void
  reiniciarProgreso: () => void
}

const ProgressContext = createContext<ProgressValor | null>(null)

function ProgressInterno({ userId, children }: { userId: string | null; children: ReactNode }) {
  const [estado, dispatch] = useReducer(reducer, userId, (id): Estado => ({
    intentos: id ? obtenerIntentos(id) : [],
  }))

  useEffect(() => {
    if (userId) guardarIntentos(userId, estado.intentos)
  }, [userId, estado.intentos])

  const registrarIntento = useCallback((intento: Intento) => dispatch({ tipo: 'agregar', intento }), [])
  const reiniciarProgreso = useCallback(() => dispatch({ tipo: 'reiniciar' }), [])

  return (
    <ProgressContext.Provider value={{ intentos: estado.intentos, registrarIntento, reiniciarProgreso }}>
      {children}
    </ProgressContext.Provider>
  )
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { sesion } = useAuth()
  const userId = sesion?.rol === 'alumno' ? sesion.userId : null
  // key: al cambiar de usuario se vuelve a montar y carga los intentos de ese usuario
  return (
    <ProgressInterno key={userId ?? 'sin-alumno'} userId={userId}>
      {children}
    </ProgressInterno>
  )
}

export function useProgress() {
  const contexto = useContext(ProgressContext)
  if (!contexto) throw new Error('useProgress debe usarse dentro de ProgressProvider')
  return contexto
}
