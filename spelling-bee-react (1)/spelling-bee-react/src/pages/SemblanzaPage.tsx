import { useLoaderData } from 'react-router'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { EncabezadoPagina } from '@/components/EncabezadoPagina'
import type { semblanzaLoader } from '@/routes/juez'

const COLORES = ['bg-[#db7f8e]', 'bg-[#9381ff]', 'bg-[#9c7a97]']

// Pantalla 21. Semblanza del juez
export default function SemblanzaPage() {
  const { jueces } = useLoaderData() as Awaited<ReturnType<typeof semblanzaLoader>>

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Semblanza del juez" />
      <p className="text-muted-foreground">Quiénes califican el concurso.</p>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {jueces.map((juez, i) => (
          <Card key={juez.id} className="flex flex-col items-center gap-3 text-center">
            <div
              className={`flex size-24 items-center justify-center rounded-full font-display text-4xl font-bold text-white ${COLORES[i % COLORES.length]}`}
            >
              {juez.nombre.replace(/^(Dra?\.|Mtro\.|Lic\.)\s*/, '').charAt(0)}
            </div>
            <CardTitle>{juez.nombre}</CardTitle>
            <CardDescription>{juez.cargo}</CardDescription>
            <p className="text-sm">{juez.semblanza}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
