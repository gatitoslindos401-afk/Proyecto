import { useState } from 'react';
import { useLoaderData, useNavigate } from 'react-router';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mic,
  PauseCircle,
  Percent,
  Play,
  RefreshCw,
  Repeat,
  SkipForward,
  Sparkles,
  Users,
  Volume2,
} from 'lucide-react';
import { useConcurso } from '@/context/ConcursoContext';
import {
  anunciarTurnoInstitucional,
  reproducirAclaracion,
} from '@/utils/speechService';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ProtocoloChecklist } from '@/components/concurso/ProtocoloChecklist';

export function ControlConcursoPage() {
  const loaderInfo = useLoaderData() as { fechaServidor: string };
  const navigate = useNavigate();
  const {
    state,
    dispatch,
    participanteActivo,
    palabraActiva,
    notasFaltantesRonda,
    estadisticasEliminacion,
  } = useConcurso();

  const [avisoAudio, setAvisoAudio] = useState<string | null>(null);
  const [errorAudio, setErrorAudio] = useState<string | null>(null);
  const [modalFaltantesAbierto, setModalFaltantesAbierto] = useState(false);

  // RF-44: Locución institucional "[Nombre y Apellido], tu palabra es [Palabra]"
  const manejarAnunciarTurno = async () => {
    setErrorAudio(null);
    setAvisoAudio(
      `Anunciando turno: «${participanteActivo.nombres} ${participanteActivo.apellidos}, tu palabra es ${palabraActiva.ortografiaOficial}»`
    );
    dispatch({ type: 'CAMBIAR_ESTADO_OPERATIVO', payload: 'turno_activo' });

    const res = await anunciarTurnoInstitucional(
      `${participanteActivo.nombres} ${participanteActivo.apellidos}`,
      palabraActiva.ortografiaOficial,
      palabraActiva.marcaHomonimo,
      palabraActiva.definicion
    );

    if (!res.ok && res.mensajeError) {
      setErrorAudio(res.mensajeError);
    }
  };

  // RF-45: Solicitudes de repetición y aclaración
  const manejarAclaracion = async (
    tipo: 'repetir' | 'definicion' | 'oracion' | 'categoria' | 'origen' | 'alterna'
  ) => {
    setErrorAudio(null);
    const mapaTexto: Record<typeof tipo, string | undefined> = {
      repetir: palabraActiva.ortografiaOficial,
      definicion: palabraActiva.definicion,
      oracion: palabraActiva.oracion,
      categoria: palabraActiva.categoriaGramatical,
      origen: palabraActiva.idiomaOrigen,
      alterna: palabraActiva.pronunciacionAlterna,
    };

    const contenido = mapaTexto[tipo];
    if (!contenido) {
      setAvisoAudio('Dato no disponible en la ficha oficial de esta palabra (RF-45 / OP-09).');
      return;
    }

    setAvisoAudio(`Locución de aclaración (${tipo}): ${contenido}`);
    const res = await reproducirAclaracion(contenido, 'en-US');
    if (!res.ok && res.mensajeError) {
      setErrorAudio(res.mensajeError);
    }
  };

  // RF-46: Validar que todos los jueces enviaron sus calificaciones antes de cerrar ronda
  const intentarCerrarRonda = () => {
    if (notasFaltantesRonda.length > 0) {
      setModalFaltantesAbierto(true);
      return;
    }
    dispatch({ type: 'CERRAR_RONDA_Y_EVALUAR' });
    navigate('/admin/concurso/clasificacion');
  };

  return (
    <div className="space-y-6">
      {/* Encabezado operativo (Sin cronómetro ni cuenta regresiva — RNF-15) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tipo="info">Pantalla 17 · Panel de Control</Badge>
            <Badge tipo={state.esMuerteSubita ? 'error' : 'advertencia'}>
              {state.esMuerteSubita
                ? `Muerte Súbita · Ronda ${state.rondaActual}`
                : `Ronda ${state.rondaActual} de 3`}
            </Badge>
            <Badge
              tipo={
                state.estadoOperativo === 'turno_activo'
                  ? 'exito'
                  : state.estadoOperativo === 'pausa'
                    ? 'error'
                    : 'advertencia'
              }
            >
              Estado: {state.estadoOperativo.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold text-[var(--app-text)]">
            Control del concurso en vivo
          </h1>
          <p className="text-sm text-[var(--app-text-muted)]">
            Diseño anti-estrés sin límites de tiempo por turno · Sincronizado: {loaderInfo.fechaServidor}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => dispatch({ type: 'REINICIAR_SIMULACION' })}
          >
            <RefreshCw className="h-4 w-4" />
            Reiniciar demo
          </Button>
          <Button type="button" variant="primary" onClick={intentarCerrarRonda}>
            <Lock className="h-4 w-4" />
            Cerrar ronda {state.rondaActual}
          </Button>
        </div>
      </div>

      {/* Manejo explícito de autoplay bloqueado (RF-57) */}
      {errorAudio && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#DB7F8E] bg-[#FFDBDA] p-4 text-[#570210]"
        >
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{errorAudio}</span>
          </div>
          <Button type="button" size="sm" onClick={manejarAnunciarTurno}>
            <Volume2 className="h-4 w-4" />
            Activar audio / Reintentar
          </Button>
        </div>
      )}

      {avisoAudio && !errorAudio && (
        <div className="flex items-center gap-2.5 rounded-[12px] border border-[#8097B7] bg-[#E1FDFE] px-4 py-3 text-sm font-medium text-[#211828]">
          <Volume2 className="h-4 w-4 shrink-0" />
          <span>{avisoAudio}</span>
        </div>
      )}

      {/* Grid principal: Turno Activo + Controles de Proyección y Estados */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Columna 1-2: Participante en Turno y Locución IA */}
        <Card destacada className="lg:col-span-2 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--app-border)] pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#6D3C52] dark:text-[#FADCD5]">
                Participante en turno ({state.indiceTurnoActual + 1} de{' '}
                {state.esMuerteSubita
                  ? state.participantesEmpatadosIds.length
                  : state.ordenTurnosRonda.length}
                )
              </span>
              {/* Formato obligatorio RF-41 / RF-51: Apellido(s) / Nombre(s) / Escuela */}
              <h2 className="mt-1 text-2xl font-extrabold text-[var(--app-text)]">
                {participanteActivo.apellidos} / {participanteActivo.nombres}
              </h2>
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">
                {participanteActivo.escuela}
              </p>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <Badge tipo={participanteActivo.consentimientoAudio ? 'exito' : 'neutro'}>
                <Mic className="h-3.5 w-3.5" />
                {participanteActivo.consentimientoAudio
                  ? 'Grabación autorizada (RF-55)'
                  : 'Sin consentimiento de audio'}
              </Badge>
              {palabraActiva.marcaHomonimo && (
                <Badge tipo="advertencia">Homónimo · Leer definición obligatoria</Badge>
              )}
            </div>
          </div>

          {/* Ficha de palabra activa */}
          <div className="rounded-[16px] border border-[var(--app-border)] bg-[var(--app-surface)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[var(--app-text-muted)]">
                  Palabra asignada ({palabraActiva.categoria})
                </span>
                <p className="font-display text-3xl font-extrabold tracking-wide text-[#6D3C52] dark:text-[#FADCD5]">
                  {palabraActiva.ortografiaOficial}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={manejarAnunciarTurno}>
                  <Volume2 className="h-4 w-4" />
                  Anunciar turno (TTS)
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => dispatch({ type: 'SIGUIENTE_TURNO' })}
                >
                  <SkipForward className="h-4 w-4" />
                  Siguiente turno
                </Button>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              <p>
                <strong className="text-[var(--app-text-secondary)]">Definición:</strong>{' '}
                {palabraActiva.definicion}
              </p>
              <p>
                <strong className="text-[var(--app-text-secondary)]">Origen / Categoría:</strong>{' '}
                {palabraActiva.idiomaOrigen} · {palabraActiva.categoriaGramatical}
              </p>
              <p className="sm:col-span-2">
                <strong className="text-[var(--app-text-secondary)]">Oración de ejemplo:</strong>{' '}
                «{palabraActiva.oracion}»
              </p>
            </div>

            {/* Controles de repetición y aclaración (RF-45) */}
            <div className="mt-4 border-t border-[var(--app-border)] pt-3">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--app-text-muted)]">
                Solicitudes de aclaración y repetición (RF-45)
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => manejarAclaracion('repetir')}
                >
                  <Repeat className="h-3.5 w-3.5" />
                  Repetir palabra
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => manejarAclaracion('definicion')}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Definición
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => manejarAclaracion('oracion')}
                >
                  Oración de ejemplo
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => manejarAclaracion('categoria')}
                >
                  Categoría gramatical
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => manejarAclaracion('origen')}
                >
                  Idioma de origen
                </Button>
              </div>
            </div>
          </div>

          {/* Estado de calificaciones de los jueces en el turno actual */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--app-text-muted)]">
              Estado de evaluación del jurado (Turno actual)
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {state.jueces
                .filter((j) => j.activo)
                .map((juez) => {
                  const nota = state.calificaciones.find(
                    (c) =>
                      c.idTurno === state.turnoActualId &&
                      c.idJuez === juez.id &&
                      c.estadoEnvio === 'enviada'
                  );
                  return (
                    <div
                      key={juez.id}
                      className="flex items-center justify-between rounded-[12px] border border-[var(--app-border)] bg-[var(--app-surface)] p-3"
                    >
                      <span className="text-sm font-semibold">{juez.nombre}</span>
                      {nota ? (
                        <Badge tipo="exito">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Enviada
                        </Badge>
                      ) : (
                        <Badge tipo="advertencia">Pendiente</Badge>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </Card>

        {/* Columna 3: Estados de Proyección Pública (Dinámica, Pausa, Porcentajes, Semblanzas) */}
        <Card className="space-y-4">
          <h2 className="text-xl font-bold">Control de Pantalla Pública 16:9</h2>
          <p className="text-xs text-[var(--app-text-muted)]">
            Cambia la vista proyectada al público en tiempo real (RF-51, RF-52).
          </p>

          <div className="space-y-2.5">
            <Button
              type="button"
              variant={state.estadoOperativo === 'turno_activo' ? 'primary' : 'outline'}
              className="w-full justify-start"
              onClick={() => {
                dispatch({ type: 'CAMBIAR_MODO_PROYECCION', payload: 'automatico' });
                dispatch({ type: 'CAMBIAR_ESTADO_OPERATIVO', payload: 'turno_activo' });
              }}
            >
              <Play className="h-4 w-4" />
              Mostrar Turno Activo
            </Button>

            <Button
              type="button"
              variant={state.estadoOperativo === 'dinamica' ? 'primary' : 'outline'}
              className="w-full justify-start"
              onClick={() =>
                dispatch({ type: 'CAMBIAR_ESTADO_OPERATIVO', payload: 'dinamica' })
              }
            >
              <Sparkles className="h-4 w-4" />
              Activar «Dinámica» (Entre rondas)
            </Button>

            <Button
              type="button"
              variant={state.estadoOperativo === 'pausa' ? 'danger' : 'outline'}
              className="w-full justify-start"
              onClick={() => dispatch({ type: 'CAMBIAR_ESTADO_OPERATIVO', payload: 'pausa' })}
            >
              <PauseCircle className="h-4 w-4" />
              Activar «Pausa» (Interrupción)
            </Button>

            <Button
              type="button"
              variant={state.modoProyeccion === 'semblanzas' ? 'secondary' : 'outline'}
              className="w-full justify-start"
              onClick={() => {
                dispatch({
                  type: 'CAMBIAR_MODO_PROYECCION',
                  payload: state.modoProyeccion === 'semblanzas' ? 'automatico' : 'semblanzas',
                });
              }}
            >
              <Users className="h-4 w-4" />
              Proyectar Semblanzas de Jueces
            </Button>

            {state.modoProyeccion === 'semblanzas' && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => dispatch({ type: 'SIGUIENTE_SEMBLANZA_JUEZ' })}
              >
                Siguiente semblanza de juez
              </Button>
            )}
          </div>

          <div className="border-t border-[var(--app-border)] pt-4 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--app-text-muted)]">
              Opciones de visibilidad pública
            </p>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full justify-between"
              onClick={() => dispatch({ type: 'ALTERNAR_PORCENTAJES' })}
            >
              <span className="flex items-center gap-2">
                <Percent className="h-4 w-4" />
                Porcentajes (RF-52)
              </span>
              <Badge tipo={state.mostrarPorcentajes ? 'exito' : 'neutro'}>
                {state.mostrarPorcentajes ? 'Visible' : 'Oculto'}
              </Badge>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full justify-between"
              onClick={() =>
                dispatch({
                  type: 'MARCAR_TURNO_CONCLUIDO',
                  payload: !state.turnoCompletadoActual,
                })
              }
            >
              <span className="flex items-center gap-2">
                {state.turnoCompletadoActual ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
                Estado deletreo del turno
              </span>
              <Badge tipo={state.turnoCompletadoActual ? 'exito' : 'advertencia'}>
                {state.turnoCompletadoActual ? 'Concluido' : 'En curso'}
              </Badge>
            </Button>

            <div className="rounded-[12px] bg-[#F3EEF6] dark:bg-[#1B0C1A] p-3 text-xs">
              <p className="font-semibold">
                Avance global (N = {estadisticasEliminacion.totalInicialN}):
              </p>
              <p className="mt-1 text-[var(--app-text-muted)]">
                Permanecen: <strong>{estadisticasEliminacion.porcentajePermanecen}%</strong> ·
                Eliminados: <strong>{estadisticasEliminacion.porcentajeEliminados}%</strong>
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Lista de turnos de la ronda y checklist operativo */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="text-lg font-bold">Orden de participación — Ronda {state.rondaActual}</h3>
          <p className="mt-1 text-xs text-[var(--app-text-muted)]">
            Selecciona cualquier participante activo para habilitar su turno de evaluación.
          </p>

          <ul className="mt-4 space-y-2">
            {state.participantes
              .filter((p) => p.estado !== 'eliminado')
              .map((part, index) => {
                const esActivo = part.id === participanteActivo.id;
                const palabraCorrespondiente =
                  state.bancoPalabras.filter((w) => w.ronda === state.rondaActual)[
                    index % Math.max(1, state.bancoPalabras.filter((w) => w.ronda === state.rondaActual).length)
                  ] ?? state.bancoPalabras[0];

                return (
                  <li
                    key={part.id}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-[12px] border p-3 ${
                      esActivo
                        ? 'border-[#9381FF] bg-[#F3EEF6] dark:bg-[#3B283C]'
                        : 'border-[var(--app-border)]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold">
                        {index + 1}. {part.apellidos} / {part.nombres}
                      </p>
                      <p className="text-xs text-[var(--app-text-muted)]">{part.escuela}</p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={esActivo ? 'primary' : 'outline'}
                      onClick={() =>
                        dispatch({
                          type: 'SELECCIONAR_TURNO',
                          payload: {
                            participanteId: part.id,
                            palabraId: palabraCorrespondiente.id,
                          },
                        })
                      }
                    >
                      {esActivo ? 'En turno activo' : 'Habilitar turno'}
                    </Button>
                  </li>
                );
              })}
          </ul>
        </Card>

        {/* Componente con useState, inputs controlados, onKeyDown, onCheckedChange e interfaz Todo */}
        <ProtocoloChecklist />
      </div>

      {/* Modal de bloqueo de cierre de ronda por calificaciones faltantes (RF-46 / CU-11 E-01) */}
      <Modal
        abierto={modalFaltantesAbierto}
        onCerrar={() => setModalFaltantesAbierto(false)}
        titulo="No es posible cerrar la ronda todavía"
        subtitulo="Regla RF-46: Todos los jueces activos deben enviar su calificación definitiva para cada participante antes del cierre."
      >
        <div className="max-h-60 space-y-2 overflow-y-auto rounded-[12px] border border-[#DB7F8E] bg-[#FFDBDA]/60 p-3">
          {notasFaltantesRonda.map((item, idx) => (
            <div
              key={`${item.participante.id}-${item.juez}-${idx}`}
              className="flex items-center justify-between text-xs font-medium text-[#570210]"
            >
              <span>
                {item.participante.apellidos} / {item.participante.nombres}
              </span>
              <span className="font-bold">Falta: {item.juez}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-end">
          <Button type="button" onClick={() => setModalFaltantesAbierto(false)}>
            Entendido
          </Button>
        </div>
      </Modal>
    </div>
  );
}