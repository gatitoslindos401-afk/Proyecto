import { useReducer, useState, type ReactNode } from 'react'
import { Mic, Volume2, Music } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { EncabezadoPagina } from '@/components/EncabezadoPagina'
import { hablar, medirMicrofono, reproducirTono } from '@/lib/audio'
import { cn } from '@/lib/utils'

type EstadoPrueba = 'pendiente' | 'correcto' | 'revisar'
type Prueba = 'microfono' | 'voz' | 'audio'

type EstadoEnsayo = Record<Prueba, EstadoPrueba>
type Accion = { tipo: 'marcar'; prueba: Prueba; estado: EstadoPrueba } | { tipo: 'reiniciar' }

const INICIAL: EstadoEnsayo = { microfono: 'pendiente', voz: 'pendiente', audio: 'pendiente' }

function reducer(estado: EstadoEnsayo, accion: Accion): EstadoEnsayo {
  switch (accion.tipo) {
    case 'marcar':
      return { ...estado, [accion.prueba]: accion.estado }
    case 'reiniciar':
      return INICIAL
  }
}

const BADGE: Record<EstadoPrueba, { texto: string; variante: 'neutral' | 'success' | 'danger' }> = {
  pendiente: { texto: 'Pendiente', variante: 'neutral' },
  correcto: { texto: 'Correcto', variante: 'success' },
  revisar: { texto: 'Revisar', variante: 'danger' },
}

function PruebaCard({
  titulo,
  descripcion,
  estado,
  children,
}: {
  titulo: string
  descripcion: string
  estado: EstadoPrueba
  children: ReactNode
}) {
  return (
    <Card className="flex flex-col gap-4">
      <div>
        <CardTitle>{titulo}</CardTitle>
        <CardDescription>{descripcion}</CardDescription>
      </div>
      {children}
      <div className="mt-auto">
        <Badge variant={BADGE[estado].variante}>{BADGE[estado].texto}</Badge>
      </div>
    </Card>
  )
}

const BARRAS_NIVEL = 14

// Pantalla 19. Modo ensayo
export default function EnsayoPage() {
  const [estado, dispatch] = useReducer(reducer, INICIAL)
  const [nivel, setNivel] = useState(0)
  const [midiendo, setMidiendo] = useState(false)
  const [mensaje, setMensaje] = useState('Aún no se ha probado.')

  async function probarMicrofono() {
    setMidiendo(true)
    setMensaje('Habla cerca del micrófono durante 3 segundos…')
    try {
      const maximo = await medirMicrofono(setNivel)
      const funciona = maximo > 0.02
      dispatch({ tipo: 'marcar', prueba: 'microfono', estado: funciona ? 'correcto' : 'revisar' })
      setMensaje(funciona ? 'Se detectó audio del micrófono.' : 'No se detectó audio. Revisa el volumen y los permisos.')
    } catch {
      dispatch({ tipo: 'marcar', prueba: 'microfono', estado: 'revisar' })
      setMensaje('No se pudo acceder al micrófono.')
    } finally {
      setMidiendo(false)
    }
  }

  const barrasActivas = Math.round(nivel * BARRAS_NIVEL)

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Modo ensayo">
        <Button variant="outline" size="sm" onClick={() => dispatch({ tipo: 'reiniciar' })}>
          Reiniciar pruebas
        </Button>
      </EncabezadoPagina>
      <p className="text-muted-foreground">Verifica micrófono, voz y audio antes del concurso.</p>

      <div className="grid gap-6 md:grid-cols-3">
        <PruebaCard titulo="Prueba de micrófono" descripcion="Habla y revisa el nivel de entrada." estado={estado.microfono}>
          <div className="flex h-12 items-end gap-1" aria-label="Nivel del micrófono">
            {Array.from({ length: BARRAS_NIVEL }, (_, i) => (
              <span
                key={i}
                className={cn('w-2 rounded-full', i < barrasActivas ? 'bg-bar' : 'bg-muted')}
                style={{ height: 10 + ((i * 7) % 30) }}
              />
            ))}
          </div>
          <Button onClick={probarMicrofono} disabled={midiendo}>
            <Mic className="size-4" /> {midiendo ? 'Escuchando…' : 'Probar micrófono'}
          </Button>
          <p className="text-xs text-muted-foreground">{mensaje}</p>
        </PruebaCard>

        <PruebaCard titulo="Prueba de voz" descripcion="Escucha la voz de locución." estado={estado.voz}>
          <Button onClick={() => hablar('Spelling Bee. Please spell the word: accommodate.')}>
            <Volume2 className="size-4" /> Reproducir voz
          </Button>
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <Checkbox
              checked={estado.voz === 'correcto'}
              onCheckedChange={(marcado) =>
                dispatch({ tipo: 'marcar', prueba: 'voz', estado: marcado ? 'correcto' : 'pendiente' })
              }
            />
            La voz se escuchó bien
          </label>
        </PruebaCard>

        <PruebaCard titulo="Prueba de audio" descripcion="Escucha un tono de prueba." estado={estado.audio}>
          <Button onClick={() => void reproducirTono()}>
            <Music className="size-4" /> Reproducir audio
          </Button>
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <Checkbox
              checked={estado.audio === 'correcto'}
              onCheckedChange={(marcado) =>
                dispatch({ tipo: 'marcar', prueba: 'audio', estado: marcado ? 'correcto' : 'pendiente' })
              }
            />
            El audio se escuchó bien
          </label>
        </PruebaCard>
      </div>

      <div className="rounded-2xl border border-info-border bg-info p-4 text-sm text-info-foreground">
        Pista: si algo falla, revisa los permisos del navegador y el volumen del equipo.
      </div>
    </div>
  )
}
