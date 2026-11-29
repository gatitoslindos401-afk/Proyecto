import { useEffect, useRef, useState } from 'react'
import { Form, useActionData, useLoaderData, useNavigation } from 'react-router'
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { EncabezadoPagina } from '@/components/EncabezadoPagina'
import type { palabrasAdminLoader, RespuestaAdmin } from '@/routes/admin'

// Catálogo de palabras: aquí las cargan los organizadores
export default function PalabrasAdminPage() {
  const { niveles, palabras } = useLoaderData() as Awaited<ReturnType<typeof palabrasAdminLoader>>
  const respuesta = useActionData() as RespuestaAdmin | undefined
  const navegacion = useNavigation()

  // Componentes controlados
  const [nombreNivel, setNombreNivel] = useState('')
  const [descripcionNivel, setDescripcionNivel] = useState('')
  const [nivelElegido, setNivelElegido] = useState('')
  const [lista, setLista] = useState('')
  const procesado = useRef<string | null>(null)

  // Si el nivel elegido ya no existe, se usa el primero
  const nivelId = niveles.some((n) => n.id === nivelElegido) ? nivelElegido : (niveles[0]?.id ?? '')
  const enviando = navegacion.state === 'submitting'

  // Al guardar con éxito se limpian los campos del formulario usado
  useEffect(() => {
    if (!respuesta || procesado.current === respuesta.token) return
    procesado.current = respuesta.token
    if (!respuesta.ok) return
    if (respuesta.intencion === 'agregar-nivel') {
      setNombreNivel('')
      setDescripcionNivel('')
    }
    if (respuesta.intencion === 'agregar-palabras') setLista('')
  }, [respuesta])

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Catálogo de palabras" />
      <p className="text-muted-foreground">
        Las palabras del concurso las capturan los organizadores. Crea un nivel y agrega sus palabras.
      </p>

      {respuesta && (
        <p
          role="status"
          className={`rounded-xl border p-3 text-sm ${
            respuesta.ok
              ? 'border-success-border bg-success text-success-foreground'
              : 'border-danger-border bg-danger text-danger-foreground'
          }`}
        >
          {respuesta.mensaje}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div>
            <CardTitle>1. Crear nivel</CardTitle>
            <CardDescription>Por ejemplo: Nivel 1, Ronda clasificatoria…</CardDescription>
          </div>
          <Form method="post" className="space-y-3">
            <input type="hidden" name="intencion" value="agregar-nivel" />
            <label className="block space-y-1 text-sm font-semibold">
              Nombre
              <Input name="nombre" value={nombreNivel} onChange={(e) => setNombreNivel(e.target.value)} placeholder="Nivel 1" />
            </label>
            <label className="block space-y-1 text-sm font-semibold">
              Descripción (opcional)
              <Input
                name="descripcion"
                value={descripcionNivel}
                onChange={(e) => setDescripcionNivel(e.target.value)}
                placeholder="Palabras de uso cotidiano"
              />
            </label>
            <Button type="submit" disabled={enviando}>
              <Plus className="size-4" /> Crear nivel
            </Button>
          </Form>
        </Card>

        <Card className="space-y-4">
          <div>
            <CardTitle>2. Agregar palabras</CardTitle>
            <CardDescription>Una por renglón. Si quieres, agrega una pista separada por coma: house, casa</CardDescription>
          </div>
          <Form method="post" className="space-y-3">
            <input type="hidden" name="intencion" value="agregar-palabras" />
            <label className="block space-y-1 text-sm font-semibold">
              Nivel
              <select
                name="nivelId"
                value={nivelId}
                onChange={(e) => setNivelElegido(e.target.value)}
                disabled={niveles.length === 0}
                className="h-11 w-full rounded-xl border border-input bg-card px-4 text-base"
              >
                {niveles.length === 0 && <option value="">Primero crea un nivel</option>}
                {niveles.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm font-semibold">
              Palabras
              <Textarea name="lista" value={lista} onChange={(e) => setLista(e.target.value)} placeholder={'accommodate, alojar\nrhythm'} />
            </label>
            <Button type="submit" disabled={enviando || niveles.length === 0 || lista.trim() === ''}>
              <Plus className="size-4" /> Agregar palabras
            </Button>
          </Form>
        </Card>
      </div>

      {niveles.length === 0 && palabras.length === 0 && (
        <Card className="flex flex-wrap items-center justify-between gap-4 border-dashed">
          <div>
            <p className="font-bold">El catálogo está vacío</p>
            <p className="text-sm text-muted-foreground">Si solo quieres probar la app, puedes cargar un catálogo de ejemplo.</p>
          </div>
          <Form method="post">
            <Button type="submit" name="intencion" value="importar-ejemplo" variant="outline" disabled={enviando}>
              Cargar ejemplo
            </Button>
          </Form>
        </Card>
      )}

      {niveles.map((nivel) => {
        const delNivel = palabras.filter((p) => p.nivelId === nivel.id)
        return (
          <Card key={nivel.id} className="space-y-3 p-0">
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-6">
              <div>
                <CardTitle>{nivel.nombre}</CardTitle>
                <CardDescription>
                  {nivel.descripcion || 'Sin descripción'} · {delNivel.length} palabras
                </CardDescription>
              </div>
              {delNivel.length === 0 && (
                <Form method="post">
                  <input type="hidden" name="id" value={nivel.id} />
                  <Button type="submit" name="intencion" value="eliminar-nivel" variant="ghost" size="sm">
                    <Trash2 className="size-4" /> Eliminar nivel
                  </Button>
                </Form>
              )}
            </div>

            {delNivel.length === 0 ? (
              <p className="px-6 pb-6 text-sm text-muted-foreground">Este nivel todavía no tiene palabras.</p>
            ) : (
              <ul className="divide-y border-t">
                {delNivel.map((palabra) => (
                  <li key={palabra.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-3">
                    <div>
                      <p className="font-bold">{palabra.texto}</p>
                      {palabra.pista && <p className="text-sm text-muted-foreground">{palabra.pista}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={palabra.oculta ? 'neutral' : 'success'}>{palabra.oculta ? 'Oculta' : 'Visible'}</Badge>
                      <Form method="post">
                        <input type="hidden" name="id" value={palabra.id} />
                        <Button type="submit" name="intencion" value="alternar-oculta" variant="soft" size="sm">
                          {palabra.oculta ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                          {palabra.oculta ? 'Mostrar' : 'Ocultar'}
                        </Button>
                      </Form>
                      <Form method="post">
                        <input type="hidden" name="id" value={palabra.id} />
                        <Button type="submit" name="intencion" value="eliminar-palabra" variant="ghost" size="sm" aria-label={`Eliminar ${palabra.texto}`}>
                          <Trash2 className="size-4" />
                        </Button>
                      </Form>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )
      })}
    </div>
  )
}
