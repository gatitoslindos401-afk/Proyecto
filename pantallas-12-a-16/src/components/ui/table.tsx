import type { ReactNode } from 'react'
import { Button } from './button'

export const TableWrap = ({ children }: { children: ReactNode }) => (
  <div className="overflow-x-auto rounded-md border border-line bg-card"><table className="w-full border-collapse text-sm">{children}</table></div>
)
export const Th = ({ children }: { children?: ReactNode }) => <th className="whitespace-nowrap bg-alt px-4 py-3 text-left font-bold text-ink">{children}</th>
export const Td = ({ children }: { children?: ReactNode }) => <td className="border-t border-line px-4 py-3 align-middle">{children}</td>

export function Pager({ total, page, per, onPage }: { total: number; page: number; per: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / per))
  const a = (page - 1) * per + 1, b = Math.min(total, page * per)
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
      <span>{total ? `Mostrando ${a}–${b} de ${total}` : 'Sin resultados'}</span>
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>Anterior</Button>
        <span>Página {page} de {pages}</span>
        <Button variant="secondary" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Siguiente</Button>
      </div>
    </div>
  )
}
export const Empty = ({ title, text }: { title: string; text: string }) => (
  <div className="px-4 py-10 text-center text-muted"><h3 className="text-xl text-ink">{title}</h3><p>{text}</p></div>
)
export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-lg border border-line bg-card p-6 shadow-md ${className}`}>{children}</div>
)
export const Stat = ({ value, label }: { value: ReactNode; label: string }) => (
  <Card><b className="block font-display text-4xl font-extrabold text-pri">{value}</b><span className="text-sm text-muted">{label}</span></Card>
)
export const PageHead = ({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div><h1 className="text-3xl">{title}</h1>{sub && <p className="mt-1 text-muted">{sub}</p>}</div>{children}
  </div>
)
