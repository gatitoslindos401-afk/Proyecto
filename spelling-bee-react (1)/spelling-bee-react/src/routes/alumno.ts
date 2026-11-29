import { redirect, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router'
import { obtenerNiveles, obtenerPalabras } from '@/lib/api'
import type { Intento } from '@/types'

// Pantalla 8
export async function nivelesLoader() {
  const [niveles, palabras] = await Promise.all([obtenerNiveles(), obtenerPalabras()])
  return { niveles, palabras }
}

// Pantalla 9
export async function palabrasNivelLoader({ params }: LoaderFunctionArgs) {
  const [niveles, palabras] = await Promise.all([obtenerNiveles(), obtenerPalabras()])
  const nivel = niveles.find((n) => n.id === params.nivelId)
  if (!nivel) throw redirect('/alumno/niveles')
  return { nivel, palabras: palabras.filter((p) => p.nivelId === nivel.id) }
}

// Pantalla 10
export async function practicaLoader({ params }: LoaderFunctionArgs) {
  const palabras = await obtenerPalabras()
  const palabra = palabras.find((p) => p.id === params.palabraId)
  if (!palabra || palabra.oculta) throw redirect('/alumno/niveles')

  const delNivel = palabras.filter((p) => p.nivelId === palabra.nivelId && !p.oculta)
  const posicion = delNivel.findIndex((p) => p.id === palabra.id)
  return {
    palabra,
    siguiente: delNivel[posicion + 1] ?? null,
    indice: posicion + 1,
    total: delNivel.length,
  }
}

export async function practicaAction({ request, params }: ActionFunctionArgs) {
  const datos = await request.formData()
  const armado = String(datos.get('armado') ?? '').trim().toLowerCase()
  const oracion = String(datos.get('oracion') ?? '').trim()
  const tiempo = Number(datos.get('tiempo') ?? 0)

  const palabras = await obtenerPalabras()
  const palabra = palabras.find((p) => p.id === params.palabraId)
  if (!palabra) throw redirect('/alumno/niveles')

  const texto = palabra.texto.toLowerCase()
  const ortografiaOk = armado === texto
  const oracionOk = oracion.toLowerCase().includes(texto) && oracion.split(/\s+/).length >= 3

  const intento: Intento = {
    id: crypto.randomUUID(),
    palabraId: palabra.id,
    nivelId: palabra.nivelId,
    correcto: ortografiaOk && oracionOk,
    tiempo,
    fecha: new Date().toISOString(),
    oracion,
  }
  return { intento, ortografiaOk, oracionOk }
}

export type ResultadoPractica = Awaited<ReturnType<typeof practicaAction>>

// Pantalla 11
export async function perfilLoader() {
  const [niveles, palabras] = await Promise.all([obtenerNiveles(), obtenerPalabras()])
  return { niveles, palabras }
}
