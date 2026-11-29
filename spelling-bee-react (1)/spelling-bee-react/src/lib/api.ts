import axios from 'axios'
import { guardarNiveles, guardarPalabras, leerNiveles, leerPalabras } from '@/lib/storage'
import type { Juez, Nivel, Palabra } from '@/types'

const api = axios.create({ baseURL: '/api' })

// Las palabras y niveles los capturan los organizadores y viven en localStorage
export async function obtenerNiveles(): Promise<Nivel[]> {
  return leerNiveles()
}

export async function obtenerPalabras(): Promise<Palabra[]> {
  return leerPalabras()
}

// Opcional: carga un catálogo de ejemplo desde /public/api (con axios) para probar la app
export async function importarEjemplo() {
  const [niveles, palabras] = await Promise.all([
    api.get<Nivel[]>('/niveles.json'),
    api.get<Palabra[]>('/palabras.json'),
  ])
  guardarNiveles(niveles.data)
  guardarPalabras(palabras.data)
}

// Aquí usamos fetch para practicar las dos formas
export async function obtenerJueces(): Promise<Juez[]> {
  const respuesta = await fetch('/api/jueces.json')
  if (!respuesta.ok) throw new Response('No se pudieron cargar los jueces', { status: respuesta.status })
  return (await respuesta.json()) as Juez[]
}
