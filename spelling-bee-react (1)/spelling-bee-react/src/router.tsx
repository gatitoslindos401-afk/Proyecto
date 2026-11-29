import { createBrowserRouter, redirect } from 'react-router'
import AppLayout from '@/components/AppLayout'
import EnsayoPage from '@/pages/EnsayoPage'
import ErrorPage from '@/pages/ErrorPage'
import ForbiddenPage from '@/pages/ForbiddenPage'
import LoginPage from '@/pages/LoginPage'
import NivelesPage from '@/pages/NivelesPage'
import PalabrasAdminPage from '@/pages/PalabrasAdminPage'
import NotFoundPage from '@/pages/NotFoundPage'
import PalabrasNivelPage from '@/pages/PalabrasNivelPage'
import PerfilPage from '@/pages/PerfilPage'
import PracticaPage from '@/pages/PracticaPage'
import SemblanzaPage from '@/pages/SemblanzaPage'
import { inicioLoader, loginAction, loginLoader, logoutAction } from '@/routes/auth'
import {
  nivelesLoader,
  palabrasNivelLoader,
  perfilLoader,
  practicaAction,
  practicaLoader,
} from '@/routes/alumno'
import { palabrasAdminAction, palabrasAdminLoader } from '@/routes/admin'
import { requerirRol } from '@/routes/guards'
import { semblanzaLoader } from '@/routes/juez'

export const router = createBrowserRouter([
  // Rutas públicas
  { path: '/login', element: <LoginPage />, loader: loginLoader, action: loginAction },
  { path: '/logout', loader: () => redirect('/login'), action: logoutAction },
  { path: '/403', element: <ForbiddenPage /> },

  // Layout compartido (menú + <Outlet />) con rutas protegidas anidadas
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    children: [
      // Ruta índice: redirige según el rol
      { index: true, loader: inicioLoader },

      {
        path: 'alumno',
        loader: requerirRol('alumno'),
        children: [
          { index: true, loader: () => redirect('/alumno/niveles') },
          { path: 'niveles', element: <NivelesPage />, loader: nivelesLoader },
          { path: 'niveles/:nivelId', element: <PalabrasNivelPage />, loader: palabrasNivelLoader },
          { path: 'practica/:palabraId', element: <PracticaPage />, loader: practicaLoader, action: practicaAction },
          { path: 'perfil', element: <PerfilPage />, loader: perfilLoader },
        ],
      },
      {
        path: 'admin',
        loader: requerirRol('admin'),
        children: [
          { index: true, loader: () => redirect('/admin/palabras') },
          { path: 'palabras', element: <PalabrasAdminPage />, loader: palabrasAdminLoader, action: palabrasAdminAction },
          { path: 'concurso/ensayo', element: <EnsayoPage /> },
        ],
      },
      {
        path: 'juez',
        loader: requerirRol('juez'),
        children: [
          { index: true, loader: () => redirect('/juez/semblanza') },
          { path: 'semblanza', element: <SemblanzaPage />, loader: semblanzaLoader },
        ],
      },
    ],
  },

  // Ruta comodín (404)
  { path: '*', element: <NotFoundPage /> },
])
