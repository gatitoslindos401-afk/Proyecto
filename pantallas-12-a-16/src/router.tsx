import { createBrowserRouter, Outlet, redirect } from 'react-router-dom'
import Shell from '@/components/Shell'
import { getSession, logout } from '@/lib/auth'
import LoginPage, { loginAction } from '@/pages/LoginPage'
import { ForbiddenPage, NotFoundPage, RouteErrorPage } from '@/pages/ErrorPages'
import CatalogoPage from '@/pages/CatalogoPage'
import SeguimientoPage, { seguimientoLoader } from '@/pages/SeguimientoPage'
import DetalleAlumnoPage, { detalleLoader } from '@/pages/DetalleAlumnoPage'
import AdminHomePage from '@/pages/AdminHomePage'
import ConfigConcursoPage, { configLoader } from '@/pages/ConfigConcursoPage'

export const router = createBrowserRouter([
  {
    id: 'root',
    path: '/',
    element: <Shell />,                       // layout compartido: navbar + menú + <Outlet />
    errorElement: <RouteErrorPage />,
    loader: () => ({ session: getSession() }), // el menú se arma según la sesión
    children: [
      // Ruta índice: manda a cada usuario a su pantalla
      { index: true, loader: () => redirect('/profesor/catalogo') },
      { path: 'login', element: <LoginPage />, action: loginAction },
      { path: 'logout', action: () => { logout(); return redirect('/login') } },
      { path: '403', element: <ForbiddenPage /> },
      {
        // Rutas anidadas (abiertas, sin login, para poder ver todas las pantallas)
        path: 'profesor',
        element: <Outlet />,
        children: [
          { index: true, loader: () => redirect('/profesor/catalogo') },
          { path: 'catalogo', element: <CatalogoPage /> },
          { path: 'seguimiento', element: <SeguimientoPage />, loader: seguimientoLoader },
          { path: 'seguimiento/:alumnoId', element: <DetalleAlumnoPage />, loader: detalleLoader },
        ],
      },
      {
        path: 'admin',
        element: <Outlet />,
        children: [
          { index: true, element: <AdminHomePage /> },
          { path: 'concurso/configuracion/:pestana', element: <ConfigConcursoPage />, loader: configLoader },
        ],
      },
      // Ruta comodín (404)
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
