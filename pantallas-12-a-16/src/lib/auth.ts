import { redirect } from 'react-router-dom'
import type { Rol, Sesion, Usuario } from '@/types'

// Persistencia con localStorage: usuarios y sesión
const USERS = 'usuarios'
const SESSION = 'sesion'

export function seedUsers() {
  if (localStorage.getItem(USERS)) return
  const u: Usuario[] = [
    { id: 1, nombre: 'Profa. Laura Méndez', email: 'profesor@demo.com', password: '1234', rol: 'profesor' },
    { id: 2, nombre: 'Admin del concurso', email: 'admin@demo.com', password: '1234', rol: 'admin' },
  ]
  localStorage.setItem(USERS, JSON.stringify(u))
}
export const getUsers = (): Usuario[] => JSON.parse(localStorage.getItem(USERS) ?? '[]')
export const getSession = (): Sesion | null => {
  const s = localStorage.getItem(SESSION)
  return s ? (JSON.parse(s) as Sesion) : null
}
export function login(email: string, password: string): Sesion | null {
  const u = getUsers().find((x) => x.email === email && x.password === password)
  if (!u) return null
  const sesion: Sesion = { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol }
  localStorage.setItem(SESSION, JSON.stringify(sesion))
  return sesion
}
export const logout = () => localStorage.removeItem(SESSION)
export const homeDe = (rol: Rol) => (rol === 'admin' ? '/admin' : rol === 'profesor' ? '/profesor/catalogo' : '/login')

// Ruta protegida: se usa dentro de los loaders
export function requireRole(roles: Rol[]) {
  const s = getSession()
  if (!s) throw redirect('/login')
  if (!roles.includes(s.rol)) throw redirect('/403')
  return s
}

// Versión sencilla: basta con haber iniciado sesión (cualquier rol ve todas las pantallas)
export function requireSession() {
  const s = getSession()
  if (!s) throw redirect('/login')
  return s
}
