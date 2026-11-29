import { useState } from 'react';
import { Award, Maximize2, Minimize2, Sparkles, Trophy, Users } from 'lucide-react';
import { useConcurso } from '@/context/ConcursoContext';

export function ProyeccionPublicaPage() {
  const { state, participanteActivo, palabraActiva, estadisticasEliminacion } = useConcurso();
  const [pantallaCompleta, setPantallaCompleta] = useState(false);

  const alternarFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen().catch(() => undefined);
      setPantallaCompleta(true);
    } else {
      await document.exitFullscreen().catch(() => undefined);
      setPantallaCompleta(false);
    }
  };

  const juecesActivos = state.jueces.filter((j) => j.activo);
  const juezSemblanza = juecesActivos[state.indiceJuezSemblanza % Math.max(1, juecesActivos.length)];

  const eliminadosPublicados = state.participantes.filter((p) => p.estado === 'eliminado');
  const finalistasPublicados = state.participantes
    .filter((p) => p.estado === 'finalista' || p.puestoFinal)
    .sort((a, b) => (a.puestoFinal ?? 99) - (b.puestoFinal ?? 99));

  // Tema exclusivo 1H de Planeación 2: Alto contraste (#1B0C1A, #2D222F, #4B2138, #FADCD5, #F8F7FF)
  return (
    <div className="min-h-screen w-full bg-[#1B0C1A] text-[#F8F7FF] flex flex-col justify-between p-6 md:p-10 select-none">
      {/* Barra superior institucional de solo lectura */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#765D67] pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-[#4B2138] text-[#FADCD5]">
            <Sparkles className="h-7 w-7" />
          </span>
          <div>
            <p className="font-display text-xl md:text-2xl font-extrabold tracking-tight text-[#F8F7FF]">
              {state.tituloEvento}
            </p>
            <p className="text-sm font-medium text-[#D5C5C8]">
              Ronda {state.rondaActual} de 3
              {state.esMuerteSubita ? ' · Fase de Desempate (Muerte Súbita)' : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Métricas públicas opcionales (RF-52) */}
          {state.mostrarPorcentajes && (
            <div className="flex items-center gap-3 rounded-[16px] border border-[#765D67] bg-[#2D222F] px-4 py-2 text-sm">
              <div>
                <span className="text-[#D5C5C8]">Permanecen: </span>
                <strong className="font-display text-lg text-[#8BE8CB]">
                  {estadisticasEliminacion.porcentajePermanecen}%
                </strong>
              </div>
              <span className="text-[#765D67]">|</span>
              <div>
                <span className="text-[#D5C5C8]">Eliminados: </span>
                <strong className="font-display text-lg text-[#FADCD5]">
                  {estadisticasEliminacion.porcentajeEliminados}%
                </strong>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={alternarFullscreen}
            aria-label="Alternar pantalla completa"
            className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#765D67] bg-[#2D222F] text-[#FADCD5] hover:bg-[#4B2138]"
          >
            {pantallaCompleta ? (
              <Minimize2 className="h-5 w-5" />
            ) : (
              <Maximize2 className="h-5 w-5" />
            )}
          </button>
        </div>
      </header>

      {/* Cuerpo panorámico 16:9 según estado operativo (RF-51, RF-52) */}
      <main className="my-auto flex flex-1 items-center justify-center py-8">
        {/* 1. Estados intermedios «Dinámica» o «Pausa» (Cubren datos privados, sin cronómetro) */}
        {(state.estadoOperativo === 'dinamica' || state.estadoOperativo === 'pausa') && (
          <div className="w-full max-w-5xl rounded-[24px] border-2 border-[#765D67] bg-[#2D222F] p-12 text-center shadow-2xl">
            <span className="inline-block rounded-full bg-[#4B2138] px-6 py-2 text-lg font-bold uppercase tracking-widest text-[#FADCD5]">
              {state.estadoOperativo === 'dinamica'
                ? 'Intervalo entre rondas'
                : 'Interrupción operativa'}
            </span>
            <h1 className="projection-word mt-6 font-extrabold text-[#FADCD5]">
              {state.estadoOperativo === 'dinamica' ? 'Dinámica' : 'Pausa'}
            </h1>
            <p className="projection-label mt-4 text-[#D5C5C8]">
              {state.estadoOperativo === 'dinamica'
                ? 'Preparando la siguiente etapa del certamen institucional'
                : 'El concurso se reanudará en breve'}
            </p>
          </div>
        )}

        {/* 2. Modo Semblanzas de Jueces (RF-51 / CU-14 A-02) */}
        {state.estadoOperativo !== 'dinamica' &&
          state.estadoOperativo !== 'pausa' &&
          state.modoProyeccion === 'semblanzas' &&
          juezSemblanza && (
            <div className="w-full max-w-5xl rounded-[24px] border border-[#765D67] bg-[#2D222F] p-10 md:p-14">
              <div className="flex items-center gap-3 text-[#FADCD5]">
                <Users className="h-8 w-8" />
                <span className="projection-label font-bold uppercase tracking-wider">
                  Honorable Jurado Calificador
                </span>
              </div>
              <h1 className="projection-name mt-4 font-extrabold text-[#F8F7FF]">
                {juezSemblanza.nombre}
              </h1>
              <p className="mt-6 text-2xl md:text-3xl leading-relaxed text-[#D5C5C8]">
                {juezSemblanza.semblanza}
              </p>
            </div>
          )}

        {/* 3. Resultados Finales Publicados — Podio 1°, 2°, 3° y 4° Lugar (RF-51) */}
        {state.estadoOperativo === 'finalizado' && (
          <div className="w-full max-w-6xl space-y-8">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#4B2138] px-5 py-2 text-lg font-bold text-[#FADCD5]">
                <Trophy className="h-6 w-6" />
                Resultados Oficiales · Certamen Spelling Bee 2026
              </div>
              <h1 className="projection-name mt-3 font-extrabold text-[#F8F7FF]">
                Podio y Cuarto Lugar
              </h1>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {finalistasPublicados.slice(0, 4).map((fin, idx) => (
                <div
                  key={fin.id}
                  className={`rounded-[24px] border p-6 text-center ${
                    idx === 0
                      ? 'border-[#FADCD5] bg-[#4B2138]'
                      : 'border-[#765D67] bg-[#2D222F]'
                  }`}
                >
                  <span className="inline-block rounded-full bg-[#1B0C1A] px-4 py-1 text-base font-extrabold text-[#FADCD5]">
                    {idx === 0
                      ? '1.er Lugar'
                      : idx === 1
                        ? '2.° Lugar'
                        : idx === 2
                          ? '3.er Lugar'
                          : '4.° Lugar · Constancia'}
                  </span>
                  <h2 className="mt-4 font-display text-2xl md:text-3xl font-extrabold text-[#F8F7FF]">
                    {fin.apellidos}
                  </h2>
                  <p className="text-xl font-bold text-[#FADCD5]">{fin.nombres}</p>
                  <p className="mt-2 text-sm text-[#D5C5C8]">{fin.escuela}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Vista Principal: Turno Activo (Nunca muestra notas privadas ni ortografía antes de concluir el turno — RF-51) */}
        {state.estadoOperativo !== 'dinamica' &&
          state.estadoOperativo !== 'pausa' &&
          state.estadoOperativo !== 'finalizado' &&
          state.modoProyeccion !== 'semblanzas' && (
            <div className="w-full max-w-6xl space-y-8">
              <div className="rounded-[24px] border border-[#765D67] bg-[#2D222F] p-8 md:p-12 shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-[#4B2138] px-5 py-1.5 text-base md:text-lg font-bold uppercase tracking-wider text-[#FADCD5]">
                    Turno activo · Ronda {state.rondaActual}
                  </span>
                  <span className="text-base md:text-lg font-semibold text-[#D5C5C8]">
                    Categoría: {palabraActiva.categoria}
                  </span>
                </div>

                {/* Nombre en orden obligatorio: Apellido(s) / Nombre(s) / Escuela */}
                <h1 className="projection-name mt-6 font-extrabold text-[#F8F7FF]">
                  {participanteActivo.apellidos} / {participanteActivo.nombres}
                </h1>
                <p className="projection-label mt-2 font-medium text-[#D5C5C8]">
                  {participanteActivo.escuela}
                </p>

                {/* Bloque de palabra: oculta ortografía durante el deletreo activo (RF-51) */}
                <div className="mt-8 rounded-[20px] border border-[#765D67] bg-[#4B2138] p-6 md:p-8 text-center">
                  {state.turnoCompletadoActual ? (
                    <>
                      <p className="text-sm font-bold uppercase tracking-widest text-[#D5C5C8]">
                        Ortografía oficial de la palabra dictada
                      </p>
                      <p className="projection-word mt-2 font-extrabold tracking-wide text-[#FADCD5]">
                        {palabraActiva.ortografiaOficial}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="projection-label font-bold text-[#FADCD5]">
                        Deletreo en curso — Escucha con atención
                      </p>
                      <p className="mt-2 text-lg text-[#D5C5C8]">
                        La ortografía se mostrará al concluir la participación del turno.
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Lista de eliminados confirmados tras cierre de ronda (RF-51) */}
              {state.resultadosPublicadosRonda > 0 && eliminadosPublicados.length > 0 && (
                <div className="rounded-[20px] border border-[#765D67] bg-[#2D222F] p-6">
                  <div className="flex items-center gap-2 text-[#FADCD5]">
                    <Award className="h-6 w-6" />
                    <h2 className="font-display text-xl font-bold">
                      Participantes eliminados confirmados (Ronda{' '}
                      {state.resultadosPublicadosRonda})
                    </h2>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {eliminadosPublicados.map((el) => (
                      <span
                        key={el.id}
                        className="rounded-full border border-[#765D67] bg-[#1B0C1A] px-4 py-1.5 text-base font-medium text-[#D5C5C8]"
                      >
                        {el.apellidos} / {el.nombres} ({el.escuela})
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
      </main>

      <footer className="flex items-center justify-between border-t border-[#765D67] pt-3 text-xs md:text-sm text-[#D5C5C8]">
        <span>Proyección Institucional de Solo Lectura (16:9)</span>
        <span>NovaUniversitas · Departamento de Inglés</span>
      </footer>
    </div>
  );
}