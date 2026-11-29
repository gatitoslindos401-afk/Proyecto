# Deletreo · Pantallas 12 a 16 (Profesor y Administración)

React + TypeScript + Vite + Tailwind CSS v4 + React Router (createBrowserRouter).

## Cómo correrlo
```bash
npm install
npm run dev
```
Abre http://localhost:5173

**Usuarios de prueba** (contraseña `1234`): `profesor@demo.com` y `admin@demo.com`

## Pantallas
| # | Ruta | Rol |
|---|------|-----|
| 12 | /profesor/catalogo | profesor |
| 13 | /profesor/seguimiento | profesor |
| 14 | /profesor/seguimiento/:alumnoId | profesor |
| 15 | /admin | admin |
| 16 | /admin/concurso/configuracion/:pestana | admin |

## Dónde está cada tema
- **createBrowserRouter, rutas anidadas, Outlet, índice, comodín 404, redirect**: `src/router.tsx`, `src/components/Shell.tsx`
- **Loaders / useLoaderData**: `SeguimientoPage.tsx`, `DetalleAlumnoPage.tsx`; **Actions / `<Form>` / request.formData()**: `LoginPage.tsx`
- **Rutas protegidas + localStorage (usuarios y sesión)**: `src/lib/auth.ts`
- **useContext + useReducer + Providers**: `src/context/*`, `src/providers/AppProviders.tsx`
- **fetch**: `WordsContext.tsx`; **axios**: loaders de seguimiento y detalle
- **useState, componentes controlados, eventos, listas con .map y key, estado derivado, estilos condicionales**: `src/pages/*`
- **Interfaces TypeScript**: `src/types/index.ts`
- **Tailwind v4 (tokens y modo oscuro)**: `src/index.css`; **componentes estilo shadcn/ui**: `src/components/ui/*`
- **lucide-react**: íconos en botones y menú; **alias @/**: `vite.config.ts` y `tsconfig.json`

> No hace falta iniciar sesión: abre directo http://localhost:5173 y usa el menú lateral (pantallas 12 a 16).
