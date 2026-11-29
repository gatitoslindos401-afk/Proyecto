import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import {
  CalificacionJuez,
  EstadoConcurso,
  EstadoOperativoEvento,
  EstadoParticipante,
  ModoProyeccion,
  PalabraConcurso,
  ParticipanteConcurso,
  RegistroAuditoria,
  ResultadoClasificacionFila,
} from '@/types/concurso';
import { ESTADO_CONCURSO_INICIAL } from '@/data/mockConcurso';

const STORAGE_CONCURSO_KEY = 'sb_nova_concurso_estado_v1';

type AccionConcurso =
  | { type: 'CARGAR_ESTADO'; payload: EstadoConcurso }
  | { type: 'CAMBIAR_ESTADO_OPERATIVO'; payload: EstadoOperativoEvento }
  | { type: 'CAMBIAR_MODO_PROYECCION'; payload: ModoProyeccion }
  | { type: 'SIGUIENTE_SEMBLANZA_JUEZ' }
  | { type: 'ALTERNAR_PORCENTAJES' }
  | { type: 'ALTERNAR_REVELAR_PALABRA' }
  | { type: 'MARCAR_TURNO_CONCLUIDO'; payload: boolean }
  | { type: 'SELECCIONAR_TURNO'; payload: { participanteId: string; palabraId: string } }
  | { type: 'SIGUIENTE_TURNO' }
  | { type: 'REGISTRAR_CALIFICACION'; payload: CalificacionJuez }
  | { type: 'CERRAR_RONDA_Y_EVALUAR' }
  | { type: 'ACTIVAR_MUERTE_SUBITA'; payload: { empatadosIds: string[]; palabraId: string } }
  | {
      type: 'AJUSTAR_CLASIFICACION_MANUAL';
      payload: {
        participanteId: string;
        nuevoEstado: EstadoParticipante;
        motivo: string;
        actor: string;
        rol: 'administrador' | 'juez';
      };
    }
  | { type: 'CONFIRMAR_Y_PUBLICAR_RONDA' }
  | { type: 'AVANZAR_SIGUIENTE_RONDA' }
  | { type: 'REINICIAR_SIMULACION' };

function calcularClasificacionRonda(state: EstadoConcurso): ResultadoClasificacionFila[] {
  const juecesActivos = state.jueces.filter((j) => j.activo);
  const participantesElegibles = state.participantes.filter((p) =>
    state.esMuerteSubita
      ? state.participantesEmpatadosIds.includes(p.id)
      : p.estado !== 'eliminado'
  );

  // N total inicial registrado en Ronda 1 (RF-46: q = floor(N / 3))
  const totalInicialN = state.participantes.length;
  const q = Math.floor(totalInicialN / 3);

  const filasBase = participantesElegibles.map((participante) => {
    const notasTurno = state.calificaciones.filter(
      (c) =>
        c.idParticipante === participante.id &&
        c.ronda === state.rondaActual &&
        c.esMuerteSubita === state.esMuerteSubita &&
        c.estadoEnvio === 'enviada'
    );
    const puntajeRonda = notasTurno.reduce((acc, item) => acc + item.total, 0);

    return {
      participante,
      puntajeRonda,
      calificacionesRecibidas: notasTurno.length,
      calificacionesEsperadas: juecesActivos.length,
      estadoPropuesto: participante.estado,
      enEmpateCritico: false,
    };
  });

  // Ordenar de mayor a menor puntaje
  filasBase.sort((a, b) => b.puntajeRonda - a.puntajeRonda);

  if (state.rondaActual === 1 || state.rondaActual === 2) {
    const cuposQuePasan = Math.max(1, filasBase.length - q);
    const puntajeCortePasa = filasBase[cuposQuePasan - 1]?.puntajeRonda;
    const puntajeCorteEliminado = filasBase[cuposQuePasan]?.puntajeRonda;
    const hayEmpateFrontera =
      puntajeCortePasa !== undefined &&
      puntajeCorteEliminado !== undefined &&
      puntajeCortePasa === puntajeCorteEliminado;

    return filasBase.map((fila, idx) => {
      const enEmpateCritico = hayEmpateFrontera && fila.puntajeRonda === puntajeCortePasa;
      const pasa = idx < cuposQuePasan;
      return {
        ...fila,
        puestoProvisional: idx + 1,
        enEmpateCritico,
        estadoPropuesto:
          fila.estadoPropuesto === 'eliminado' || fila.estadoPropuesto === 'activo' || fila.estadoPropuesto === 'empatado'
            ? enEmpateCritico
              ? 'empatado'
              : pasa
                ? 'activo'
                : 'eliminado'
            : fila.estadoPropuesto,
      };
    });
  }

  // Ronda 3 (Final): Podio 1°, 2°, 3° y 4° lugar
  return filasBase.map((fila, idx) => {
    const puesto = idx + 1;
    const empataConVecino =
      puesto <= 4 &&
      ((idx > 0 && filasBase[idx - 1].puntajeRonda === fila.puntajeRonda) ||
        (idx < filasBase.length - 1 && filasBase[idx + 1].puntajeRonda === fila.puntajeRonda));

    return {
      ...fila,
      puestoProvisional: puesto,
      enEmpateCritico: empataConVecino,
      estadoPropuesto: empataConVecino ? 'empatado' : 'finalista',
    };
  });
}

function concursoReducer(state: EstadoConcurso, action: AccionConcurso): EstadoConcurso {
  switch (action.type) {
    case 'CARGAR_ESTADO':
      return action.payload;

    case 'CAMBIAR_ESTADO_OPERATIVO':
      return {
        ...state,
        estadoOperativo: action.payload,
        versionOptimista: state.versionOptimista + 1,
      };

    case 'CAMBIAR_MODO_PROYECCION':
      return {
        ...state,
        modoProyeccion: action.payload,
      };

    case 'SIGUIENTE_SEMBLANZA_JUEZ': {
      const activos = state.jueces.filter((j) => j.activo);
      if (activos.length === 0) return state;
      return {
        ...state,
        indiceJuezSemblanza: (state.indiceJuezSemblanza + 1) % activos.length,
      };
    }

    case 'ALTERNAR_PORCENTAJES':
      return {
        ...state,
        mostrarPorcentajes: !state.mostrarPorcentajes,
      };

    case 'ALTERNAR_REVELAR_PALABRA':
      return {
        ...state,
        revelarPalabraEnTurno: !state.revelarPalabraEnTurno,
      };

    case 'MARCAR_TURNO_CONCLUIDO':
      return {
        ...state,
        turnoCompletadoActual: action.payload,
      };

    case 'SELECCIONAR_TURNO':
      return {
        ...state,
        participanteActivoId: action.payload.participanteId,
        palabraActivaId: action.payload.palabraId,
        turnoActualId: `turno-r${state.rondaActual}-${action.payload.participanteId}-${state.esMuerteSubita ? 'ms' : 'reg'}`,
        estadoOperativo: 'turno_activo',
        turnoCompletadoActual: false,
        versionOptimista: state.versionOptimista + 1,
      };

    case 'SIGUIENTE_TURNO': {
      const listaTurnos = state.esMuerteSubita
        ? state.participantesEmpatadosIds
        : state.ordenTurnosRonda;
      if (listaTurnos.length === 0) return state;

      const siguienteIdx = (state.indiceTurnoActual + 1) % listaTurnos.length;
      const siguientePartId = listaTurnos[siguienteIdx];
      const palabrasRonda = state.bancoPalabras.filter((p) =>
        state.esMuerteSubita ? p.ronda === 'desempate' : p.ronda === state.rondaActual
      );
      const palabraSeleccionada =
        palabrasRonda[siguienteIdx % Math.max(1, palabrasRonda.length)] ?? state.bancoPalabras[0];

      return {
        ...state,
        indiceTurnoActual: siguienteIdx,
        participanteActivoId: siguientePartId,
        palabraActivaId: palabraSeleccionada.id,
        turnoActualId: `turno-r${state.rondaActual}-${siguientePartId}-${state.esMuerteSubita ? 'ms' : 'reg'}`,
        estadoOperativo: 'turno_activo',
        turnoCompletadoActual: false,
        versionOptimista: state.versionOptimista + 1,
      };
    }

    case 'REGISTRAR_CALIFICACION': {
      // Idempotencia (RF-49): si existe misma claveIdempotencia o mismo (idTurno, idJuez) enviada, no duplicar
      const existenteIdx = state.calificaciones.findIndex(
        (c) =>
          c.claveIdempotencia === action.payload.claveIdempotencia ||
          (c.idTurno === action.payload.idTurno && c.idJuez === action.payload.idJuez)
      );

      if (
        existenteIdx !== -1 &&
        state.calificaciones[existenteIdx].estadoEnvio === 'enviada'
      ) {
        return state; // Inmutable una vez confirmada
      }

      const nuevasCalificaciones = [...state.calificaciones];
      if (existenteIdx !== -1) {
        nuevasCalificaciones[existenteIdx] = action.payload;
      } else {
        nuevasCalificaciones.push(action.payload);
      }

      return {
        ...state,
        calificaciones: nuevasCalificaciones,
        versionOptimista: state.versionOptimista + 1,
      };
    }

    case 'CERRAR_RONDA_Y_EVALUAR': {
      const clasificacion = calcularClasificacionRonda(state);
      const empatados = clasificacion.filter((f) => f.enEmpateCritico);

      const participantesActualizados = state.participantes.map((p) => {
        const fila = clasificacion.find((f) => f.participante.id === p.id);
        if (!fila) return p;
        return {
          ...p,
          estado: fila.estadoPropuesto,
        };
      });

      return {
        ...state,
        rondaCerrada: true,
        estadoOperativo: 'revision_ronda',
        participantes: participantesActualizados,
        participantesEmpatadosIds: empatados.map((e) => e.participante.id),
        versionOptimista: state.versionOptimista + 1,
      };
    }

    case 'ACTIVAR_MUERTE_SUBITA': {
      const primerEmpatado = action.payload.empatadosIds[0] ?? state.participanteActivoId;
      return {
        ...state,
        esMuerteSubita: true,
        rondaCerrada: false,
        estadoOperativo: 'turno_activo',
        participantesEmpatadosIds: action.payload.empatadosIds,
        indiceTurnoActual: 0,
        participanteActivoId: primerEmpatado,
        palabraActivaId: action.payload.palabraId,
        turnoActualId: `turno-r${state.rondaActual}-${primerEmpatado}-ms`,
        turnoCompletadoActual: false,
        versionOptimista: state.versionOptimista + 1,
      };
    }

    case 'AJUSTAR_CLASIFICACION_MANUAL': {
      const participante = state.participantes.find((p) => p.id === action.payload.participanteId);
      if (!participante) return state;

      const registroAuditoria: RegistroAuditoria = {
        id: `aud-${Date.now()}`,
        actor: action.payload.actor,
        rol: action.payload.rol,
        accion: 'Ajuste manual de estado en vista previa de clasificación (RF-50)',
        participanteId: participante.id,
        participanteNombre: `${participante.apellidos} / ${participante.nombres}`,
        motivo: action.payload.motivo,
        valorAnterior: participante.estado,
        valorNuevo: action.payload.nuevoEstado,
        fechaHora: new Date().toISOString(),
      };

      return {
        ...state,
        participantes: state.participantes.map((p) =>
          p.id === action.payload.participanteId
            ? { ...p, estado: action.payload.nuevoEstado }
            : p
        ),
        auditoria: [registroAuditoria, ...state.auditoria],
        versionOptimista: state.versionOptimista + 1,
      };
    }

    case 'CONFIRMAR_Y_PUBLICAR_RONDA': {
      const clasificacion = calcularClasificacionRonda(state);
      const participantesFinales = state.participantes.map((p) => {
        const fila = clasificacion.find((f) => f.participante.id === p.id);
        if (!fila) return p;

        if (p.estado === 'eliminado' && !p.rondaEliminacion) {
          return { ...p, rondaEliminacion: state.rondaActual };
        }

        if (state.rondaActual === 3 && fila.puestoProvisional && fila.puestoProvisional <= 4) {
          return {
            ...p,
            estado: 'finalista' as EstadoParticipante,
            puestoFinal: fila.puestoProvisional as 1 | 2 | 3 | 4,
          };
        }

        return p;
      });

      const esFinal = state.rondaActual === 3;

      return {
        ...state,
        participantes: participantesFinales,
        resultadosPublicadosRonda: state.rondaActual,
        esMuerteSubita: false,
        participantesEmpatadosIds: [],
        estadoOperativo: esFinal ? 'finalizado' : 'dinamica',
        modoProyeccion: esFinal ? 'resultados' : 'automatico',
        versionOptimista: state.versionOptimista + 1,
      };
    }

    case 'AVANZAR_SIGUIENTE_RONDA': {
      if (state.rondaActual >= 3) return state;
      const siguienteRonda = (state.rondaActual + 1) as 2 | 3;
      const sobrevivientes = state.participantes
        .filter((p) => p.estado !== 'eliminado')
        .map((p) => p.id);

      const primerParticipante = sobrevivientes[0] ?? state.participanteActivoId;
      const palabraSiguiente =
        state.bancoPalabras.find((w) => w.ronda === siguienteRonda) ?? state.bancoPalabras[0];

      return {
        ...state,
        rondaActual: siguienteRonda,
        rondaCerrada: false,
        esMuerteSubita: false,
        participantesEmpatadosIds: [],
        ordenTurnosRonda: sobrevivientes,
        indiceTurnoActual: 0,
        participanteActivoId: primerParticipante,
        palabraActivaId: palabraSiguiente.id,
        turnoActualId: `turno-r${siguienteRonda}-${primerParticipante}-reg`,
        estadoOperativo: 'turno_activo',
        modoProyeccion: 'automatico',
        turnoCompletadoActual: false,
        versionOptimista: state.versionOptimista + 1,
      };
    }

    case 'REINICIAR_SIMULACION':
      localStorage.removeItem(STORAGE_CONCURSO_KEY);
      return ESTADO_CONCURSO_INICIAL;

    default:
      return state;
  }
}

interface ConcursoContextValue {
  state: EstadoConcurso;
  dispatch: React.Dispatch<AccionConcurso>;
  participanteActivo: ParticipanteConcurso;
  palabraActiva: PalabraConcurso;
  clasificacionActual: ResultadoClasificacionFila[];
  notasFaltantesRonda: { participante: ParticipanteConcurso; juez: string }[];
  estadisticasEliminacion: {
    totalInicialN: number;
    eliminadosAcumulados: number;
    porcentajeEliminados: number;
    porcentajePermanecen: number;
  };
}

const ConcursoContext = createContext<ConcursoContextValue | undefined>(undefined);

export function ConcursoProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(concursoReducer, ESTADO_CONCURSO_INICIAL, (inicial) => {
    try {
      const guardado = localStorage.getItem(STORAGE_CONCURSO_KEY);
      return guardado ? (JSON.parse(guardado) as EstadoConcurso) : inicial;
    } catch {
      return inicial;
    }
  });

  // Persistir y sincronizar en vivo entre pestañas (Pantalla 17/20 -> Pantalla 22 /proyeccion)
  useEffect(() => {
    localStorage.setItem(STORAGE_CONCURSO_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const manejarCambioExterno = (event: StorageEvent) => {
      if (event.key === STORAGE_CONCURSO_KEY && event.newValue) {
        try {
          const nuevoEstado = JSON.parse(event.newValue) as EstadoConcurso;
          dispatch({ type: 'CARGAR_ESTADO', payload: nuevoEstado });
        } catch {
          // Ignorar payload corrupto
        }
      }
    };
    window.addEventListener('storage', manejarCambioExterno);
    return () => window.removeEventListener('storage', manejarCambioExterno);
  }, []);

  const participanteActivo = useMemo(
    () =>
      state.participantes.find((p) => p.id === state.participanteActivoId) ??
      state.participantes[0],
    [state.participantes, state.participanteActivoId]
  );

  const palabraActiva = useMemo(
    () =>
      state.bancoPalabras.find((w) => w.id === state.palabraActivaId) ?? state.bancoPalabras[0],
    [state.bancoPalabras, state.palabraActivaId]
  );

  const clasificacionActual = useMemo(() => calcularClasificacionRonda(state), [state]);

  // Validación RF-46: la ronda no puede cerrarse mientras falte la nota de algún juez
  const notasFaltantesRonda = useMemo(() => {
    const juecesActivos = state.jueces.filter((j) => j.activo);
    const idsEvaluables = state.esMuerteSubita
      ? state.participantesEmpatadosIds
      : state.ordenTurnosRonda;

    const faltantes: { participante: ParticipanteConcurso; juez: string }[] = [];

    for (const partId of idsEvaluables) {
      const part = state.participantes.find((p) => p.id === partId);
      if (!part) continue;
      for (const juez of juecesActivos) {
        const yaCalifico = state.calificaciones.some(
          (c) =>
            c.idParticipante === partId &&
            c.idJuez === juez.id &&
            c.ronda === state.rondaActual &&
            c.esMuerteSubita === state.esMuerteSubita &&
            c.estadoEnvio === 'enviada'
        );
        if (!yaCalifico) {
          faltantes.push({ participante: part, juez: juez.nombre });
        }
      }
    }
    return faltantes;
  }, [state]);

  // Métricas RF-52
  const estadisticasEliminacion = useMemo(() => {
    const totalInicialN = state.participantes.length;
    const eliminadosAcumulados = state.participantes.filter(
      (p) => p.estado === 'eliminado'
    ).length;
    const porcentajeEliminados =
      totalInicialN > 0 ? Math.round((eliminadosAcumulados / totalInicialN) * 100) : 0;
    const porcentajePermanecen = Math.max(0, 100 - porcentajeEliminados);

    return {
      totalInicialN,
      eliminadosAcumulados,
      porcentajeEliminados,
      porcentajePermanecen,
    };
  }, [state.participantes]);

  return (
    <ConcursoContext.Provider
      value={{
        state,
        dispatch,
        participanteActivo,
        palabraActiva,
        clasificacionActual,
        notasFaltantesRonda,
        estadisticasEliminacion,
      }}
    >
      {children}
    </ConcursoContext.Provider>
  );
}

export function useConcurso(): ConcursoContextValue {
  const ctx = useContext(ConcursoContext);
  if (!ctx) throw new Error('useConcurso debe usarse dentro de ConcursoProvider');
  return ctx;
}