import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { BookOpen, ClipboardList, LayoutDashboard, Menu, Moon, Settings2, Sun, Users } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// Menú: todas las pantallas (12 a 16) visibles para cualquier sesión
const GRUPOS = [
  { titulo: 'Profesor', items: [{ to: '/profesor/catalogo', t: '12 · Catálogo de palabras', i: BookOpen }, { to: '/profesor/seguimiento', t: '13 · Seguimiento de alumnos', i: Users }, { to: '/profesor/seguimiento/1', t: '14 · Detalle del alumno', i: ClipboardList }] },
  { titulo: 'Administrador', items: [{ to: '/admin', t: '15 · Inicio de administración', i: LayoutDashboard, end: true }, { to: '/admin/concurso/configuracion/participantes', t: '16 · Configurar concurso', i: Settings2 }] },
]

export default function Shell() {
  const { tema, alternar } = useTheme()
  const [abierto, setAbierto] = useState(false)
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 flex h-16 items-center gap-3 border-b border-line bg-card px-4">
        <Button variant="secondary" size="sm" className="lg:hidden" aria-label="Abrir menú" onClick={() => setAbierto(!abierto)}><Menu size={18} /></Button>
        <Link to="/" className="mr-auto flex items-center gap-2 font-display text-xl font-extrabold text-pri no-underline"><ClipboardList size={22} /> Deletreo</Link>
        <Button variant="secondary" size="sm" onClick={alternar} aria-label="Cambiar tema">
          {tema === 'dark' ? <Sun size={16} /> : <Moon size={16} />} <span className="hidden sm:inline">{tema === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span>
        </Button>
      </header>
      <div className="flex">
        {(
          <nav className={cn('fixed bottom-0 left-0 top-16 z-40 w-60 shrink-0 flex-col gap-1 border-r border-line bg-card p-4 lg:sticky lg:flex lg:h-[calc(100vh-4rem)]', abierto ? 'flex shadow-lg' : 'hidden')}>
            {GRUPOS.map((g) => (
              <div key={g.titulo} className="mb-2 flex flex-col gap-1">
                <p className="px-2 pb-1 text-xs font-semibold text-muted">{g.titulo}</p>
                {g.items.map(({ to, t, i: Icon, ...r }) => (
                  <NavLink key={to} to={to} end={'end' in r} onClick={() => setAbierto(false)}
                    className={({ isActive }) => cn('flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold text-ink2 no-underline hover:bg-soft', isActive && 'bg-hi text-ink shadow-[inset_3px_0_0_var(--pri)]')}>
                    <Icon size={18} /> {t}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
        )}
        <main className="mx-auto min-w-0 max-w-[1200px] flex-1 px-4 pb-12 pt-6"><Outlet /></main>
      </div>
    </div>
  )
}
