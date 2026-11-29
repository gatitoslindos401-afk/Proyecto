import { redirect, type ActionFunctionArgs } from 'react-router'
import { cerrarSesion, iniciarSesion, obtenerSesion, obtenerUsuarios, rutaInicial } from '@/lib/storage'
import { requerirSesion } from '@/routes/guards'

export function loginLoader() {
  const sesion = obtenerSesion()
  if (sesion) throw redirect(rutaInicial(sesion.rol))
  return null
}

export async function loginAction({ request }: ActionFunctionArgs) {
  const datos = await request.formData()
  const correo = String(datos.get('correo') ?? '').trim().toLowerCase()
  const password = String(datos.get('password') ?? '')

  if (!correo || !password) return { error: 'Escribe tu correo y tu contraseña.' }

  const usuario = obtenerUsuarios().find((u) => u.correo.toLowerCase() === correo && u.password === password)
  if (!usuario) return { error: 'Correo o contraseña incorrectos.' }

  iniciarSesion({ userId: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol })
  return redirect(rutaInicial(usuario.rol))
}

export function logoutAction() {
  cerrarSesion()
  return redirect('/login')
}

// Ruta índice "/": manda a cada rol a su pantalla inicial
export function inicioLoader() {
  const sesion = requerirSesion()
  throw redirect(rutaInicial(sesion.rol))
}
