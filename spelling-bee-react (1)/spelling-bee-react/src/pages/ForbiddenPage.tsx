import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="flex max-w-md flex-col items-center gap-3 p-10 text-center">
        <span className="rounded-2xl bg-muted px-6 py-3 font-display text-4xl font-bold text-brand">403</span>
        <CardTitle>Acceso denegado</CardTitle>
        <CardDescription>No tienes permisos para acceder a esta sección.</CardDescription>
        <Link to="/" className={buttonVariants({ size: 'lg' })}>
          Volver al inicio
        </Link>
      </Card>
    </div>
  )
}
