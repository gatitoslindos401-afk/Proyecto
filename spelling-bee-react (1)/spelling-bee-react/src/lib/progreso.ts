import type { EstadoPalabra, Insignia, Intento, Nivel, Palabra } from '@/types'

// Todo el progreso se DERIVA de la lista de intentos (estado derivado)

export function palabrasCompletadas(intentos: Intento[]): Set<string> {
  return new Set(intentos.filter((i) => i.correcto).map((i) => i.palabraId))
}

export function palabrasPendientes(intentos: Intento[], palabras: Palabra[]): string[] {
  const completas = palabrasCompletadas(intentos)
  const intentadas = new Set(intentos.map((i) => i.palabraId))
  return palabras
    .filter((p) => !p.oculta && intentadas.has(p.id) && !completas.has(p.id))
    .map((p) => p.id)
}

export function estadoDePalabra(palabra: Palabra, completas: Set<string>): EstadoPalabra {
  if (palabra.oculta) return 'oculta'
  return completas.has(palabra.id) ? 'completa' : 'incompleta'
}

const diaLocal = (fecha: Date) => fecha.toLocaleDateString('en-CA')

export function calcularRacha(intentos: Intento[]): number {
  const dias = new Set(intentos.map((i) => diaLocal(new Date(i.fecha))))
  const cursor = new Date()
  if (!dias.has(diaLocal(cursor))) cursor.setDate(cursor.getDate() - 1)
  let racha = 0
  while (dias.has(diaLocal(cursor))) {
    racha++
    cursor.setDate(cursor.getDate() - 1)
  }
  return racha
}

export interface MejorTiempo {
  palabra: Palabra
  tiempo: number
}

export function mejoresTiempos(intentos: Intento[], palabras: Palabra[], limite = 5): MejorTiempo[] {
  const mejor = new Map<string, number>()
  for (const intento of intentos) {
    if (!intento.correcto) continue
    const actual = mejor.get(intento.palabraId)
    if (actual === undefined || intento.tiempo < actual) mejor.set(intento.palabraId, intento.tiempo)
  }
  const lista: MejorTiempo[] = []
  for (const [id, tiempo] of mejor) {
    const palabra = palabras.find((p) => p.id === id)
    if (palabra) lista.push({ palabra, tiempo })
  }
  return lista.sort((a, b) => a.tiempo - b.tiempo).slice(0, limite)
}

export function calcularInsignias(intentos: Intento[], palabras: Palabra[], niveles: Nivel[]): Insignia[] {
  // Solo cuentan las palabras que todavía existen en el catálogo
  const completas = new Set([...palabrasCompletadas(intentos)].filter((id) => palabras.some((p) => p.id === id)))
  const primerNivel = niveles[0]
  const delPrimero = primerNivel ? palabras.filter((p) => p.nivelId === primerNivel.id && !p.oculta) : []
  return [
    { id: 'primera', nombre: 'Primera palabra', descripcion: 'Completa tu primera palabra.', obtenida: completas.size >= 1 },
    { id: 'racha', nombre: 'Racha de 3 días', descripcion: 'Practica 3 días seguidos.', obtenida: calcularRacha(intentos) >= 3 },
    { id: 'veloz', nombre: 'Veloz', descripcion: 'Completa una palabra en menos de 20 segundos.', obtenida: intentos.some((i) => i.correcto && i.tiempo < 20) },
    { id: 'diez', nombre: '10 palabras', descripcion: 'Completa 10 palabras distintas.', obtenida: completas.size >= 10 },
    { id: 'nivel1', nombre: 'Primer nivel completo', descripcion: 'Completa todas las palabras visibles del primer nivel.', obtenida: delPrimero.length > 0 && delPrimero.every((x) => completas.has(x.id)) },
  ]
}

export function formatoTiempo(segundos: number): string {
  const m = Math.floor(segundos / 60)
  const s = segundos % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function porcentaje(parte: number, total: number): number {
  return total === 0 ? 0 : Math.round((parte / total) * 100)
}

export function mezclar(texto: string): string[] {
  const letras = texto.toLowerCase().split('')
  for (let i = letras.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[letras[i], letras[j]] = [letras[j], letras[i]]
  }
  return letras
}
