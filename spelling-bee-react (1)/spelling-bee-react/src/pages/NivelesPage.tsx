import { Link, useLoaderData } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { EncabezadoPagina } from '@/components/EncabezadoPagina'
import { useProgress } from '@/context/ProgressContext'
import { palabrasCompletadas, palabrasPendientes, porcentaje } from '@/lib/progreso'
import { cn } from '@/lib/utils'
import type { nivelesLoader } from '@/routes/alumno'

// Pantalla 8. Selección de nivel
export default function NivelesPage() {
  const { niveles, palabras } = useLoaderData() as Awaited<ReturnType<typeof nivelesLoader>>
  const { intentos } = useProgress()

  // Estado derivado: nada de esto se guarda, se calcula de los intentos
  const completas = palabrasCompletadas(intentos)
  const pendientes = palabrasPendientes(intentos, palabras)

  return (
    <div className="space-y-8">
      <EncabezadoPagina titulo="Selección de nivel" />

      {pendientes.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-warning-border bg-accent p-5 text-accent-foreground">
          <div>
            <p className="font-bold">Aviso de práctica pendiente</p>
            <p className="text-sm">
              Tienes {pendientes.length} {pendientes.length === 1 ? 'palabra sin terminar' : 'palabras sin terminar'}. Continúa donde te quedaste.
            </p>
          </div>
          <Link to={`/alumno/practica/${pendientes[0]}`} className={buttonVariants({ size: 'sm' })}>
            Continuar práctica
          </Link>
        </div>
      )}

      {niveles.length === 0 && (
        <Card className="border-dashed py-12 text-center">
          <p className="text-lg font-bold">Todavía no hay niveles</p>
          <p className="text-sm text-muted-foreground">Los organizadores aún no cargan las palabras del concurso.</p>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {niveles.map((nivel, i) => {
          const visibles = palabras.filter((p) => p.nivelId === nivel.id && !p.oculta)
          const hechas = visibles.filter((p) => completas.has(p.id)).length
          const avance = porcentaje(hechas, visibles.length)

          return (
            <Card key={nivel.id} className="flex flex-col gap-4">
              <div className="flex size-14 items-center justify-center rounded-full bg-accent font-display text-2xl font-bold text-brand">
                {i + 1}
              </div>
              <div>
                <CardTitle className="text-2xl">{nivel.nombre}</CardTitle>
                <CardDescription>
                  {nivel.descripcion} · {visibles.length} palabras
                </CardDescription>
              </div>
              <Progress value={avance} />
              <div className="flex items-center justify-between text-sm">
                <span>Avance {avance}%</span>
                {avance === 0 ? (
                  <Badge variant="neutral">Sin iniciar</Badge>
                ) : avance === 100 ? (
                  <Badge variant="success">Completo</Badge>
                ) : (
                  <Badge variant="warning">En curso</Badge>
                )}
              </div>
              <Link
                to={`/alumno/niveles/${nivel.id}`}
                className={cn(buttonVariants({ variant: avance === 0 ? 'outline' : 'default', size: 'lg' }), 'mt-auto w-full')}
              >
                Entrar al nivel
              </Link>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
