import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Form, Link, useActionData, useLoaderData, useNavigation } from 'react-router'
import { Check, ChevronLeft, Eraser, Play, RotateCcw, Timer, Volume2, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { EncabezadoPagina } from '@/components/EncabezadoPagina'
import { EscuchateDialog } from '@/components/EscuchateDialog'
import { useProgress } from '@/context/ProgressContext'
import { useCronometro } from '@/hooks/useCronometro'
import { hablar } from '@/lib/audio'
import { formatoTiempo, mezclar } from '@/lib/progreso'
import type { practicaLoader, ResultadoPractica } from '@/routes/alumno'
import type { Palabra } from '@/types'

type Datos = Awaited<ReturnType<typeof practicaLoader>>

// Pantalla 10. Práctica de palabra
export default function PracticaPage() {
  const { palabra, siguiente, indice, total } = useLoaderData() as Datos
  // key: al cambiar de palabra se reinicia todo el estado de la práctica
  return <PracticaContenido key={palabra.id} palabra={palabra} siguiente={siguiente} indice={indice} total={total} />
}

interface Props {
  palabra: Palabra
  siguiente: Palabra | null
  indice: number
  total: number
}

const BARRAS = [10, 22, 14, 30, 18, 36, 12, 26, 32, 16, 28, 20, 34, 12, 24, 30, 14, 22, 18, 28]

function PracticaContenido({ palabra, siguiente, indice, total }: Props) {
  const resultado = useActionData() as ResultadoPractica | undefined
  const navegacion = useNavigation()
  const { intentos, registrarIntento } = useProgress()

  const [fichas] = useState(() => mezclar(palabra.texto))
  const [usadas, setUsadas] = useState<number[]>([])
  const [oracion, setOracion] = useState('')
  const [resultadoAbierto, setResultadoAbierto] = useState(false)
  const { segundos, reiniciar } = useCronometro(!resultadoAbierto)
  const procesado = useRef<string | null>(null)

  // Estado derivado
  const armado = usadas.map((i) => fichas[i]).join('')
  const listo = armado.length === palabra.texto.length && oracion.trim().length > 0
  const intentosDePalabra = intentos.filter((i) => i.palabraId === palabra.id).length

  // Cuando la action responde: se guarda el intento y se abre el modal de resultado
  useEffect(() => {
    if (!resultado || procesado.current === resultado.intento.id) return
    procesado.current = resultado.intento.id
    registrarIntento(resultado.intento)
    setResultadoAbierto(true)
  }, [resultado, registrarIntento])

  function agregarFicha(posicion: number) {
    if (usadas.includes(posicion)) return
    setUsadas((actuales) => [...actuales, posicion])
  }

  function borrarUltima() {
    setUsadas((actuales) => actuales.slice(0, -1))
  }

  function alPresionarTecla(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Backspace') {
      e.preventDefault()
      borrarUltima()
    }
  }

  function reintentar() {
    setUsadas([])
    setOracion('')
    reiniciar()
    setResultadoAbierto(false)
  }

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Práctica de palabra">
        <div className="flex items-center gap-2 rounded-2xl border border-[#b8b8ff] bg-muted px-5 py-2 font-display text-3xl font-bold text-brand">
          <Timer className="size-6" /> {formatoTiempo(segundos)}
        </div>
      </EncabezadoPagina>

      <Link to={`/alumno/niveles/${palabra.nivelId}`} className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
        <ChevronLeft className="size-4" /> Nivel · Palabra {indice} de {total}
      </Link>

      {/* Reproductor de audio */}
      <Card className="flex flex-wrap items-center gap-5">
        <button
          type="button"
          onClick={() => hablar(palabra.texto)}
          aria-label="Escuchar palabra"
          className="flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground hover:opacity-90"
        >
          <Play className="size-6" />
        </button>
        <div className="flex h-10 flex-1 items-center gap-1" aria-hidden="true">
          {BARRAS.map((alto, i) => (
            <span key={i} className="w-1.5 rounded-full bg-bar" style={{ height: alto }} />
          ))}
        </div>
        <div className="flex flex-col gap-1">
          <Button variant="soft" size="sm" onClick={() => hablar(palabra.texto)}>
            <Volume2 className="size-4" /> Escuchar palabra
          </Button>
          <Button variant="ghost" size="sm" onClick={() => hablar(palabra.texto, 0.45)}>
            Repetir lento
          </Button>
        </div>
      </Card>
      {palabra.pista && <p className="text-sm text-muted-foreground">Pista: {palabra.pista}</p>}

      <Form method="post" className="space-y-6">
        <input type="hidden" name="armado" value={armado} />
        <input type="hidden" name="tiempo" value={segundos} />

        {/* Fichas de letras */}
        <div className="space-y-2" onKeyDown={alPresionarTecla} role="group" aria-label="Fichas de letras" tabIndex={0}>
          <p className="text-sm font-semibold text-muted-foreground">Deletrea la palabra con las fichas</p>
          <div className="flex flex-wrap gap-2">
            {palabra.texto.split('').map((_, i) => (
              <span
                key={i}
                className="flex size-12 items-center justify-center rounded-xl border-2 border-dashed border-input bg-card font-display text-2xl font-bold uppercase text-brand"
              >
                {armado[i] ?? ''}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {fichas.map((letra, i) => (
              <button
                key={i}
                type="button"
                disabled={usadas.includes(i)}
                onClick={() => agregarFicha(i)}
                className="flex size-14 cursor-pointer items-center justify-center rounded-xl border-2 border-[#b8b8ff] bg-card font-display text-2xl font-bold uppercase text-brand transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30"
              >
                {letra}
              </button>
            ))}
            <Button variant="ghost" onClick={borrarUltima} disabled={usadas.length === 0}>
              <Eraser className="size-4" /> Borrar
            </Button>
          </div>
        </div>

        {/* Campo de oración (componente controlado) */}
        <label className="block space-y-1 text-sm font-semibold">
          Escribe una oración con la palabra
          <Input
            name="oracion"
            value={oracion}
            onChange={(e) => setOracion(e.target.value)}
            placeholder="Escribe aquí tu oración…"
            className="h-14"
          />
        </label>

        <div className="flex flex-wrap justify-between gap-3">
          <EscuchateDialog palabra={palabra.texto} />
          <Button type="submit" size="lg" disabled={!listo || navegacion.state === 'submitting'}>
            Enviar respuesta
          </Button>
        </div>
      </Form>

      {/* Modal de resultado */}
      <Dialog open={resultadoAbierto} onOpenChange={setResultadoAbierto}>
        <DialogContent>
          {resultado && (
            <div className="space-y-5 text-center">
              <div
                className={`mx-auto flex size-16 items-center justify-center rounded-full ${
                  resultado.intento.correcto ? 'bg-[#8be8cb] text-[#193a31]' : 'bg-danger text-danger-foreground'
                }`}
              >
                {resultado.intento.correcto ? <Check className="size-9" /> : <X className="size-9" />}
              </div>
              <div>
                <DialogTitle>{resultado.intento.correcto ? '¡Palabra correcta!' : 'Casi lo logras'}</DialogTitle>
                <DialogDescription>
                  {resultado.intento.correcto
                    ? `Deletreaste «${palabra.texto}» y tu oración es válida.`
                    : 'Revisa lo que falló e inténtalo otra vez.'}
                </DialogDescription>
              </div>

              <div className="flex justify-center gap-2">
                <Badge variant={resultado.ortografiaOk ? 'success' : 'danger'}>
                  Ortografía {resultado.ortografiaOk ? 'correcta' : 'incorrecta'}
                </Badge>
                <Badge variant={resultado.oracionOk ? 'success' : 'danger'}>
                  Oración {resultado.oracionOk ? 'válida' : 'por corregir'}
                </Badge>
              </div>
              {!resultado.oracionOk && (
                <p className="text-sm text-muted-foreground">La oración debe incluir la palabra y tener al menos 3 palabras.</p>
              )}

              <div className="flex justify-center gap-3">
                <div className="rounded-xl bg-muted px-5 py-2">
                  <p className="text-xs text-muted-foreground">Tiempo</p>
                  <p className="font-display text-lg font-bold">{formatoTiempo(resultado.intento.tiempo)}</p>
                </div>
                <div className="rounded-xl bg-muted px-5 py-2">
                  <p className="text-xs text-muted-foreground">Intentos</p>
                  <p className="font-display text-lg font-bold">{intentosDePalabra}</p>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="outline" onClick={reintentar}>
                  <RotateCcw className="size-4" /> Repetir palabra
                </Button>
                {siguiente ? (
                  <Link to={`/alumno/practica/${siguiente.id}`} className={buttonVariants()}>
                    Siguiente palabra
                  </Link>
                ) : (
                  <Link to={`/alumno/niveles/${palabra.nivelId}`} className={buttonVariants()}>
                    Volver al nivel
                  </Link>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
