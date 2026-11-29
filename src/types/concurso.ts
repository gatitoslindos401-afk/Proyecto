// ============================================================================
// INTERFACES DE DOMINIO — SPELLING BEE (ERS v1.2 & PLANEACIÓN 2)
// ============================================================================

export type RolUsuario = 'administrador' | 'juez';

export interface Usuario {
  id: string;
  nombreUsuario: string;
  nombreCompleto: string;
  rol: RolUsuario;
  juezId?: string;
  correoElectronico: string;
}

export type EstadoParticipante = 'activo' | 'eliminado' | 'finalista' | 'empatado';

export interface ParticipanteConcurso {
  id: string;
  apellidos: string; // RF-41: campo separado
  nombres: string;   // RF-41: campo separado
  escuela: string;   // RF-41: campo separado
  consentimientoAudio: boolean; // RF-55
  estado: EstadoParticipante;
  rondaEliminacion?: 1 | 2 | 3;
  puestoFinal?: 1 | 2 | 3 | 4;
}

export interface Juez {
  id: string;
  nombre: string;
  semblanza: string; // RF-41 / Pantalla 21
  activo: boolean;
}

export interface PalabraConcurso {
  id: string;
  ortografiaOficial: string;
  categoria: string;
  ronda: 1 | 2 | 3 | 'desempate';
  definicion: string;
  oracion: string;
  categoriaGramatical: string;
  idiomaOrigen: string;
  pronunciacionAlterna?: string;
  variantesAceptadas: string[];
  marcaHomonimo: boolean; // RF-42
}

export interface CriterioRubrica {
  id: string;
  nombre: string;
  desc0: string; // 0 = Deficiente
  desc1: string; // 1 = Regular
  desc2: string; // 2 = Bueno
  desc3: string; // 3 = Excelente
}

export interface Rubrica {
  id: string;
  nombre: string;
  version: number;
  bloqueadaDesdePrimerTurno: boolean; // RF-43
  criterios: CriterioRubrica[];
}

export type PuntajeEscala = 0 | 1 | 2 | 3;

export type EstadoEnvioCalificacion =
  | 'borrador'
  | 'pendiente_sincronizacion'
  | 'enviada';

export interface CalificacionJuez {
  id: string;
  idTurno: string;
  ronda: 1 | 2 | 3;
  esMuerteSubita: boolean;
  idParticipante: string;
  idJuez: string;
  puntosPorCriterio: Record<string, PuntajeEscala>;
  total: number;
  estadoEnvio: EstadoEnvioCalificacion;
  enviadoEn?: string;
  claveIdempotencia: string; // RF-49: UUID v4 único
  borradorCifrado?: string;  // RF-49: AES-GCM en Web Crypto
}

export type EstadoOperativoEvento =
  | 'en_espera'
  | 'turno_activo'
  | 'dinamica'
  | 'pausa'
  | 'revision_ronda'
  | 'finalizado';

export type ModoProyeccion =
  | 'automatico'
  | 'semblanzas'
  | 'resultados';

export interface RegistroAuditoria {
  id: string;
  actor: string;
  rol: RolUsuario;
  accion: string;
  participanteId: string;
  participanteNombre: string;
  motivo: string;
  valorAnterior: EstadoParticipante;
  valorNuevo: EstadoParticipante;
  fechaHora: string;
}

export interface ResultadoClasificacionFila {
  participante: ParticipanteConcurso;
  puntajeRonda: number;
  calificacionesRecibidas: number;
  calificacionesEsperadas: number;
  estadoPropuesto: EstadoParticipante;
  enEmpateCritico: boolean;
  puestoProvisional?: number;
}

export interface EstadoConcurso {
  tituloEvento: string;
  rondaActual: 1 | 2 | 3;
  estadoOperativo: EstadoOperativoEvento;
  modoProyeccion: ModoProyeccion;
  indiceJuezSemblanza: number;
  mostrarPorcentajes: boolean; // RF-52
  revelarPalabraEnTurno: boolean; // OP-19 / RF-51
  turnoCompletadoActual: boolean;
  turnoActualId: string;
  participanteActivoId: string;
  palabraActivaId: string;
  ordenTurnosRonda: string[];
  indiceTurnoActual: number;
  esMuerteSubita: boolean; // RF-47
  participantesEmpatadosIds: string[];
  rondaCerrada: boolean;
  resultadosPublicadosRonda: 0 | 1 | 2 | 3;
  transcripcionSTT: string; // RF-54
  participantes: ParticipanteConcurso[];
  jueces: Juez[];
  bancoPalabras: PalabraConcurso[];
  rubrica: Rubrica;
  calificaciones: CalificacionJuez[];
  auditoria: RegistroAuditoria[];
  versionOptimista: number;
}

// Interfaz solicitada para lista de verificación operativa pre-turno
export interface Todo {
  id: string;
  texto: string;
  completado: boolean;
  categoria: 'Audio' | 'Jurado' | 'Proyección';
}