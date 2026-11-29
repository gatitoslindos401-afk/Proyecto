import { useMemo, useState } from 'react'
import { Mic, Pencil, Plus } from 'lucide-react'
import { useWords } from '@/context/WordsContext'
import { useToast } from '@/context/ToastContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogActions } from '@/components/ui/dialog'
import { Field, Input, Select, Textarea } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Empty, PageHead, TableWrap, Td, Th } from '@/components/ui/table'
import { NIVELES, type Nivel, type Palabra } from '@/types'

const POR_PAGINA = 100 // se ven las 45 palabras juntas

function WordDialog({ palabra, onClose }: { palabra: Palabra | 'nueva'; onClose: () => void }) {
  const { dispatch } = useWords()
  const toast = useToast()
  const base: Palabra = palabra === 'nueva' ? { id: Date.now(), w: '', nivel: 1, oculta: false, audio: false, completa: false, oracion: '' } : palabra
  const [w, setW] = useState(base.w)
  const [nivel, setNivel] = useState<Nivel>(base.nivel)
  const [oracion, setOracion] = useState(base.oracion)
  const [error, setError] = useState('')
  const guardar = () => {
    if (!w.trim()) return setError('Escribe la palabra.')
    dispatch({ type: 'save', palabra: { ...base, w: w.trim(), nivel, oracion } })
    toast('Palabra guardada')
    onClose()
  }
  return (
    <Dialog open onClose={onClose} title={palabra === 'nueva' ? 'Agregar palabra' : 'Editar palabra'}>
      <Field label="Palabra" error={error}><Input value={w} onChange={(e) => { setW(e.target.value); setError('') }} aria-invalid={!!error} autoFocus /></Field>
      <Field label="Nivel"><Select value={nivel} onChange={(e) => setNivel(Number(e.target.value) as Nivel)}>{([1, 2, 3] as Nivel[]).map((n) => <option key={n} value={n}>{NIVELES[n]}</option>)}</Select></Field>
      <Field label="Oración de ejemplo" hint="El alumno la ve como ayuda en la práctica."><Textarea value={oracion} onChange={(e) => setOracion(e.target.value)} /></Field>
      <DialogActions><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={guardar}>Guardar palabra</Button></DialogActions>
    </Dialog>
  )
}

function AudioDialog({ palabra, onClose }: { palabra: Palabra; onClose: () => void }) {
  const { dispatch } = useWords()
  const toast = useToast()
  const [archivo, setArchivo] = useState<File | null>(null)
  return (
    <Dialog open onClose={onClose} title={`Subir audio de «${palabra.w}»`}>
      <Field label="Archivo de audio" hint="MP3 o WAV, máximo 2 MB.">
        <Input type="file" accept="audio/*" className="pt-2" onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />
      </Field>
      {palabra.audio && <div className="rounded-md border border-in-l bg-in-b px-4 py-3 text-sm text-in-t">Esta palabra ya tiene audio. Al subir uno nuevo se reemplaza.</div>}
      <DialogActions>
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button disabled={!archivo} onClick={() => { dispatch({ type: 'audio', id: palabra.id }); toast('Audio subido'); onClose() }}>Subir audio</Button>
      </DialogActions>
    </Dialog>
  )
}

export default function CatalogoPage() {
  const { palabras, dispatch } = useWords()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [nivel, setNivel] = useState('')
  const [vis, setVis] = useState('')
  const page = 1
  const [edit, setEdit] = useState<Palabra | 'nueva' | null>(null)
  const [audio, setAudio] = useState<Palabra | null>(null)

  const filtradas = useMemo(() => palabras.filter((p) =>
    p.w.toLowerCase().includes(q.toLowerCase()) && (!nivel || p.nivel === Number(nivel)) && (!vis || (vis === 'o') === p.oculta)), [palabras, q, nivel, vis])
  const visibles = filtradas.slice((page - 1) * POR_PAGINA, page * POR_PAGINA)
  const filtrar = (fn: () => void) => fn()

  return (
    <>
      <PageHead title="Catálogo de palabras" sub={`${palabras.length} palabras · ${palabras.filter((p) => p.oculta).length} ocultas para los alumnos`}>
        <Button onClick={() => setEdit('nueva')}><Plus size={18} /> Agregar palabra</Button>
      </PageHead>
      <div className="mb-4 grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <Input type="search" placeholder="Buscar palabra" aria-label="Buscar palabra" value={q} onChange={(e) => filtrar(() => setQ(e.target.value))} />
        <Select aria-label="Nivel" value={nivel} onChange={(e) => filtrar(() => setNivel(e.target.value))}>
          <option value="">Todos los niveles</option>{([1, 2, 3] as Nivel[]).map((n) => <option key={n} value={n}>{NIVELES[n]}</option>)}
        </Select>
        <Select aria-label="Visibilidad" value={vis} onChange={(e) => filtrar(() => setVis(e.target.value))}>
          <option value="">Visibilidad</option><option value="v">Visibles</option><option value="o">Ocultas</option>
        </Select>
      </div>
      <TableWrap>
        <thead><tr><Th>Palabra</Th><Th>Nivel</Th><Th>Audio</Th><Th>Estado</Th><Th>Visible</Th><Th>Acciones</Th></tr></thead>
        <tbody>
          {visibles.map((p) => (
            <tr key={p.id} className="hover:bg-soft">
              <Td><b>{p.w}</b></Td>
              <Td>{NIVELES[p.nivel]}</Td>
              <Td>{p.audio ? <Badge tone="ok">Con audio</Badge> : <Badge tone="wa">Sin audio</Badge>}</Td>
              <Td><Badge>{p.completa ? 'Completa' : 'Incompleta'}</Badge></Td>
              <Td><Switch label={`Mostrar ${p.w} a los alumnos`} checked={!p.oculta} onCheckedChange={() => { dispatch({ type: 'toggle', id: p.id }); toast(p.oculta ? 'Palabra visible para los alumnos' : 'Palabra oculta para los alumnos') }} /></Td>
              <Td><div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => setEdit(p)}><Pencil size={14} /> Editar</Button>
                <Button variant="secondary" size="sm" onClick={() => setAudio(p)}><Mic size={14} /> Subir audio</Button>
              </div></Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      {visibles.length === 0 && <Empty title="No hay palabras con estos filtros" text="Cambia la búsqueda o agrega una palabra nueva." />}
      {edit && <WordDialog palabra={edit} onClose={() => setEdit(null)} />}
      {audio && <AudioDialog palabra={audio} onClose={() => setAudio(null)} />}
    </>
  )
}
