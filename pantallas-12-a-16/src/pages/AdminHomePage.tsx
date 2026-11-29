import { Link } from 'react-router-dom'
import { useConcurso } from '@/context/ConcursoContext'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { EjemplosButtons } from '@/components/EjemplosButtons'
import { Card, PageHead, Stat } from '@/components/ui/table'
import { checks } from '@/lib/concurso'

export default function AdminHomePage() {
  const { state } = useConcurso()
  const c = checks(state)
  const listas = c.filter((x) => x.ok).length
  return (
    <>
      <PageHead title="Inicio de administración" sub="Resumen de preparación del concurso">
        {state.publicado ? <Badge tone="ok">Concurso publicado</Badge> : <Badge tone="wa">Borrador</Badge>}
      </PageHead>
      <div className="mb-4"><EjemplosButtons /></div>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat value={`${listas}/5`} label="Secciones listas" /><Stat value={state.participantes.length} label="Participantes" />
        <Stat value={state.jueces.length} label="Jueces" /><Stat value={state.palabras.length} label="Palabras elegidas" />
      </div>
      <Card>
        <h2 className="mb-2 text-2xl">Estado de la configuración</h2>
        <div className="mb-3 h-2.5 overflow-hidden rounded-full bg-hi"><div className="h-full bg-pri" style={{ width: `${listas * 20}%` }} /></div>
        {c.map((x) => (
          <div key={x.id} className="flex items-center gap-3 border-t border-line py-3 first:border-0">
            <div className="flex-1"><b>{x.titulo}</b><div className="text-sm text-muted">{x.detalle}</div></div>
            <Badge tone={x.ok ? 'ok' : 'wa'}>{x.ok ? 'Lista' : 'Pendiente'}</Badge>
            <Link to={`/admin/concurso/configuracion/${x.id}`} className={buttonVariants({ variant: 'secondary', size: 'sm' })}>Configurar</Link>
          </div>
        ))}
      </Card>
    </>
  )
}
