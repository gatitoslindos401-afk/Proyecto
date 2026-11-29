import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react'
import type { Palabra } from '@/types'

type Action =
  | { type: 'init'; palabras: Palabra[] }
  | { type: 'toggle'; id: number }
  | { type: 'save'; palabra: Palabra }
  | { type: 'audio'; id: number }

function reducer(state: Palabra[], a: Action): Palabra[] {
  switch (a.type) {
    case 'init': return a.palabras
    case 'toggle': return state.map((p) => (p.id === a.id ? { ...p, oculta: !p.oculta } : p))
    case 'audio': return state.map((p) => (p.id === a.id ? { ...p, audio: true } : p))
    case 'save': return state.some((p) => p.id === a.palabra.id) ? state.map((p) => (p.id === a.palabra.id ? a.palabra : p)) : [a.palabra, ...state]
  }
}
const Ctx = createContext<{ palabras: Palabra[]; dispatch: Dispatch<Action> } | null>(null)

export function WordsProvider({ children }: { children: ReactNode }) {
  const [palabras, dispatch] = useReducer(reducer, [], () => JSON.parse(localStorage.getItem('palabras') ?? '[]') as Palabra[])
  // Si no hay nada guardado, se piden los datos de ejemplo con fetch
  useEffect(() => {
    if (palabras.length === 0) fetch('/data/palabras.json').then((r) => r.json()).then((p: Palabra[]) => dispatch({ type: 'init', palabras: p }))
  }, [palabras.length])
  useEffect(() => { if (palabras.length) localStorage.setItem('palabras', JSON.stringify(palabras)) }, [palabras])
  return <Ctx.Provider value={{ palabras, dispatch }}>{children}</Ctx.Provider>
}
export function useWords() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useWords debe usarse dentro de WordsProvider')
  return c
}
