import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'

export default function ErrorPage() {
  const error = useRouteError()
  const detalle = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Ocurrió un error inesperado.'

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="flex max-w-md flex-col items-center gap-3 p-10 text-center">
        <CardTitle>Algo salió mal</CardTitle>
        <CardDescription>{detalle}</CardDescription>
        <Link to="/" className={buttonVariants({ size: 'lg' })}>
          Volver al inicio
        </Link>
      </Card>
    </div>
  )
}
