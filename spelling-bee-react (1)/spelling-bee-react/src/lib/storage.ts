import type { Intento, Nivel, Palabra, Rol, Sesion, Tema, Usuario } from '@/types'

// Persistencia con localStorage: usuarios, sesión, tema e intentos por alumno
export const EVENTO_SESION = 'sb:sesion-cambio'

const CLAVES = {
  usuarios: 'sb:usuarios',
  sesion: 'sb:sesion',
  tema: 'sb:tema',
  niveles: 'sb:niveles',
  palabras: 'sb:palabras',
  intentos: (userId: string) => `sb:intentos:${userId}`,
}

const USUARIOS_DEMO: Usuario[] = [
  { id: 'u-alumno', nombre: 'Ana Pérez', correo: 'alumno@demo.com', password: '1234', rol: 'alumno', semestre: 5 },
  { id: 'u-admin', nombre: 'Admin Spelling Bee', correo: 'admin@demo.com', password: '1234', rol: 'admin' },
  { id: 'u-juez', nombre: 'Dra. Laura Méndez', correo: 'juez@demo.com', password: '1234', rol: 'juez' },
]

function leer<T>(clave: string, porDefecto: T): T {
  try {
    const crudo = localStorage.getItem(clave)
    return crudo ? (JSON.parse(crudo) as T) : porDefecto
  } catch {
    return porDefecto
  }
}

function guardar(clave: string, valor: unknown) {
  localStorage.setItem(clave, JSON.stringify(valor))
}

export function obtenerUsuarios(): Usuario[] {
  const guardados = leer<Usuario[]>(CLAVES.usuarios, [])
  if (guardados.length === 0) {
    guardar(CLAVES.usuarios, USUARIOS_DEMO)
    return USUARIOS_DEMO
  }
  return guardados
}

export function obtenerSesion(): Sesion | null {
  return leer<Sesion | null>(CLAVES.sesion, null)
}

export function iniciarSesion(sesion: Sesion) {
  guardar(CLAVES.sesion, sesion)
  window.dispatchEvent(new Event(EVENTO_SESION))
}

export function cerrarSesion() {
  localStorage.removeItem(CLAVES.sesion)
  window.dispatchEvent(new Event(EVENTO_SESION))
}

export function obtenerIntentos(userId: string): Intento[] {
  return leer<Intento[]>(CLAVES.intentos(userId), [])
}

export function guardarIntentos(userId: string, intentos: Intento[]) {
  guardar(CLAVES.intentos(userId), intentos)
}

// Catálogo: lo capturan los organizadores (empieza vacío)
export function leerNiveles(): Nivel[] {
  return leer<Nivel[]>(CLAVES.niveles, [])
}

export function guardarNiveles(niveles: Nivel[]) {
  guardar(CLAVES.niveles, niveles)
}

export function leerPalabras(): Palabra[] {
  return leer<Palabra[]>(CLAVES.palabras, [])
}

export function guardarPalabras(palabras: Palabra[]) {
  guardar(CLAVES.palabras, palabras)
}

export function obtenerTema(): Tema {
  const guardado = localStorage.getItem(CLAVES.tema)
  if (guardado === 'claro' || guardado === 'oscuro') return guardado
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro'
}

export function guardarTema(tema: Tema) {
  localStorage.setItem(CLAVES.tema, tema)
}

export function rutaInicial(rol: Rol): string {
  if (rol === 'admin') return '/admin/palabras'
  if (rol === 'juez') return '/juez/semblanza'
  return '/alumno/niveles'
}
