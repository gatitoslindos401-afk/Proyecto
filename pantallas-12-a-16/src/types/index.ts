export type Rol = 'profesor' | 'admin' | 'alumno' | 'juez'
export type Nivel = 1 | 2 | 3

export interface Usuario { id: number; nombre: string; email: string; password: string; rol: Rol }
export type Sesion = Omit<Usuario, 'password'>

export interface Palabra { id: number; w: string; nivel: Nivel; oculta: boolean; audio: boolean; completa: boolean; oracion: string }
export interface Alumno { id: number; nombre: string; carrera: string; semestre: number; nivel: Nivel; avance: number; racha: number; dias: number }
export interface Intento { fecha: string; palabra: string; res: 'ok' | 'er' | 'wa'; t: number; n: number }

export interface Participante { id: number; nombre: string; carrera: string }
export interface Juez { id: number; nombre: string; especialidad: string }
export interface Criterio { nombre: string; descripcion: string }
export interface Reglas { rondas: number; segundos: number; n1: number; n2: number; muerteSubita: boolean }
export interface ConcursoState {
  participantes: Participante[]; jueces: Juez[]; palabras: number[]; rubrica: Criterio[]; reglas: Reglas; publicado: boolean
}
export const NIVELES: Record<Nivel, string> = { 1: 'Nivel 1 · Fácil', 2: 'Nivel 2 · Medio', 3: 'Nivel 3 · Difícil' }
export const CARRERAS = ['Ingeniería en Sistemas', 'Pedagogía', 'Derecho', 'Administración', 'Diseño Gráfico']
