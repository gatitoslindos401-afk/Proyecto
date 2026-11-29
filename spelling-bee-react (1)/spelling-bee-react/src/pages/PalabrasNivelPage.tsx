import { useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { ChevronLeft, SearchX } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EncabezadoPagina } from '@/components/EncabezadoPagina'
import { useProgress } from '@/context/ProgressContext'
import { estadoDePalabra, palabrasCompletadas } from '@/lib/progreso'
import type { palabrasNivelLoader } from '@/routes/alumno'
import type { EstadoPalabra } from '@/types'

type Filtro = 'todas' | EstadoPalabra

const FILTROS: { valor: Filtro; etiqueta: string }[] = [
  { valor: 'todas', etiqueta: 'Todas' },
  { valor: 'completa', etiqueta: 'Completas' },
  { valor: 'incompleta', etiqueta: 'Incompletas' },
  { valor: 'oculta', etiqueta: 'Ocultas' },
]

const ETIQUETA_ESTADO: Record<EstadoPalabra, { texto: string; variante: 'success' | 'warning' | 'neutral' }> = {
  completa: { texto: 'Completa', variante: 'success' },
  incompleta: { texto: 'Incompleta', variante: 'warning' },
  oculta: { texto: 'Oculta', variante: 'neutral' },
}

// Pantalla 9. Lista de palabras del nivel
export default function PalabrasNivelPage() {
  const { nivel, palabras } = useLoaderData() as Awaited<ReturnType<typeof palabrasNivelLoader>>
  const { intentos } = useProgress()
  const [filtro, setFiltro] = useState<Filtro>('todas')

  const completas = palabrasCompletadas(intentos)
  const lista = palabras
    .map((palabra, i) => ({ palabra, numero: i + 1, estado: estadoDePalabra(palabra, completas) }))
    .filter((fila) => filtro === 'todas' || fila.estado === filtro)

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo={`Palabras del ${nivel.nombre.toLowerCase()}`} />

      <Link to="/alumno/niveles" className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
        <ChevronLeft className="size-4" /> Volver a niveles
      </Link>

      <div className="flex flex-wrap gap-2">
        {FILTROS.map((f) => (
          <Button
            key={f.valor}
            size="sm"
            variant={filtro === f.valor ? 'default' : 'outline'}
            onClick={() => setFiltro(f.valor)}
          >
            {f.etiqueta}
          </Button>
        ))}
      </div>

      {lista.length === 0 ? (
        // Estado vacío
        <Card className="flex flex-col items-center gap-2 border-dashed py-12 text-center">
          <SearchX className="size-10 text-muted-foreground" />
          <p className="text-lg font-bold">Estado vacío</p>
          <p className="text-sm text-muted-foreground">No hay palabras disponibles con este filtro.</p>
        </Card>
      ) : (
        <Card className="divide-y p-0">
          {lista.map(({ palabra, numero, estado }) => {
            const etiqueta = ETIQUETA_ESTADO[estado]
            return (
              <div key={palabra.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-bold">{estado === 'completa' ? palabra.texto : `Palabra ${numero}`}</p>
                  {palabra.pista && <p className="text-sm text-muted-foreground">Pista: {palabra.pista}</p>}
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant={etiqueta.variante}>{etiqueta.texto}</Badge>
                  {estado === 'oculta' ? (
                    <Button variant="outline" size="sm" disabled>
                      No disponible
                    </Button>
                  ) : (
                    <Link to={`/alumno/practica/${palabra.id}`} className={buttonVariants({ size: 'sm' })}>
                      Practicar
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </Card>
      )}
    </div>
  )
}
