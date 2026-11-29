import { obtenerJueces } from '@/lib/api'

// Pantalla 21
export async function semblanzaLoader() {
  const jueces = await obtenerJueces()
  return { jueces }
}
