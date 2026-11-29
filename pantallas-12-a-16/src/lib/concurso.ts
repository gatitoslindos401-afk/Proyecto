import type { ConcursoState } from '@/types'

export interface Check { id: string; titulo: string; ok: boolean; detalle: string }
export const PESTANAS = [
  { id: 'participantes', titulo: 'Participantes' }, { id: 'jueces', titulo: 'Jueces' }, { id: 'palabras', titulo: 'Palabras' },
  { id: 'rubrica', titulo: 'Rúbrica' }, { id: 'reglas', titulo: 'Reglas' },
]
// Estado derivado: qué secciones están listas para publicar
export function checks(s: ConcursoState): Check[] {
  const r = s.reglas
  return [
    { id: 'participantes', titulo: 'Participantes', ok: s.participantes.length >= 8, detalle: `${s.participantes.length} registrados · mínimo 8` },
    { id: 'jueces', titulo: 'Jueces', ok: s.jueces.length >= 3, detalle: `${s.jueces.length} registrados · mínimo 3` },
    { id: 'palabras', titulo: 'Palabras de concurso', ok: s.palabras.length >= 30, detalle: `${s.palabras.length} elegidas · mínimo 30` },
    { id: 'rubrica', titulo: 'Rúbrica', ok: s.rubrica.length > 0 && s.rubrica.every((c) => c.nombre.trim() !== ''), detalle: `${s.rubrica.length} criterios, escala 0 a 3` },
    { id: 'reglas', titulo: 'Reglas', ok: r.rondas > 0 && r.segundos > 0 && r.n1 < r.n2, detalle: `${r.rondas} rondas · ${r.segundos} s por turno` },
  ]
}
