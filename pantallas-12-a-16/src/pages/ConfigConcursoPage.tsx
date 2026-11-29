import { useState } from 'react'
import { NavLink, redirect, useParams, type LoaderFunctionArgs } from 'react-router-dom'
import { Check, Trash2 } from 'lucide-react'
import { useConcurso } from '@/context/ConcursoContext'
import { useWords } from '@/context/WordsContext'
import { useToast } from '@/context/ToastContext'
import { EjemplosButtons } from '@/components/EjemplosButtons'
import { Button } from '@/components/ui/button'
import { Dialog, DialogActions } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Card, PageHead, TableWrap, Td, Th } from '@/components/ui/table'
import { checks, PESTANAS } from '@/lib/concurso'
import { cn } from '@/lib/utils'
import { NIVELES, type Nivel } from '@/types'
import { Link } from 'react-router-dom'

// Loader: si la pestaña de la URL no existe, redirige a la primera
export function configLoader({ params }: LoaderFunctionArgs) {
  if (!PESTANAS.some((p) => p.id === params.pestana)) throw redirect('/admin/concurso/configuracion/participantes')
  return null
}

function Participantes() {
  const { state, dispatch } = useConcurso()
  const [nombre, setNombre] = useState('')
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3">
        <Input className="min-w-60 flex-1" placeholder="Nombre del alumno participante" aria-label="Nombre del participante" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <Button disabled={!nombre.trim()} onClick={() => { dispatch({ type: 'addParticipante', p: { id: Date.now(), nombre: nombre.trim(), carrera: 'Sin asignar' } }); setNombre('') }}>Agregar participante</Button>
      </div>
      <TableWrap>
        <thead><tr><Th>#</Th><Th>Nombre</Th><Th>Carrera</Th><Th /></tr></thead>
        <tbody>{state.participantes.map((p, i) => (
          <tr key={p.id}><Td>{i + 1}</Td><Td><b>{p.nombre}</b></Td><Td>{p.carrera}</Td>
            <Td><Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'delParticipante', id: p.id })}><Trash2 size={14} /> Quitar</Button></Td></tr>
        ))}</tbody>
      </TableWrap>
    </>
  )
}

function Jueces() {
  const { state, dispatch } = useConcurso()
  const [nombre, setNombre] = useState('')
  const [esp, setEsp] = useState('')
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3">
        <Input className="min-w-60 flex-1" placeholder="Nombre del juez" aria-label="Nombre del juez" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <Input className="min-w-44 flex-1" placeholder="Especialidad" aria-label="Especialidad" value={esp} onChange={(e) => setEsp(e.target.value)} />
        <Button disabled={!nombre.trim()} onClick={() => { dispatch({ type: 'addJuez', j: { id: Date.now(), nombre: nombre.trim(), especialidad: esp } }); setNombre(''); setEsp('') }}>Agregar juez</Button>
      </div>
      <TableWrap>
        <thead><tr><Th>Juez</Th><Th>Especialidad</Th><Th /></tr></thead>
        <tbody>{state.jueces.map((j) => (
          <tr key={j.id}><Td><b>{j.nombre}</b></Td><Td>{j.especialidad || '—'}</Td>
            <Td><Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'delJuez', id: j.id })}><Trash2 size={14} /> Quitar</Button></Td></tr>
        ))}</tbody>
      </TableWrap>
    </>
  )
}

function Palabras() {
  const { state, dispatch } = useConcurso()
  const { palabras } = useWords()
  return (
    <>
      <p className="mb-3 text-sm text-muted">Toca una palabra para sumarla al concurso. {state.palabras.length} elegidas.</p>
      {([1, 2, 3] as Nivel[]).map((n) => (
        <div key={n} className="mb-4">
          <h3 className="mb-2 text-xl">{NIVELES[n]}</h3>
          <div className="flex flex-wrap gap-2">
            {palabras.filter((p) => p.nivel === n && !p.oculta).map((p) => {
              const on = state.palabras.includes(p.id)
              return (
                <button key={p.id} type="button" aria-pressed={on} onClick={() => dispatch({ type: 'togglePalabra', id: p.id })}
                  className={cn('min-h-9 cursor-pointer rounded-full border border-field bg-card px-3 text-sm font-semibold text-ink', on && 'border-act bg-hi ring-1 ring-act')}>{p.w}</button>
              )
            })}
          </div>
        </div>
      ))}
    </>
  )
}

function Rubrica() {
  const { state, dispatch } = useConcurso()
  return (
    <>
      <p className="mb-3 text-sm text-muted">Cada criterio se califica de 0 a 3 por juez.</p>
      {state.rubrica.map((c, i) => (
        <div key={i} className="mb-3 grid items-end gap-3 sm:grid-cols-[1fr_2fr_auto]">
          <Field label="Criterio"><Input value={c.nombre} aria-invalid={!c.nombre.trim()} onChange={(e) => dispatch({ type: 'setCriterio', i, c: { nombre: e.target.value } })} /></Field>
          <Field label="Qué se evalúa"><Input value={c.descripcion} onChange={(e) => dispatch({ type: 'setCriterio', i, c: { descripcion: e.target.value } })} /></Field>
          <Button variant="secondary" className="mb-4" onClick={() => dispatch({ type: 'delCriterio', i })}>Quitar</Button>
        </div>
      ))}
      <Button variant="secondary" onClick={() => dispatch({ type: 'addCriterio' })}>Agregar criterio</Button>
      <div className="mt-6 flex flex-wrap gap-2 text-sm">{['0 · Incorrecto', '1 · Regular', '2 · Bueno', '3 · Excelente'].map((e) => <span key={e} className="rounded-full border border-line bg-soft px-3 py-1">{e}</span>)}</div>
    </>
  )
}

function ReglasTab() {
  const { state: { reglas: r }, dispatch } = useConcurso()
  const num = (k: 'rondas' | 'segundos' | 'n1' | 'n2') => (e: React.ChangeEvent<HTMLInputElement>) => dispatch({ type: 'setReglas', r: { [k]: Number(e.target.value) } })
  return (
    <>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label="Rondas"><Input type="number" min={1} value={r.rondas} onChange={num('rondas')} /></Field>
        <Field label="Segundos por turno"><Input type="number" min={5} value={r.segundos} onChange={num('segundos')} /></Field>
        <Field label="Finalistas de la primera ronda (N)"><Input type="number" value={r.n1} onChange={num('n1')} /></Field>
        <Field label="Finalistas de la segunda ronda (N)" error={r.n1 >= r.n2 ? 'El segundo valor debe ser mayor que el primero.' : undefined}><Input type="number" value={r.n2} onChange={num('n2')} /></Field>
      </div>
      <div className="flex items-center gap-3 border-t border-line pt-4">
        <Switch label="Muerte súbita" checked={r.muerteSubita} onCheckedChange={(v) => dispatch({ type: 'setReglas', r: { muerteSubita: v } })} />
        <div><b>Muerte súbita en caso de empate</b><div className="text-sm text-muted">Los empatados siguen hasta que uno falle.</div></div>
      </div>
    </>
  )
}

const TABS = { participantes: Participantes, jueces: Jueces, palabras: Palabras, rubrica: Rubrica, reglas: ReglasTab }

export default function ConfigConcursoPage() {
  const { pestana = 'participantes' } = useParams()
  const { state, dispatch } = useConcurso()
  const toast = useToast()
  const [mostrarError, setMostrarError] = useState(false)
  const [confirmar, setConfirmar] = useState(false)
  const lista = checks(state)
  const faltan = lista.filter((c) => !c.ok)
  const Tab = TABS[pestana as keyof typeof TABS]

  return (
    <>
      <PageHead title="Configurar concurso" sub="Completa las 5 secciones para publicar">
        <Button disabled={state.publicado} onClick={() => (faltan.length ? (setMostrarError(true), window.scrollTo(0, 0)) : setConfirmar(true))}>
          {state.publicado ? 'Concurso publicado' : 'Publicar concurso'}
        </Button>
      </PageHead>
      <div className="mb-4"><EjemplosButtons /></div>
      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {PESTANAS.map((p) => (
          <NavLink key={p.id} to={`/admin/concurso/configuracion/${p.id}`} role="tab"
            className={({ isActive }) => cn('flex min-h-11 items-center gap-1 whitespace-nowrap border-b-[3px] border-transparent px-4 text-sm font-semibold text-ink2 no-underline', isActive && 'border-pri text-ink')}>
            {p.titulo} {lista.find((c) => c.id === p.id)?.ok && <Check size={14} />}
          </NavLink>
        ))}
      </div>
      {mostrarError && faltan.length > 0 && (
        <div role="alert" className="mb-4 rounded-md border border-er-l bg-er-b px-4 py-3 text-sm text-er-t">
          No se puede publicar todavía. Falta: {faltan.map((c, i) => (
            <span key={c.id}>{i > 0 && ', '}<Link to={`/admin/concurso/configuracion/${c.id}`}>{c.titulo.toLowerCase()}</Link> ({c.detalle})</span>
          ))}.
        </div>
      )}
      <Card><Tab /></Card>
      <Dialog open={confirmar} onClose={() => setConfirmar(false)} title="¿Publicar el concurso?">
        <p>Los participantes, jueces y palabras quedarán fijos y la proyección pública estará disponible. Esta acción no se puede deshacer.</p>
        <DialogActions>
          <Button variant="secondary" onClick={() => setConfirmar(false)}>Revisar otra vez</Button>
          <Button onClick={() => { dispatch({ type: 'publicar' }); setConfirmar(false); setMostrarError(false); toast('Concurso publicado') }}>Publicar concurso</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
