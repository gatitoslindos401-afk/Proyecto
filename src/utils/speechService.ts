// ============================================================================
// RF-44, RF-45, RF-57: LOCUCIÓN SINTÉTICA BILINGÜE Y MANEJO DE BLOQUEO AUTOPLAY
// ============================================================================

export interface ResultadoLocucion {
  ok: boolean;
  mensajeError?: string;
}

export function anunciarTurnoInstitucional(
  nombreCompleto: string,
  palabraIngles: string,
  esHomonimo: boolean,
  definicion: string
): Promise<ResultadoLocucion> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve({
        ok: false,
        mensajeError:
          'El navegador no soporta síntesis de voz. Activa audio o anuncia manualmente.',
      });
      return;
    }

    try {
      window.speechSynthesis.cancel();

      const introEs = new SpeechSynthesisUtterance(`${nombreCompleto}, tu palabra es:`);
      introEs.lang = 'es-MX';
      introEs.rate = 0.95;

      const palabraEn = new SpeechSynthesisUtterance(palabraIngles);
      palabraEn.lang = 'en-US';
      palabraEn.rate = 0.85;

      palabraEn.onerror = () => {
        resolve({
          ok: false,
          mensajeError:
            'Reproducción bloqueada por el navegador. Pulsa «Activar audio / Reintentar».',
        });
      };

      palabraEn.onend = () => {
        if (esHomonimo && definicion) {
          const defUtterance = new SpeechSynthesisUtterance(`Definition: ${definicion}`);
          defUtterance.lang = 'en-US';
          defUtterance.rate = 0.9;
          defUtterance.onend = () => resolve({ ok: true });
          window.speechSynthesis.speak(defUtterance);
        } else {
          resolve({ ok: true });
        }
      };

      window.speechSynthesis.speak(introEs);
      window.speechSynthesis.speak(palabraEn);
    } catch {
      resolve({
        ok: false,
        mensajeError:
          'No se pudo iniciar la locución automática. Pulsa «Activar audio» para continuar.',
      });
    }
  });
}

export function reproducirAclaracion(
  texto: string,
  idioma: 'en-US' | 'es-MX' = 'en-US'
): Promise<ResultadoLocucion> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve({
        ok: false,
        mensajeError: 'Síntesis de voz no disponible en este navegador.',
      });
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(texto);
      utterance.lang = idioma;
      utterance.rate = 0.88;
      utterance.onend = () => resolve({ ok: true });
      utterance.onerror = () =>
        resolve({
          ok: false,
          mensajeError: 'El navegador bloqueó el audio. Pulsa «Activar audio».',
        });
      window.speechSynthesis.speak(utterance);
    } catch {
      resolve({
        ok: false,
        mensajeError: 'Error al reproducir aclaración de voz.',
      });
    }
  });
}