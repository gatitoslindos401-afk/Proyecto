import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react'
import { CARRERAS, type ConcursoState, type Criterio, type Juez, type Participante, type Reglas } from '@/types'

type Action =
  | { type: 'addParticipante'; p: Participante } | { type: 'delParticipante'; id: number }
  | { type: 'addJuez'; j: Juez } | { type: 'delJuez'; id: number }
  | { type: 'togglePalabra'; id: number }
  | { type: 'addCriterio' } | { type: 'setCriterio'; i: number; c: Partial<Criterio> } | { type: 'delCriterio'; i: number }
  | { type: 'setReglas'; r: Partial<Reglas> }
  | { type: 'publicar' }
  | { type: 'reset'; state: ConcursoState }

const NOMBRES = ['Ana Cruz', 'Luis Ortiz', 'María López', 'Carlos Vásquez', 'Sofía García', 'Diego Ramírez', 'Valeria Santiago', 'Jorge Martínez', 'Camila Hernández', 'Mateo Cruz', 'Daniela Ortiz', 'Iván López']
const RUBRICA: Criterio[] = [
  { nombre: 'Ortografía', descripcion: 'Escribe la palabra sin errores' }, { nombre: 'Pronunciación', descripcion: 'Pronuncia con claridad' },
  { nombre: 'Uso en oración', descripcion: 'Usa la palabra con sentido' }, { nombre: 'Seguridad', descripcion: 'Responde con aplomo' },
]
const rango = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
// Ejemplo inicial: faltan 1 juez y 6 palabras, para probar la validación al publicar
export const ejemploInicial = (): ConcursoState => ({
  participantes: NOMBRES.map((nombre, i) => ({ id: i + 1, nombre, carrera: CARRERAS[i % CARRERAS.length] })),
  jueces: [
    { id: 1, nombre: 'Dra. Elena Barrios', especialidad: 'Lingüística' }, { id: 2, nombre: 'Mtro. Raúl Fuentes', especialidad: 'Literatura' },
  ],
  palabras: [...rango(1, 8), ...rango(16, 23), ...rango(31, 38)],
  rubrica: RUBRICA,
  reglas: { rondas: 3, segundos: 45, n1: 15, n2: 30, muerteSubita: true },
  publicado: false,
})
// Ejemplo completo: todo cumple los mínimos y se puede publicar
export const ejemploCompleto = (): ConcursoState => ({
  ...ejemploInicial(),
  jueces: [
    { id: 1, nombre: 'Dra. Elena Barrios', especialidad: 'Lingüística' }, { id: 2, nombre: 'Mtro. Raúl Fuentes', especialidad: 'Literatura' },
    { id: 3, nombre: 'Lic. Sofía Paredes', especialidad: 'Pedagogía' }, { id: 4, nombre: 'Dr. Andrés Quiroz', especialidad: 'Filología' },
  ],
  palabras: [...rango(1, 12), ...rango(16, 27), ...rango(31, 42)],
})

function reducer(s: ConcursoState, a: Action): ConcursoState {
  switch (a.type) {
    case 'addParticipante': return { ...s, participantes: [...s.participantes, a.p] }
    case 'delParticipante': return { ...s, participantes: s.participantes.filter((p) => p.id !== a.id) }
    case 'addJuez': return { ...s, jueces: [...s.jueces, a.j] }
    case 'delJuez': return { ...s, jueces: s.jueces.filter((j) => j.id !== a.id) }
    case 'togglePalabra': return { ...s, palabras: s.palabras.includes(a.id) ? s.palabras.filter((x) => x !== a.id) : [...s.palabras, a.id] }
    case 'addCriterio': return { ...s, rubrica: [...s.rubrica, { nombre: '', descripcion: '' }] }
    case 'setCriterio': return { ...s, rubrica: s.rubrica.map((c, i) => (i === a.i ? { ...c, ...a.c } : c)) }
    case 'delCriterio': return { ...s, rubrica: s.rubrica.filter((_, i) => i !== a.i) }
    case 'setReglas': return { ...s, reglas: { ...s.reglas, ...a.r } }
    case 'publicar': return { ...s, publicado: true }
    case 'reset': return a.state
  }
}
const Ctx = createContext<{ state: ConcursoState; dispatch: Dispatch<Action> } | null>(null)

export function ConcursoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const g = localStorage.getItem('concurso-v2')
    return g ? (JSON.parse(g) as ConcursoState) : ejemploInicial()
  })
  useEffect(() => localStorage.setItem('concurso-v2', JSON.stringify(state)), [state])
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}
export function useConcurso() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useConcurso debe usarse dentro de ConcursoProvider')
  return c
}
