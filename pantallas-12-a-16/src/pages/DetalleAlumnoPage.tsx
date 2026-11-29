import { useState } from 'react'
import { Link, useLoaderData, type LoaderFunctionArgs } from 'react-router-dom'
import axios from 'axios'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { PageHead, Pager, Stat, TableWrap, Td, Th } from '@/components/ui/table'
import { generarIntentos } from '@/lib/mock'
import { NIVELES, type Alumno, type Intento } from '@/types'

// Loader con parámetro de ruta (:alumnoId). Si no existe, lanza 404 y lo atrapa el errorElement
export async function detalleLoader({ params }: LoaderFunctionArgs) {
  const { data } = await axios.get<Alumno[]>('/data/alumnos.json')
  const alumno = data.find((a) => a.id === Number(params.alumnoId))
  if (!alumno) throw new Response('No encontrado', { status: 404 })
  return { alumno, intentos: generarIntentos(alumno.id) }
}
const RES = { ok: ['Correcta', 'ok'], er: ['Incorrecta', 'er'], wa: ['Oración sin la palabra', 'wa'] } as const

export default function DetalleAlumnoPage() {
  const { alumno: a, intentos } = useLoaderData() as { alumno: Alumno; intentos: Intento[] }
  const [page, setPage] = useState(1)
  const correctas = Math.round((intentos.filter((i) => i.res === 'ok').length / intentos.length) * 100)
  return (
    <>
      <p className="mb-2 text-sm text-muted"><Link to="/profesor/seguimiento">Seguimiento de alumnos</Link> / {a.nombre}</p>
      <PageHead title={a.nombre} sub={`${a.carrera} · Semestre ${a.semestre} · ${NIVELES[a.nivel]}`}>
        <Link to="/profesor/seguimiento" className={buttonVariants({ variant: 'secondary' })}>Volver a la lista</Link>
      </PageHead>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat value={`${a.avance}%`} label="Avance del nivel" /><Stat value={a.racha} label="Días de racha" />
        <Stat value={intentos.length} label="Intentos totales" /><Stat value={`${correctas}%`} label="Respuestas correctas" />
      </div>
      <h2 className="mb-3 text-2xl">Historial de intentos</h2>
      <TableWrap>
        <thead><tr><Th>Fecha</Th><Th>Palabra</Th><Th>Resultado</Th><Th>Tiempo</Th><Th>Intento</Th></tr></thead>
        <tbody>
          {intentos.slice((page - 1) * 10, page * 10).map((i, k) => (
            <tr key={k} className="hover:bg-soft"><Td>{i.fecha}</Td><Td><b>{i.palabra}</b></Td><Td><Badge tone={RES[i.res][1]}>{RES[i.res][0]}</Badge></Td><Td>{i.t} s</Td><Td>{i.n}</Td></tr>
          ))}
        </tbody>
      </TableWrap>
      <Pager total={intentos.length} page={page} per={10} onPage={setPage} />
    </>
  )
}
