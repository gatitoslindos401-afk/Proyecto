import { redirect } from 'react-router'
import { obtenerSesion } from '@/lib/storage'
import type { Rol, Sesion } from '@/types'

// Ruta protegida: sin sesión se manda al login
export function requerirSesion(): Sesion {
  const sesion = obtenerSesion()
  if (!sesion) throw redirect('/login')
  return sesion
}

// Ruta protegida por rol: con otro rol se manda a /403
export function requerirRol(rol: Rol) {
  return () => {
    const sesion = requerirSesion()
    if (sesion.rol !== rol) throw redirect('/403')
    return null
  }
}
