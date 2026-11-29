import { Form, NavLink, Outlet } from 'react-router'
import { BookOpen, FlaskConical, Gavel, Layers, LogOut, Moon, Sun, User, type LucideIcon } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Rol } from '@/types'

interface ItemMenu {
  to: string
  etiqueta: string
  icono: LucideIcon
}

const MENUS: Record<Rol, ItemMenu[]> = {
  alumno: [
    { to: '/alumno/niveles', etiqueta: 'Niveles', icono: Layers },
    { to: '/alumno/perfil', etiqueta: 'Mi perfil', icono: User },
  ],
  admin: [
    { to: '/admin/palabras', etiqueta: 'Palabras', icono: BookOpen },
    { to: '/admin/concurso/ensayo', etiqueta: 'Modo ensayo', icono: FlaskConical },
  ],
  juez: [{ to: '/juez/semblanza', etiqueta: 'Semblanza', icono: Gavel }],
}

const ETIQUETA_ROL: Record<Rol, string> = { alumno: 'Alumno', admin: 'Administrador', juez: 'Juez' }

// Layout compartido: las rutas hijas se pintan en <Outlet />
export default function AppLayout() {
  const { sesion } = useAuth()
  const { tema, alternarTema } = useTheme()

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-16 items-center justify-between border-b bg-header px-4 md:px-8">
        <span className="font-display text-lg font-extrabold tracking-wide text-brand">SPELLING BEE</span>
        <div className="flex items-center gap-3">
          {sesion && (
            <>
              <Badge variant="info" className="hidden sm:inline-flex">{ETIQUETA_ROL[sesion.rol]}</Badge>
              <span className="hidden text-sm font-semibold md:inline">{sesion.nombre}</span>
            </>
          )}
          <Button variant="ghost" size="sm" onClick={alternarTema} aria-label="Cambiar tema">
            {tema === 'claro' ? <Moon className="size-4" /> : <Sun className="size-4" />}
          </Button>
          <Form method="post" action="/logout">
            <Button type="submit" variant="soft" size="sm">
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Salir</span>
            </Button>
          </Form>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        {/* Menú según la sesión (renderizado condicional) */}
        {sesion && (
          <aside className="bg-sidebar text-sidebar-foreground md:w-60 md:shrink-0">
            <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col">
              <p className="hidden px-3 pt-3 pb-2 font-display text-sm font-bold md:block">MENÚ</p>
              {MENUS[sesion.rol].map(({ to, etiqueta, icono: Icono }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      'flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-white/10',
                      isActive && 'bg-primary text-primary-foreground hover:bg-primary',
                    )
                  }
                >
                  <Icono className="size-4" />
                  {etiqueta}
                </NavLink>
              ))}
            </nav>
          </aside>
        )}

        <main className="flex-1 p-4 md:p-8">
          <div className="mx-auto max-w-[1200px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
