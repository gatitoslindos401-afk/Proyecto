import { useState, type ReactNode } from 'react'
import { useLoaderData } from 'react-router'
import { Award, Flame, Star, Trophy, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { EncabezadoPagina } from '@/components/EncabezadoPagina'
import { useAuth } from '@/context/AuthContext'
import { useProgress } from '@/context/ProgressContext'
import { calcularInsignias, calcularRacha, formatoTiempo, mejoresTiempos, palabrasCompletadas, porcentaje } from '@/lib/progreso'
import { cn } from '@/lib/utils'
import type { perfilLoader } from '@/routes/alumno'
import type { Insignia } from '@/types'

const ESTILO_INSIGNIA: Record<string, { fondo: string; icono: ReactNode }> = {
  primera: { fondo: 'bg-[#db7f8e]', icono: <Award className="size-6" /> },
  racha: { fondo: 'bg-[#9381ff]', icono: <Flame className="size-6" /> },
  veloz: { fondo: 'bg-[#ffd8be] text-[#49273f]', icono: <Zap className="size-6" /> },
  diez: { fondo: 'bg-[#9c7a97]', icono: <Star className="size-6" /> },
  nivel1: { fondo: 'bg-[#3eb9a8]', icono: <Trophy className="size-6" /> },
}

// Pantalla 11. Perfil y progreso del alumno
export default function PerfilPage() {
  const { niveles, palabras } = useLoaderData() as Awaited<ReturnType<typeof perfilLoader>>
  const { sesion } = useAuth()
  const { intentos } = useProgress()
  const [insigniaActiva, setInsigniaActiva] = useState<Insignia | null>(null)

  // Estado derivado
  const visibles = palabras.filter((p) => !p.oculta)
  const completas = palabrasCompletadas(intentos)
  const completadas = visibles.filter((p) => completas.has(p.id)).length
  const racha = calcularRacha(intentos)
  const insignias = calcularInsignias(intentos, palabras, niveles)
  const tiempos = mejoresTiempos(intentos, palabras)

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Perfil y progreso" />

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Card className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-24 items-center justify-center rounded-full bg-[#db7f8e] font-display text-4xl font-bold text-white">
            {sesion?.nombre.charAt(0)}
          </div>
          <p className="text-lg font-bold">{sesion?.nombre}</p>
          <Badge variant="info">Alumno</Badge>
          <div className="mt-4 w-full space-y-2">
            <p className="text-sm text-muted-foreground">Palabras completas</p>
            <p className="font-display text-3xl font-bold text-brand">
              {completadas} de {visibles.length}
            </p>
            <Progress value={porcentaje(completadas, visibles.length)} />
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <p className="text-sm text-muted-foreground">Racha</p>
            <p className="font-display text-3xl font-bold text-brand">
              {racha} {racha === 1 ? 'día seguido' : 'días seguidos'}
            </p>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <CardTitle>Insignias</CardTitle>
              <p className="text-xs text-muted-foreground">Toca una para ver el detalle</p>
            </div>
            <div className="flex flex-wrap gap-4">
              {insignias.map((insignia) => (
                <button
                  key={insignia.id}
                  type="button"
                  onClick={() => setInsigniaActiva(insignia)}
                  className="flex w-24 cursor-pointer flex-col items-center gap-2 text-center"
                >
                  <span
                    className={cn(
                      'flex size-14 items-center justify-center rounded-full text-white',
                      ESTILO_INSIGNIA[insignia.id].fondo,
                      !insignia.obtenida && 'opacity-30 grayscale',
                    )}
                  >
                    {ESTILO_INSIGNIA[insignia.id].icono}
                  </span>
                  <span className="text-xs font-semibold">{insignia.nombre}</span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="space-y-3 p-0">
            <CardTitle className="px-6 pt-6">Mejores tiempos</CardTitle>
            {tiempos.length === 0 ? (
              <p className="px-6 pb-6 text-sm text-muted-foreground">Todavía no tienes palabras completadas.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-info text-info-foreground">
                  <tr>
                    <th className="px-6 py-2 text-left">Palabra</th>
                    <th className="px-6 py-2 text-left">Nivel</th>
                    <th className="px-6 py-2 text-right">Tiempo</th>
                  </tr>
                </thead>
                <tbody>
                  {tiempos.map(({ palabra, tiempo }) => (
                    <tr key={palabra.id} className="border-t">
                      <td className="px-6 py-3">{palabra.texto}</td>
                      <td className="px-6 py-3">{niveles.find((n) => n.id === palabra.nivelId)?.nombre}</td>
                      <td className="px-6 py-3 text-right font-bold text-brand">{formatoTiempo(tiempo)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>
      </div>

      {/* Modal de insignia */}
      <Dialog open={insigniaActiva !== null} onOpenChange={(abierto) => !abierto && setInsigniaActiva(null)}>
        <DialogContent>
          {insigniaActiva && (
            <div className="space-y-4 text-center">
              <span
                className={cn(
                  'mx-auto flex size-20 items-center justify-center rounded-full text-white',
                  ESTILO_INSIGNIA[insigniaActiva.id].fondo,
                  !insigniaActiva.obtenida && 'opacity-30 grayscale',
                )}
              >
                {ESTILO_INSIGNIA[insigniaActiva.id].icono}
              </span>
              <DialogTitle>{insigniaActiva.nombre}</DialogTitle>
              <DialogDescription>Cómo se gana: {insigniaActiva.descripcion}</DialogDescription>
              <Badge variant={insigniaActiva.obtenida ? 'success' : 'neutral'}>
                {insigniaActiva.obtenida ? 'Obtenida' : 'Aún no obtenida'}
              </Badge>
              <div>
                <DialogClose render={<Button />}>Cerrar</DialogClose>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
