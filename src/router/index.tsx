import { createBrowserRouter, redirect } from 'react-router';
import { USUARIOS_DEMO } from '@/data/mockConcurso';
import {
  guardarSesionUsuario,
  obtenerSesionGuardada,
} from '@/utils/authStorage';
import { obtenerEstadoConcursoFetch } from '@/services/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { LoginPage } from '@/pages/LoginPage';
import { AccesoDenegadoPage, NoEncontradaPage } from '@/pages/ErrorPages';
import { ControlConcursoPage } from '@/pages/ControlConcursoPage';
import { ClasificacionRondaPage } from '@/pages/ClasificacionRondaPage';
import { PanelJuezPage } from '@/pages/PanelJuezPage';
import { ProyeccionPublicaPage } from '@/pages/ProyeccionPublicaPage';

// Guard de protección por rol (RF-04, RNF-07)
function requerirRol(rolRequerido: 'administrador' | 'juez') {
  const usuario = obtenerSesionGuardada();
  if (!usuario) {
    throw redirect('/login');
  }
  if (usuario.rol !== rolRequerido) {
    throw redirect('/403');
  }
  return usuario;
}

export const router = createBrowserRouter([
  // Ruta índice: redirige según sesión activa y rol
  {
    path: '/',
    loader: () => {
      const usuario = obtenerSesionGuardada();
      if (!usuario) return redirect('/login');
      return redirect(
        usuario.rol === 'administrador' ? '/admin/concurso/control' : '/juez/panel'
      );
    },
  },

  // Rutas públicas con layout compartido (<Outlet />)
  {
    element: <PublicLayout />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
        action: async ({ request }) => {
          const formData = await request.formData();
          const nombreUsuario = String(formData.get('nombreUsuario') ?? '').trim();
          const contrasena = String(formData.get('contrasena') ?? '').trim();

          if (!nombreUsuario || !contrasena) {
            return { error: 'Completa el usuario y la contraseña para continuar.' };
          }

          const encontrado = USUARIOS_DEMO.find(
            (u) => u.nombreUsuario.toLowerCase() === nombreUsuario.toLowerCase()
          );

          if (!encontrado) {
            return { error: 'Credenciales inválidas. Verifica tu usuario institucional.' };
          }

          guardarSesionUsuario(encontrado);
          return redirect(
            encontrado.rol === 'administrador' ? '/admin/concurso/control' : '/juez/panel'
          );
        },
      },
      {
        path: '/403',
        element: <AccesoDenegadoPage />,
      },
    ],
  },

  // Rutas protegidas de Administrador (Pantallas 17 y 18)
  {
    path: '/admin/concurso',
    element: <AppLayout />,
    loader: () => requerirRol('administrador'),
    children: [
      {
        index: true,
        loader: () => redirect('/admin/concurso/control'),
      },
      {
        path: 'control',
        element: <ControlConcursoPage />,
        loader: async () => {
          requerirRol('administrador');
          await obtenerEstadoConcursoFetch();
          return { fechaServidor: new Date().toLocaleTimeString('es-MX') };
        },
      },
      {
        path: 'clasificacion',
        element: <ClasificacionRondaPage />,
        loader: () => requerirRol('administrador'),
      },
    ],
  },

  // Rutas protegidas de Juez (Pantallas 20 y 18 compartida)
  {
    path: '/juez',
    element: <AppLayout />,
    loader: () => requerirRol('juez'),
    children: [
      {
        index: true,
        loader: () => redirect('/juez/panel'),
      },
      {
        path: 'panel',
        element: <PanelJuezPage />,
        loader: () => requerirRol('juez'),
      },
      {
        path: 'clasificacion',
        element: <ClasificacionRondaPage />,
        loader: () => requerirRol('juez'),
      },
    ],
  },

  // Pantalla 22: Proyección pública 16:9 (Pública, solo lectura, alto contraste)
  {
    path: '/proyeccion',
    element: <ProyeccionPublicaPage />,
    loader: async () => {
      return await obtenerEstadoConcursoFetch();
    },
  },

  // Ruta comodín 404 (Pantalla 7)
  {
    path: '*',
    element: <PublicLayout />,
    children: [
      {
        path: '*',
        element: <NoEncontradaPage />,
      },
    ],
  },
]);