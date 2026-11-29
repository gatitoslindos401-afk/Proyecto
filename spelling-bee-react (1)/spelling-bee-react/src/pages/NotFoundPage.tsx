import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'

// Ruta comodín "*"
export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="flex max-w-md flex-col items-center gap-3 p-10 text-center">
        <span className="rounded-2xl bg-muted px-6 py-3 font-display text-4xl font-bold text-brand">404</span>
        <CardTitle>Página no encontrada</CardTitle>
        <CardDescription>La dirección que intentas abrir no existe o no está disponible.</CardDescription>
        <Link to="/login" className={buttonVariants({ size: 'lg' })}>
          Ir al inicio de sesión
        </Link>
      </Card>
    </div>
  )
}
