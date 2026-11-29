import type { ActionFunctionArgs } from 'react-router'
import { importarEjemplo, obtenerNiveles, obtenerPalabras } from '@/lib/api'
import { guardarNiveles, guardarPalabras } from '@/lib/storage'
import type { Nivel, Palabra } from '@/types'

export async function palabrasAdminLoader() {
  const [niveles, palabras] = await Promise.all([obtenerNiveles(), obtenerPalabras()])
  return { niveles, palabras }
}

export interface RespuestaAdmin {
  ok: boolean
  mensaje: string
  intencion: string
  token: string
}

function responder(intencion: string, ok: boolean, mensaje: string): RespuestaAdmin {
  return { ok, mensaje, intencion, token: crypto.randomUUID() }
}

const SOLO_LETRAS = /^[A-Za-z'-]+$/

export async function palabrasAdminAction({ request }: ActionFunctionArgs) {
  const datos = await request.formData()
  const intencion = String(datos.get('intencion') ?? '')
  const niveles = await obtenerNiveles()
  const palabras = await obtenerPalabras()

  if (intencion === 'agregar-nivel') {
    const nombre = String(datos.get('nombre') ?? '').trim()
    const descripcion = String(datos.get('descripcion') ?? '').trim()
    if (!nombre) return responder(intencion, false, 'Escribe el nombre del nivel.')
    if (niveles.some((n) => n.nombre.toLowerCase() === nombre.toLowerCase())) {
      return responder(intencion, false, 'Ya existe un nivel con ese nombre.')
    }
    const nuevo: Nivel = { id: `n-${crypto.randomUUID().slice(0, 8)}`, nombre, descripcion }
    guardarNiveles([...niveles, nuevo])
    return responder(intencion, true, `Se creó «${nombre}».`)
  }

  if (intencion === 'agregar-palabras') {
    const nivelId = String(datos.get('nivelId') ?? '')
    const lista = String(datos.get('lista') ?? '')
    if (!niveles.some((n) => n.id === nivelId)) return responder(intencion, false, 'Elige un nivel.')

    // Cada renglón: palabra  o  palabra, pista
    const nuevas: Palabra[] = []
    const omitidas: string[] = []
    for (const renglon of lista.split('\n')) {
      const [crudo, ...resto] = renglon.split(',')
      const texto = (crudo ?? '').trim()
      if (!texto) continue
      const repetida =
        palabras.some((p) => p.nivelId === nivelId && p.texto.toLowerCase() === texto.toLowerCase()) ||
        nuevas.some((p) => p.texto.toLowerCase() === texto.toLowerCase())
      if (!SOLO_LETRAS.test(texto) || repetida) {
        omitidas.push(texto)
        continue
      }
      nuevas.push({ id: crypto.randomUUID(), nivelId, texto, pista: resto.join(',').trim(), oculta: false })
    }
    if (nuevas.length === 0) {
      return responder(intencion, false, 'No se agregó ninguna palabra. Usa solo letras y evita repetidas.')
    }
    guardarPalabras([...palabras, ...nuevas])
    const aviso = omitidas.length > 0 ? ` Omitidas: ${omitidas.join(', ')}.` : ''
    return responder(intencion, true, `Se agregaron ${nuevas.length} palabras.${aviso}`)
  }

  if (intencion === 'alternar-oculta') {
    const id = String(datos.get('id') ?? '')
    guardarPalabras(palabras.map((p) => (p.id === id ? { ...p, oculta: !p.oculta } : p)))
    return responder(intencion, true, 'Visibilidad actualizada.')
  }

  if (intencion === 'eliminar-palabra') {
    const id = String(datos.get('id') ?? '')
    guardarPalabras(palabras.filter((p) => p.id !== id))
    return responder(intencion, true, 'Palabra eliminada.')
  }

  if (intencion === 'eliminar-nivel') {
    const id = String(datos.get('id') ?? '')
    if (palabras.some((p) => p.nivelId === id)) {
      return responder(intencion, false, 'Elimina primero las palabras de ese nivel.')
    }
    guardarNiveles(niveles.filter((n) => n.id !== id))
    return responder(intencion, true, 'Nivel eliminado.')
  }

  if (intencion === 'importar-ejemplo') {
    if (niveles.length > 0 || palabras.length > 0) return responder(intencion, false, 'El catálogo ya tiene datos.')
    await importarEjemplo()
    return responder(intencion, true, 'Se cargó el catálogo de ejemplo.')
  }

  return responder(intencion, false, 'Acción no reconocida.')
}
