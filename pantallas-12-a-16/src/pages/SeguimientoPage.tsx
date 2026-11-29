import { useMemo, useState } from 'react'
import { Link, useLoaderData } from 'react-router-dom'
import axios from 'axios'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { Empty, PageHead, Pager, TableWrap, Td, Th } from '@/components/ui/table'
import { CARRERAS, type Alumno } from '@/types'

// Loader: pide los alumnos con axios antes de pintar la pantalla
export async function seguimientoLoader() {
  const { data } = await axios.get<Alumno[]>('/data/alumnos.json')
  return data
}
const POR_PAGINA = 25

export default function SeguimientoPage() {
  const alumnos = useLoaderData() as Alumno[]
  const [f, setF] = useState({ q: '', carrera: '', semestre: '', nivel: '', actividad: '' })
  const [page, setPage] = useState(1)
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setF({ ...f, [k]: e.target.value }); setPage(1) }

  const lista = useMemo(() => alumnos.filter((a) =>
    a.nombre.toLowerCase().includes(f.q.toLowerCase()) && (!f.carrera || a.carrera === f.carrera) && (!f.semestre || a.semestre === Number(f.semestre)) &&
    (!f.nivel || a.nivel === Number(f.nivel)) && (!f.actividad || (f.actividad === 'a') === a.dias <= 7)), [alumnos, f])
  const pagina = lista.slice((page - 1) * POR_PAGINA, page * POR_PAGINA)

  return (
    <>
      <PageHead title="Seguimiento de alumnos" sub={`${alumnos.length} alumnos registrados`} />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Input type="search" placeholder="Buscar por nombre" aria-label="Buscar por nombre" value={f.q} onChange={set('q')} className="lg:col-span-1" />
        <Select aria-label="Carrera" value={f.carrera} onChange={set('carrera')}><option value="">Todas las carreras</option>{CARRERAS.map((c) => <option key={c}>{c}</option>)}</Select>
        <Select aria-label="Semestre" value={f.semestre} onChange={set('semestre')}><option value="">Semestre</option>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>Semestre {n}</option>)}</Select>
        <Select aria-label="Nivel" value={f.nivel} onChange={set('nivel')}><option value="">Nivel</option>{[1, 2, 3].map((n) => <option key={n} value={n}>Nivel {n}</option>)}</Select>
        <Select aria-label="Actividad" value={f.actividad} onChange={set('actividad')}><option value="">Actividad</option><option value="a">Practicó esta semana</option><option value="i">Sin práctica reciente</option></Select>
      </div>
      <TableWrap>
        <thead><tr><Th>Alumno</Th><Th>Carrera</Th><Th>Sem.</Th><Th>Nivel</Th><Th>Avance</Th><Th>Racha</Th><Th>Actividad</Th><Th /></tr></thead>
        <tbody>
          {pagina.map((a) => (
            <tr key={a.id} className="hover:bg-soft">
              <Td><b>{a.nombre}</b></Td><Td>{a.carrera}</Td><Td>{a.semestre}</Td><Td>{a.nivel}</Td>
              <Td><div className="flex min-w-36 items-center gap-2"><div className="h-2.5 flex-1 overflow-hidden rounded-full bg-hi"><div className="h-full bg-pri" style={{ width: `${a.avance}%` }} /></div>{a.avance}%</div></Td>
              <Td>{a.racha} días</Td>
              <Td>{a.dias <= 7 ? <Badge tone="ok">Esta semana</Badge> : <Badge tone="wa">Hace {a.dias} días</Badge>}</Td>
              <Td><Link to={`/profesor/seguimiento/${a.id}`} className={buttonVariants({ variant: 'secondary', size: 'sm' })}>Ver detalle</Link></Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      {pagina.length === 0 && <Empty title="Ningún alumno coincide" text="Quita algún filtro para ver más resultados." />}
      <Pager total={lista.length} page={page} per={POR_PAGINA} onPage={setPage} />
    </>
  )
}
