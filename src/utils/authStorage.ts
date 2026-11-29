import { Usuario } from '@/types/concurso';

const STORAGE_SESSION_KEY = 'sb_nova_usuario_sesion_v1';

export function obtenerSesionGuardada(): Usuario | null {
  try {
    const raw = localStorage.getItem(STORAGE_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Usuario;
  } catch {
    return null;
  }
}

export function guardarSesionUsuario(usuario: Usuario): void {
  localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(usuario));
  window.dispatchEvent(new Event('sb-auth-changed'));
}

export function limpiarSesionUsuario(): void {
  localStorage.removeItem(STORAGE_SESSION_KEY);
  window.dispatchEvent(new Event('sb-auth-changed'));
}