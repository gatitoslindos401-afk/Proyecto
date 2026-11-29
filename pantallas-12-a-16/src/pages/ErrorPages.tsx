import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/table'

function Msg({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="mx-auto mt-10 max-w-md text-center">
      <Card><h1 className="text-3xl">{titulo}</h1><p className="my-3 text-muted">{texto}</p><Link to="/" className={buttonVariants()}>Volver al inicio</Link></Card>
    </div>
  )
}
export const NotFoundPage = () => <Msg titulo="Página no encontrada" texto="La ruta que buscas no existe." />
export const ForbiddenPage = () => <Msg titulo="Acceso denegado" texto="Tu rol no tiene permiso para ver esta pantalla." />
export function RouteErrorPage() {
  const e = useRouteError()
  return isRouteErrorResponse(e) && e.status === 404 ? <NotFoundPage /> : <Msg titulo="Algo salió mal" texto="Intenta recargar la página." />
}
