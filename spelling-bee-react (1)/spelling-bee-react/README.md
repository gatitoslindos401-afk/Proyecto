# Spelling Bee · pantallas 8, 9, 10, 11, 19 y 21

App en React hecha solo con los temas vistos en el semestre.

## Cómo correrla

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build
```

## Cuentas de prueba (contraseña 1234)

| Rol | Correo | Pantallas |
| --- | --- | --- |
| Alumno | alumno@demo.com | 8, 9, 10, 11 |
| Administrador | admin@demo.com | 19 y catálogo de palabras |
| Juez | juez@demo.com | 21 |

El login es solo un apoyo para probar las rutas protegidas (las pantallas 1 a 7 son de otros integrantes).
Los usuarios, la sesión, el tema y los intentos se guardan en `localStorage`; en un sistema real las contraseñas no se guardan así.

## Rutas

| Ruta | Pantalla |
| --- | --- |
| `/alumno/niveles` | 8. Selección de nivel |
| `/alumno/niveles/:nivelId` | 9. Lista de palabras del nivel |
| `/alumno/practica/:palabraId` | 10. Práctica de palabra (+ modal de resultado y «Escúchate») |
| `/alumno/perfil` | 11. Perfil y progreso (+ modal de insignia) |
| `/admin/palabras` | Catálogo: los organizadores crean niveles y agregan palabras |
| `/admin/concurso/ensayo` | 19. Modo ensayo |
| `/juez/semblanza` | 21. Semblanza del juez |
| `/login`, `/403`, `*` | Acceso, acceso denegado y 404 |

## Dónde se usa cada tema

| Tema | Dónde |
| --- | --- |
| createBrowserRouter, rutas anidadas, `<Outlet />`, ruta índice, comodín 404 | `src/router.tsx`, `src/components/AppLayout.tsx` |
| Loaders y `useLoaderData` | `src/routes/alumno.ts`, `src/routes/juez.ts` y las páginas |
| Actions, `request.formData()`, `<Form>` | `practicaAction` (Práctica), `loginAction` (Login), logout |
| `redirect` y rutas protegidas | `src/routes/guards.ts`, `src/routes/auth.ts` |
| `<Link>` / `NavLink` | Niveles, Palabras, menú lateral |
| useContext + Providers | `src/context/*`, `src/providers/AppProviders.tsx` |
| useReducer | `ProgressContext.tsx` (intentos) y `EnsayoPage.tsx` (pruebas) |
| useState, componentes controlados, eventos | Práctica (fichas, oración, `onKeyDown`), Login, filtros |
| Renderizado de listas, condicional, estado derivado | `src/lib/progreso.ts` y las páginas |
| axios y fetch | `src/lib/api.ts` (axios para niveles y palabras, fetch para jueces) |
| localStorage | `src/lib/storage.ts` |
| Tailwind CSS v4 | `src/index.css` (tokens de la guía de diseño, modo claro y oscuro) |
| shadcn/ui con Base UI | `src/components/ui/*` (Dialog, Progress, Checkbox) |
| lucide-react, alias `@/`, Vite, ESLint, TypeScript | todo el proyecto |

## Palabras

La app empieza **sin palabras ni niveles**. El administrador entra a `/admin/palabras`, crea un nivel y escribe sus palabras (una por renglón, con pista opcional: `house, casa`). También puede ocultarlas, mostrarlas o eliminarlas. El botón «Cargar ejemplo» mete un catálogo de prueba desde `public/api`.
Todo se guarda en el `localStorage` del navegador, así que las palabras solo se ven en el mismo navegador donde se capturaron (no hay servidor).

## Notas

- El audio de la palabra usa la voz del navegador (`speechSynthesis`) en inglés.
- El micrófono y «Escúchate» piden permiso del navegador y funcionan en `localhost` o con https.
- Las palabras ocultas salen como «No disponible» en la lista del alumno.
- El botón de la luna/sol cambia entre modo claro y oscuro.
