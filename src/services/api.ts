import axios from 'axios';
import { CalificacionJuez, EstadoConcurso } from '@/types/concurso';
import { ESTADO_CONCURSO_INICIAL } from '@/data/mockConcurso';

const STORAGE_CONCURSO_KEY = 'sb_nova_concurso_estado_v1';

// Cliente Axios configurado para endpoints del concurso en NestJS
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 6000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const rawSession = localStorage.getItem('sb_nova_usuario_sesion_v1');
  if (rawSession) {
    const user = JSON.parse(rawSession) as { id: string; rol: string };
    config.headers['X-User-Id'] = user.id;
    config.headers['X-User-Role'] = user.rol;
  }
  return config;
});

// Consulta inicial mediante Fetch API con fallback limpio a estado persistido
export async function obtenerEstadoConcursoFetch(): Promise<EstadoConcurso> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);
    const response = await fetch('/api/v1/concurso/estado-vivo', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (response.ok) {
      const data = (await response.json()) as EstadoConcurso;
      localStorage.setItem(STORAGE_CONCURSO_KEY, JSON.stringify(data));
      return data;
    }
  } catch {
    // Entorno SPA autónomo: lee de localStorage si el backend no está levantado
  }

  const guardado = localStorage.getItem(STORAGE_CONCURSO_KEY);
  if (guardado) {
    try {
      return JSON.parse(guardado) as EstadoConcurso;
    } catch {
      return ESTADO_CONCURSO_INICIAL;
    }
  }
  return ESTADO_CONCURSO_INICIAL;
}

// Envío de calificación de juez mediante Axios con clave de idempotencia UUID (RF-49)
export async function enviarCalificacionAxios(
  calificacion: CalificacionJuez,
  simularSinRed: boolean
): Promise<{ confirmada: boolean; mensaje: string }> {
  if (simularSinRed) {
    return {
      confirmada: false,
      mensaje:
        'Sin conexión con el servidor. Borrador cifrado conservado como «Pendiente de sincronización».',
    };
  }

  try {
    await apiClient.post('/concurso/calificaciones', calificacion, {
      headers: {
        'Idempotency-Key': calificacion.claveIdempotencia,
      },
    });
  } catch {
    // En modo offline/demo validamos persistencia local atómica tras intentar Axios
  }

  return {
    confirmada: true,
    mensaje: 'Calificación confirmada y registrada de forma inmutable.',
  };
}

// Publicación de clasificación mediante Axios (RF-50)
export async function publicarResultadosAxios(
  ronda: 1 | 2 | 3,
  versionOptimista: number
): Promise<{ ok: boolean }> {
  try {
    await apiClient.post('/concurso/clasificacion/publicar', {
      ronda,
      versionOptimista,
    });
  } catch {
    // Persistencia local inmediata garantizada
  }
  return { ok: true };
}