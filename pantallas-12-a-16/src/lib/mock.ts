import type { Intento } from '@/types'

// Intentos de ejemplo, siempre iguales para el mismo alumno
const PALABRAS = ['abeja', 'árbol', 'lápiz', 'camión', 'murciélago', 'cigüeña', 'ferrocarril', 'efímero', 'ubicuo', 'vergüenza']
export function generarIntentos(alumnoId: number): Intento[] {
  let s = alumnoId * 97
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)
  return Array.from({ length: 34 }, (_, i) => {
    const r = rnd()
    return {
      fecha: `2026-11-${String(27 - Math.floor(i / 2)).padStart(2, '0')}`,
      palabra: PALABRAS[Math.floor(rnd() * PALABRAS.length)],
      res: r > 0.55 ? 'ok' : r > 0.25 ? 'er' : 'wa',
      t: 8 + Math.floor(rnd() * 70),
      n: 1 + Math.floor(rnd() * 3),
    }
  })
}
