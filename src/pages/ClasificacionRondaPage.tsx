import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Flame,
  Send,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useConcurso } from '@/context/ConcursoContext';
import { publicarResultadosAxios } from '@/services/api';
import { EstadoParticipante, ResultadoClasificacionFila } from '@/types/concurso';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

export function ClasificacionRondaPage() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const { state, dispatch, clasificacionActual, estadisticasEliminacion } = useConcurso();

  const esAdmin = usuario?.rol === 'administrador';

  // Estado para modal de ajuste manual auditado (RF-50)
  const [filaAjuste, setFilaAjuste] = useState<ResultadoClasificacionFila | null>(null);
  const [nuevoEstadoManual, setNuevoEstadoManual] = useState<EstadoParticipante>('activo');
  const [motivoAjuste, setMotivoAjuste] = useState('');
  const [errorAjuste, setErrorAjuste] = useState('');

  // Estado para modal de confirmación y publicación (CU-11)
  const [modalPublicarAbierto, setModalPublicarAbierto] = useState(false);
  const [publicando, setPublicando] = useState(false);

  const filasEmpatadas = clasificacionActual.filter((f) => f.enEmpateCritico);
  const hayEmpateCritico = filasEmpatadas.length > 0;

  const qEliminados = Math.floor(estadisticasEliminacion.totalInicialN / 3);

  const abrirModalAjuste = (fila: ResultadoClasificacionFila) => {
    setFilaAjuste(fila);
    setNuevoEstadoManual(fila.participante.estado === 'eliminado' ? 'activo' : 'eliminado');
    setMotivoAjuste('');
    setErrorAjuste('');
  };

  const guardarAjusteManual = () => {
    if (!filaAjuste || !usuario) return;
    if (motivoAjuste.trim().length < 5) {
      setErrorAjuste('Debes registrar un motivo claro para la bitácora de auditoría (RF-50).');
      return;
    }

    dispatch({
      type: 'AJUSTAR_CLASIFICACION_MANUAL',
      payload: {
        participanteId: filaAjuste.participante.id,
        nuevoEstado: nuevoEstadoManual,
        motivo: motivoAjuste.trim(),
        actor: usuario.nombreCompleto,
        rol: usuario.rol,
      },
    });
    setFilaAjuste(null);
  };

  const activarMuerteSubita = () => {
    const palabraDesempate =
      state.bancoPalabras.find((p) => p.ronda === 'desempate') ?? state.bancoPalabras[0];
    dispatch({
      type: 'ACTIVAR_MUERTE_SUBITA',
      payload: {
        empatadosIds: filasEmpatadas.map((f) => f.participante.id),
        palabraId: palabraDesempate.id,
      },
    });
    if (esAdmin) {
      navigate('/admin/concurso/control');
    }
  };

  const confirmarYPublicarResultados = async () => {
    setPublicando(true);
    await publicarResultadosAxios(state.rondaActual, state.versionOptimista);
    dispatch({ type: 'CONFIRMAR_Y_PUBLICAR_RONDA' });
    setPublicando(false);
    setModalPublicarAbierto(false);
  };

  const avanzarSiguienteRonda = () => {
    dispatch({ type: 'AVANZAR_SIGUIENTE_RONDA' });
    navigate('/admin/concurso/control');
  };

  return (
    <div className="space-y-6">
      {/* Cabecera compartida Administrador / Juez (Pantalla 18) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tipo="info">
              Pantalla 18 · {esAdmin ? 'Clasificación y Cierre de Ronda' : 'Vista Previa del Jurado'}
            </Badge>
            <Badge tipo="advertencia">Ronda {state.rondaActual} de 3</Badge>
            <Badge tipo="neutro">
              Fórmula RF-46: N = {estadisticasEliminacion.totalInicialN} → q = ⌊N/3⌋ = {qEliminados}{' '}
              eliminados/ronda
            </Badge>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold">
            {state.rondaActual === 3
              ? 'Clasificación Final — Podio y 4.° Lugar'
              : `Clasificación Privada — Ronda ${state.rondaActual}`}
          </h1>
          <p className="text-sm text-[var(--app-text-muted)]">
            Vista privada antes de proyección pública. Las notas enviadas son inmutables (RF-49 /
            RF-50).
          </p>
        </div>

        {/* Controles exclusivos del Administrador para cierre, muerte súbita y publicación */}
        {esAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            {hayEmpateCritico && (
              <Button type="button" variant="danger" onClick={activarMuerteSubita}>
                <Flame className="h-4 w-4" />
                Activar Muerte Súbita ({filasEmpatadas.length} empatados)
              </Button>
            )}

            {state.resultadosPublicadosRonda < state.rondaActual ? (
              <Button
                type="button"
                disabled={hayEmpateCritico}
                onClick={() => setModalPublicarAbierto(true)}
              >
                <Send className="h-4 w-4" />
                Confirmar y publicar resultados
              </Button>
            ) : state.rondaActual < 3 ? (
              <Button type="button" onClick={avanzarSiguienteRonda}>
                Iniciar Ronda {state.rondaActual + 1}
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Badge tipo="exito">
                <Trophy className="h-4 w-4" />
                Podio y 4.° lugar publicados
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Alerta visual de Empate Crítico (RF-47) */}
      {hayEmpateCritico && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[#FADCD5] bg-[#FFD8BE] p-4 text-[#49273F]"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0" />
            <div>
              <h2 className="text-base font-extrabold">
                Desempate pendiente (Muerte Súbita) — Empate crítico detectado (RF-47)
              </h2>
              <p className="mt-1 text-sm">
                Los siguientes participantes empatan en la frontera de eliminación o puestos 1.° a
                4.°:{' '}
                <strong>
                  {filasEmpatadas
                    .map((f) => `${f.participante.apellidos} / ${f.participante.nombres}`)
                    .join(', ')}
                </strong>
                . No se puede publicar hasta resolver con palabras nuevas sin límite de tiempo.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tabla de clasificación consolidada */}
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--app-border)] bg-[#E1FDFE] dark:bg-[#3B283C] text-[#1B0C1A] dark:text-[#F8F7FF]">
                <th className="px-4 py-3.5 font-bold">Pos.</th>
                <th className="px-4 py-3.5 font-bold">Participante (Apellidos / Nombres)</th>
                <th className="px-4 py-3.5 font-bold">Escuela</th>
                <th className="px-4 py-3.5 font-bold">Notas</th>
                <th className="px-4 py-3.5 font-bold">Puntaje Total</th>
                <th className="px-4 py-3.5 font-bold">Estado</th>
                <th className="px-4 py-3.5 text-right font-bold">Ajuste previo (RF-50)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--app-border)]">
              {clasificacionActual.map((fila, index) => {
                const esEliminado = fila.participante.estado === 'eliminado';
                return (
                  <tr
                    key={fila.participante.id}
                    className={
                      fila.enEmpateCritico
                        ? 'bg-[#FFD8BE]/40 dark:bg-[#49273F]/40'
                        : index % 2 === 1
                          ? 'bg-[#F3EEF6]/50 dark:bg-[#1B0C1A]/40'
                          : ''
                    }
                  >
                    <td className="px-4 py-3.5 font-display text-base font-extrabold">
                      #{index + 1}
                    </td>
                    <td className="px-4 py-3.5 font-bold">
                      {fila.participante.apellidos} / {fila.participante.nombres}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--app-text-muted)]">
                      {fila.participante.escuela}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        tipo={
                          fila.calificacionesRecibidas === fila.calificacionesEsperadas
                            ? 'exito'
                            : 'advertencia'
                        }
                      >
                        {fila.calificacionesRecibidas}/{fila.calificacionesEsperadas} jueces
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 font-display text-lg font-extrabold text-[#6D3C52] dark:text-[#FADCD5]">
                      {fila.puntajeRonda} pts
                    </td>
                    <td className="px-4 py-3.5">
                      {fila.enEmpateCritico ? (
                        <Badge tipo="advertencia">Empate crítico</Badge>
                      ) : esEliminado ? (
                        <Badge tipo="error">Eliminado</Badge>
                      ) : state.rondaActual === 3 && index < 4 ? (
                        <Badge tipo="exito">
                          {index === 0
                            ? '1.er Lugar (Oro)'
                            : index === 1
                              ? '2.° Lugar (Plata)'
                              : index === 2
                                ? '3.er Lugar (Bronce)'
                                : '4.° Lugar (Constancia)'}
                        </Badge>
                      ) : (
                        <Badge tipo="exito">Clasifica</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={state.resultadosPublicadosRonda >= state.rondaActual}
                        onClick={() => abrirModalAjuste(fila)}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Ajustar estado
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Bitácora de auditoría de cambios manuales (RF-50) */}
      {state.auditoria.length > 0 && (
        <Card>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#6D3C52] dark:text-[#FADCD5]" />
            <h2 className="text-lg font-bold">Bitácora de Auditoría (AuditoriaEvento)</h2>
          </div>
          <ul className="mt-3 space-y-2 text-xs">
            {state.auditoria.map((reg) => (
              <li
                key={reg.id}
                className="rounded-[12px] border border-[var(--app-border)] bg-[var(--app-surface-alt)] p-3"
              >
                <p className="font-bold">
                  {reg.participanteNombre}: {reg.valorAnterior.toUpperCase()} →{' '}
                  {reg.valorNuevo.toUpperCase()}
                </p>
                <p className="mt-0.5 text-[var(--app-text-muted)]">
                  Actor: {reg.actor} ({reg.rol}) · Motivo: «{reg.motivo}» ·{' '}
                  {new Date(reg.fechaHora).toLocaleTimeString('es-MX')}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Modal de ajuste manual auditado (RF-50) */}
      <Modal
        abierto={Boolean(filaAjuste)}
        onCerrar={() => setFilaAjuste(null)}
        titulo="Ajuste manual de estado de clasificación"
        subtitulo="RF-50: Modifica el estado de pase o eliminación antes de publicar sin alterar las notas enviadas."
      >
        {filaAjuste && (
          <div className="space-y-4">
            <div className="rounded-[12px] bg-[#F3EEF6] dark:bg-[#1B0C1A] p-3 text-sm">
              <strong>Participante:</strong> {filaAjuste.participante.apellidos} /{' '}
              {filaAjuste.participante.nombres}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold">Nuevo estado</label>
              <select
                value={nuevoEstadoManual}
                onChange={(e) => setNuevoEstadoManual(e.target.value as EstadoParticipante)}
                className="min-h-[44px] w-full rounded-[12px] border border-[var(--app-input-border)] bg-[var(--app-surface)] px-3 text-sm"
              >
                <option value="activo">Clasifica / Permanece activo</option>
                <option value="eliminado">Eliminado en esta ronda</option>
                <option value="finalista">Finalista</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                Motivo obligatorio de auditoría
              </label>
              <textarea
                rows={3}
                value={motivoAjuste}
                onChange={(e) => setMotivoAjuste(e.target.value)}
                placeholder="Describe la justificación acordada por el jurado..."
                className="w-full rounded-[12px] border border-[var(--app-input-border)] bg-[var(--app-surface)] p-3 text-sm"
              />
              {errorAjuste && <p className="mt-1 text-xs font-semibold text-[#570210]">{errorAjuste}</p>}
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setFilaAjuste(null)}>
                Cancelar
              </Button>
              <Button type="button" onClick={guardarAjusteManual}>
                Registrar ajuste
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal confirmar y publicar resultados en Pantalla Pública 16:9 */}
      <Modal
        abierto={modalPublicarAbierto}
        onCerrar={() => setModalPublicarAbierto(false)}
        titulo="Confirmar y publicar resultados oficiales"
        subtitulo="La pantalla pública (/proyeccion) mostrará únicamente eliminados/finalistas aprobados, nunca calificaciones individuales."
      >
        <p className="text-sm text-[var(--app-text-secondary)]">
          ¿Confirmas que la clasificación de la <strong>Ronda {state.rondaActual}</strong> ha sido
          revisada y autorizada para proyección pública?
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => setModalPublicarAbierto(false)}>
            Revisar de nuevo
          </Button>
          <Button type="button" disabled={publicando} onClick={confirmarYPublicarResultados}>
            <CheckCircle2 className="h-4 w-4" />
            {publicando ? 'Publicando...' : 'Publicar ahora'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}