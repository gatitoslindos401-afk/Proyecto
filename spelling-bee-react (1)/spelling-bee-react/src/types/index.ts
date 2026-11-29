export type Rol = 'alumno' | 'admin' | 'juez'
export type Tema = 'claro' | 'oscuro'

export interface Usuario {
  id: string
  nombre: string
  correo: string
  password: string
  rol: Rol
  semestre?: number
}

export interface Sesion {
  userId: string
  nombre: string
  correo: string
  rol: Rol
}

export interface Nivel {
  id: string
  nombre: string
  descripcion: string
}

export interface Palabra {
  id: string
  nivelId: string
  texto: string
  pista: string
  oculta: boolean
}

export interface Intento {
  id: string
  palabraId: string
  nivelId: string
  correcto: boolean
  tiempo: number
  fecha: string
  oracion: string
}

export interface Juez {
  id: string
  nombre: string
  cargo: string
  semblanza: string
}

export interface Insignia {
  id: string
  nombre: string
  descripcion: string
  obtenida: boolean
}

export type EstadoPalabra = 'completa' | 'incompleta' | 'oculta'
