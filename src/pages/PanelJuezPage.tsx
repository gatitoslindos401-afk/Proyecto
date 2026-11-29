import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  CloudOff,
  FileCheck2,
  Lock,
  RefreshCw,
  Send,
  Shield,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useConcurso } from '@/context/ConcursoContext';
import { CalificacionJuez, PuntajeEscala } from '@/types/concurso';
import { cifrarBorradorAESGCM, generarClaveIdempotencia } from '@/utils/cryptoDraft';
import { enviarCalificacionAxios } from '@/services/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

const ETIQUETAS_ESCALA: Record<PuntajeEscala, string> = {
  0: '0 · Deficiente',
  1: '1 · Regular',
  2: '2 · Bueno',
  3: '3 · Excelente',
};

export function PanelJuezPage() {
  const { usuario } = useAuth();
  const { state, dispatch, participanteActivo, palabraActiva } = useConcurso();

  const juezId = usuario?.juezId ?? 'juez-1';
  const juezInfo = state.jueces.find((j) => j.id === juezId);

  // Calificación ya registrada para este turno y este juez (aislada de otros jueces — RNF-14)
  const calificacionExistente = state.calificaciones.find(
    (c) => c.idTurno === state.turnoActualId && c.idJuez === juezId
  );

  const [puntos, setPuntos] = useState<Record<string, PuntajeEscala>>({});
  const [claveIdempotencia, setClaveIdempotencia] = useState<string>(() =>
    generarClaveIdempotencia()
  );
  const [simularSinRed, setSimularSinRed] = useState(false);
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);
  const [modalConfirmarAbierto, setModalConfirmarAbierto] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [mostrarTranscripcion, setMostrarTranscripcion] = useState(true);

  // Reiniciar estado local cuando cambia el turno activo
  useEffect(() => {
    if (calificacionExistente) {
      setPuntos(calificacionExistente.puntosPorCriterio);
      setClaveIdempotencia(calificacionExistente.claveIdempotencia);
    } else {
      setPuntos({});
      setClaveIdempotencia(generarClaveIdempotencia());
    }
    setErrorValidacion(null);
  }, [state.turnoActualId, calificacionExistente]);

  const criterios = state.rubrica.criterios;
  const todosPuntuados = criterios.every((c) => puntos[c.id] !== undefined);
  const totalCalculado = criterios.reduce((acc, c) => acc + (puntos[c.id] ?? 0), 0);
  const puntajeMaximo = criterios.length * 3;
  const estaEnviada = calificacionExistente?.estadoEnvio === 'enviada';
  const estaPendienteRed = calificacionExistente?.estadoEnvio === 'pendiente_sincronizacion';

  const seleccionarPuntaje = (criterioId: string, valor: PuntajeEscala) => {
    if (estaEnviada) return; // RF-49: inmutable una vez enviada
    setErrorValidacion(null);
    setPuntos((prev) => ({ ...prev, [criterioId]: valor }));
  };

  // Validar que no falte ningún rubro antes de abrir vista previa definitiva (CU-09)
  const abrirVistaPreviaDefinitiva = () => {
    const faltante = criterios.find((c) => puntos[c.id] === undefined);
    if (faltante) {
      setErrorValidacion(`Falta asignar puntaje (0 a 3) en el rubro: «${faltante.nombre}».`);
      return;
    }
    setErrorValidacion(null);
    setModalConfirmarAbierto(true);
  };

  // RF-49: Cifrar borrador AES-GCM + UUID idempotencia + envío resiliente
  const confirmarYTransmitir = async () => {
    setEnviando(true);
    const payloadBase: CalificacionJuez = {
      id: `cal-${state.turnoActualId}-${juezId}`,
      idTurno: state.turnoActualId,
      ronda: state.rondaActual,
      esMuerteSubita: state.esMuerteSubita,
      idParticipante: participanteActivo.id,
      idJuez: juezId,
      puntosPorCriterio: puntos,
      total: totalCalculado,
      estadoEnvio: 'pendiente_sincronizacion',
      claveIdempotencia,
    };

    const cifrado = await cifrarBorradorAESGCM(payloadBase);
    const respuesta = await enviarCalificacionAxios(
      { ...payloadBase, borradorCifrado: cifrado },
      simularSinRed
    );

    dispatch({
      type: 'REGISTRAR_CALIFICACION',
      payload: {
        ...payloadBase,
        borradorCifrado: cifrado,
        estadoEnvio: respuesta.confirmada ? 'enviada' : 'pendiente_sincronizacion',
        enviadoEn: respuesta.confirmada ? new Date().toISOString() : undefined,
      },
    });

    setEnviando(false);
    setModalConfirmarAbierto(false);
  };

  return (
    <div className="space-y-6">
      {/* Cabecera privada del Juez (Sin notas de otros jueces — RNF-14) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tipo="info">Pantalla 20 · Panel Privado del Juez</Badge>
            <Badge tipo="advertencia">Ronda {state.rondaActual} de 3</Badge>
            {estaEnviada && (
              <Badge tipo="exito">
                <Lock className="h-3.5 w-3.5" />
                Estado: Enviada (Inmutable)
              </Badge>
            )}
            {estaPendienteRed && (
              <Badge tipo="advertencia">
                <CloudOff className="h-3.5 w-3.5" />
                Pendiente de sincronización
              </Badge>
            )}
          </div>
          <h1 className="mt-2 text-3xl font-extrabold">
            Evaluación de turno · {juezInfo?.nombre ?? usuario?.nombreCompleto}
          </h1>
          <p className="text-sm text-[var(--app-text-muted)]">
            Panel independiente cifrado. Tus calificaciones son estrictamente privadas (RNF-14).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Simulador de contingencia de red para probar RF-49 */}
          <Button
            type="button"
            variant={simularSinRed ? 'danger' : 'outline'}
            size="sm"
            onClick={() => setSimularSinRed((prev) => !prev)}
          >
            {simularSinRed ? (
              <>
                <WifiOff className="h-4 w-4" />
                Red simulada: Sin conexión
              </>
            ) : (
              <>
                <Wifi className="h-4 w-4" />
                Red: En línea
              </>
            )}
          </Button>

          <Link to="/juez/clasificacion">
            <Button type="button" variant="outline" size="sm">
              <Award className="h-4 w-4" />
              Revisar clasificación
            </Button>
          </Link>
        </div>
      </div>

      {/* Aviso de reintento si quedó pendiente por falla de red (RF-49 / CU-09 E-02) */}
      {estaPendienteRed && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#FADCD5] bg-[#FFD8BE] p-4 text-[#49273F]"
        >
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <CloudOff className="h-5 w-5 shrink-0" />
            <span>
              Borrador cifrado (AES-GCM) conservado localmente con clave UUID{' '}
              <code className="font-mono text-xs">{claveIdempotencia.slice(0, 12)}...</code>.
              Restablece la red y reintenta sin duplicar registros.
            </span>
          </div>
          <Button type="button" size="sm" onClick={confirmarYTransmitir} disabled={enviando}>
            <RefreshCw className="h-4 w-4" />
            Reenviar calificación
          </Button>
        </div>
      )}

      {/* Ficha del Participante y Palabra Oficial (RF-48) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card destacada className="space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#6D3C52] dark:text-[#FADCD5]">
              Participante en turno
            </span>
            <h2 className="mt-1 text-2xl font-extrabold">
              {participanteActivo.apellidos} / {participanteActivo.nombres}
            </h2>
            <p className="text-sm text-[var(--app-text-muted)]">{participanteActivo.escuela}</p>
          </div>

          <div className="rounded-[12px] border border-[var(--app-border)] bg-[var(--app-surface)] p-4">
            <span className="text-xs font-semibold text-[var(--app-text-muted)]">
              Ortografía oficial asignada
            </span>
            <p className="font-display mt-0.5 text-3xl font-extrabold tracking-wider text-[#6D3C52] dark:text-[#FADCD5]">
              {palabraActiva.ortografiaOficial}
            </p>
            <p className="mt-2 text-xs text-[var(--app-text-secondary)]">
              <strong>Variantes aceptadas:</strong>{' '}
              {palabraActiva.variantesAceptadas.join(', ')}
            </p>
            <p className="mt-1 text-xs text-[var(--app-text-muted)]">
              <strong>Definición:</strong> {palabraActiva.definicion}
            </p>
          </div>

          {/* Transcripción automática referencial STT (RF-54) */}
          <div className="rounded-[12px] border border-[#8097B7] bg-[#E1FDFE] p-3.5 text-[#211828]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase">Transcripción STT (Apoyo)</span>
              <button
                type="button"
                onClick={() => setMostrarTranscripcion((prev) => !prev)}
                className="text-xs font-bold underline"
              >
                {mostrarTranscripcion ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            {mostrarTranscripcion && (
              <>
                <p className="mt-1.5 font-mono text-sm font-bold">{state.transcripcionSTT}</p>
                <p className="mt-1.5 text-[11px] leading-snug">
                  Transcripción automática de apoyo — Referencial, puede contener errores y no
                  sustituye el criterio del juez (RF-54).
                </p>
              </>
            )}
          </div>
        </Card>

        {/* Rúbrica Institucional Interactiva 0 a 3 (RF-43, RF-48) */}
        <Card className="lg:col-span-2 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--app-border)] pb-3">
            <div>
              <h2 className="text-xl font-bold">{state.rubrica.nombre}</h2>
              <p className="text-xs text-[var(--app-text-muted)]">
                Selecciona una puntuación entera (0 a 3) por cada criterio evaluado.
              </p>
            </div>
            <Badge tipo={todosPuntuados ? 'exito' : 'neutro'}>
              Suma actual: {totalCalculado} / {puntajeMaximo} pts
            </Badge>
          </div>

          {errorValidacion && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[12px] border border-[#DB7F8E] bg-[#FFDBDA] p-3 text-sm font-semibold text-[#570210]"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{errorValidacion}</span>
            </div>
          )}

          <div className="space-y-5">
            {criterios.map((criterio) => {
              const valorSeleccionado = puntos[criterio.id];
              const descripciones: Record<PuntajeEscala, string> = {
                0: criterio.desc0,
                1: criterio.desc1,
                2: criterio.desc2,
                3: criterio.desc3,
              };

              return (
                <div
                  key={criterio.id}
                  className="rounded-[16px] border border-[var(--app-border)] bg-[var(--app-surface-alt)]/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold">{criterio.nombre}</h3>
                    <span className="text-xs font-bold text-[#6D3C52] dark:text-[#FADCD5]">
                      {valorSeleccionado !== undefined
                        ? `Seleccionado: ${valorSeleccionado} pts`
                        : 'Pendiente de puntuar'}
                    </span>
                  </div>

                  {/* Botones táctiles 0, 1, 2, 3 (>= 44px de alto) */}
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {([0, 1, 2, 3] as PuntajeEscala[]).map((valor) => {
                      const activo = valorSeleccionado === valor;
                      return (
                        <button
                          key={valor}
                          type="button"
                          disabled={estaEnviada}
                          onClick={() => seleccionarPuntaje(criterio.id, valor)}
                          className={`min-h-[48px] cursor-pointer rounded-[12px] border px-3 py-2 text-center text-sm font-bold transition-all disabled:cursor-not-allowed ${
                            activo
                              ? 'border-[#6D3C52] bg-[#6D3C52] text-[#F8F7FF] shadow-sm'
                              : 'border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-text)] hover:border-[#9381FF]'
                          }`}
                        >
                          {ETIQUETAS_ESCALA[valor]}
                        </button>
                      );
                    })}
                  </div>

                  {/* Descripción del nivel seleccionado */}
                  {valorSeleccionado !== undefined && (
                    <p className="mt-2.5 rounded-[10px] bg-[var(--app-surface)] px-3 py-2 text-xs text-[var(--app-text-secondary)]">
                      {descripciones[valorSeleccionado]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Barra inferior de resumen y envío definitivo */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--app-border)] pt-4">
            <div className="flex items-center gap-2 text-xs text-[var(--app-text-muted)]">
              <Shield className="h-4 w-4 text-[#6D3C52] dark:text-[#FADCD5]" />
              <span>Cifrado AES-GCM · Clave idempotencia: {claveIdempotencia.slice(0, 8)}</span>
            </div>

            {estaEnviada ? (
              <Badge tipo="exito" className="px-4 py-2 text-sm">
                <CheckCircle2 className="h-4 w-4" />
                Calificación enviada y bloqueada ({calificacionExistente.total} pts)
              </Badge>
            ) : (
              <Button type="button" onClick={abrirVistaPreviaDefinitiva}>
                <FileCheck2 className="h-4 w-4" />
                Revisar vista previa y enviar ({totalCalculado} pts)
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Modal de vista previa y confirmación de envío definitivo (RF-49 / CU-09) */}
      <Modal
        abierto={modalConfirmarAbierto}
        onCerrar={() => setModalConfirmarAbierto(false)}
        titulo="Confirmar envío definitivo de calificación"
        subtitulo="Regla RF-49: Una vez confirmada y recibida por el servidor, esta calificación será definitiva e inmodificable."
      >
        <div className="space-y-3">
          <div className="rounded-[12px] bg-[#F3EEF6] dark:bg-[#1B0C1A] p-3.5 text-sm">
            <p>
              <strong>Participante:</strong> {participanteActivo.apellidos} /{' '}
              {participanteActivo.nombres}
            </p>
            <p>
              <strong>Palabra:</strong> {palabraActiva.ortografiaOficial}
            </p>
          </div>

          <ul className="divide-y divide-[var(--app-border)] rounded-[12px] border border-[var(--app-border)] px-3.5">
            {criterios.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-2.5 text-sm">
                <span>{c.nombre}</span>
                <span className="font-bold">{puntos[c.id]} pts</span>
              </li>
            ))}
            <li className="flex items-center justify-between py-3 text-base font-extrabold text-[#6D3C52] dark:text-[#FADCD5]">
              <span>Puntaje total a registrar</span>
              <span>
                {totalCalculado} / {puntajeMaximo} pts
              </span>
            </li>
          </ul>

          <div className="mt-5 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalConfirmarAbierto(false)}
            >
              Corregir valores
            </Button>
            <Button type="button" disabled={enviando} onClick={confirmarYTransmitir}>
              <Send className="h-4 w-4" />
              {enviando ? 'Transmitiendo...' : 'Confirmar envío definitivo'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}