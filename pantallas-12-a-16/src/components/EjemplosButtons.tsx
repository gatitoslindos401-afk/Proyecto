import { Button } from '@/components/ui/button'
import { ejemploCompleto, ejemploInicial, useConcurso } from '@/context/ConcursoContext'
import { useToast } from '@/context/ToastContext'

// Botones para probar: carga datos de ejemplo completos o vuelve al ejemplo con pendientes
export function EjemplosButtons() {
  const { dispatch } = useConcurso()
  const toast = useToast()
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" size="sm" onClick={() => { dispatch({ type: 'reset', state: ejemploCompleto() }); toast('Ejemplo completo cargado: ya puedes publicar') }}>Cargar ejemplo completo</Button>
      <Button variant="secondary" size="sm" onClick={() => { dispatch({ type: 'reset', state: ejemploInicial() }); toast('Ejemplo con pendientes cargado') }}>Ejemplo con pendientes</Button>
    </div>
  )
}
