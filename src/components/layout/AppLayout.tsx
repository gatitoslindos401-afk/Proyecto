import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import {
  Award,
  Gavel,
  LogOut,
  MonitorPlay,
  Moon,
  SlidersHorizontal,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export function AppLayout() {
  const { usuario, cerrarSesion } = useAuth();
  const { tema, alternarTema } = useTheme();
  const navigate = useNavigate();

  const manejarSalida = () => {
    cerrarSesion();
    navigate('/login', { replace: true });
  };

  const claseNavLink = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-[44px] items-center gap-2 rounded-[12px] px-3.5 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#6D3C52] text-[#F8F7FF]'
        : 'text-[var(--app-text-secondary)] hover:bg-[#F3EEF6] dark:hover:bg-[#4B2138]'
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Barra superior institucional (navbar-height: 64px) */}
      <header className="sticky top-0 z-40 min-h-[64px] border-b border-[var(--app-border)] bg-[var(--app-surface)]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-3">
            <Link
              to={
                usuario?.rol === 'administrador'
                  ? '/admin/concurso/control'
                  : usuario?.rol === 'juez'
                    ? '/juez/panel'
                    : '/login'
              }
              className="flex items-center gap-2.5 text-left"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#6D3C52] text-[#F8F7FF]">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <span className="font-display block text-base font-extrabold tracking-tight text-[var(--app-text)]">
                  Spelling Bee
                </span>
                <span className="block text-xs font-medium text-[var(--app-text-muted)]">
                  NovaUniversitas · Concurso en Vivo
                </span>
              </div>
            </Link>
          </div>

          {/* Renderizado condicional del menú según rol de sesión */}
          <nav aria-label="Navegación principal" className="flex flex-wrap items-center gap-2">
            {usuario?.rol === 'administrador' && (
              <>
                <NavLink to="/admin/concurso/control" className={claseNavLink}>
                  <SlidersHorizontal className="h-4 w-4" />
                  Control del concurso
                </NavLink>
                <NavLink to="/admin/concurso/clasificacion" className={claseNavLink}>
                  <Award className="h-4 w-4" />
                  Clasificación y cierre
                </NavLink>
              </>
            )}

            {usuario?.rol === 'juez' && (
              <>
                <NavLink to="/juez/panel" className={claseNavLink}>
                  <Gavel className="h-4 w-4" />
                  Panel de calificación
                </NavLink>
                <NavLink to="/juez/clasificacion" className={claseNavLink}>
                  <Award className="h-4 w-4" />
                  Vista previa clasificación
                </NavLink>
              </>
            )}

            <Link
              to="/proyeccion"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[12px] border border-[#9381FF] bg-[#F3EEF6] dark:bg-[#3B283C] px-3.5 text-sm font-semibold text-[#4B2138] dark:text-[#FADCD5] hover:bg-[#E5DCEB]"
            >
              <MonitorPlay className="h-4 w-4" />
              Proyección 16:9
            </Link>
          </nav>

          {/* Controles de sesión y modo oscuro */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={alternarTema}
              aria-label={tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-text)] hover:bg-[#F3EEF6] dark:hover:bg-[#4B2138]"
            >
              {tema === 'dark' ? <Sun className="h-5 w-5 text-[#FFD8BE]" /> : <Moon className="h-5 w-5" />}
            </button>

            {usuario ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden text-right md:block">
                  <p className="text-xs font-bold text-[var(--app-text)]">
                    {usuario.nombreCompleto}
                  </p>
                  <Badge tipo="info" className="mt-0.5 uppercase">
                    {usuario.rol}
                  </Badge>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={manejarSalida}>
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Cerrar sesión</span>
                </Button>
              </div>
            ) : (
              <Link to="/login">
                <Button type="button" size="sm">
                  Iniciar sesión
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Contenido de ruta hija */}
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}