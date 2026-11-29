import { useState } from 'react'
import { Form, useActionData, useNavigation } from 'react-router'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useTheme } from '@/context/ThemeContext'

const CUENTAS_DEMO = [
  { rol: 'Alumno', correo: 'alumno@demo.com' },
  { rol: 'Administrador', correo: 'admin@demo.com' },
  { rol: 'Juez', correo: 'juez@demo.com' },
]

export default function LoginPage() {
  const datosAccion = useActionData() as { error: string } | undefined
  const navegacion = useNavigation()
  const { tema, alternarTema } = useTheme()

  // Componentes controlados: el valor vive en el estado
  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')

  const enviando = navegacion.state === 'submitting'

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-16 items-center justify-between border-b bg-header px-4 md:px-8">
        <span className="font-display text-lg font-extrabold tracking-wide text-brand">SPELLING BEE</span>
        <Button variant="ghost" size="sm" onClick={alternarTema} aria-label="Cambiar tema">
          {tema === 'claro' ? <Moon className="size-4" /> : <Sun className="size-4" />}
        </Button>
      </header>

      <main className="flex flex-1 items-center justify-center p-4">
        <Card className="w-full max-w-md space-y-6 p-8">
          <div className="text-center">
            <CardTitle className="text-2xl">Bienvenido</CardTitle>
            <CardDescription>Ingresa tus datos de acceso</CardDescription>
          </div>

          <Form method="post" className="space-y-4">
            <label className="block space-y-1 text-sm font-semibold">
              Correo electrónico
              <Input
                name="correo"
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="usuario@ejemplo.com"
              />
            </label>
            <label className="block space-y-1 text-sm font-semibold">
              Contraseña
              <Input
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Escribe tu contraseña"
              />
            </label>

            {datosAccion?.error && (
              <p role="alert" className="rounded-xl border border-danger-border bg-danger p-3 text-sm text-danger-foreground">
                {datosAccion.error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={enviando}>
              {enviando ? 'Entrando…' : 'Iniciar sesión'}
            </Button>
          </Form>

          <div className="space-y-2 rounded-xl border border-info-border bg-info p-4 text-info-foreground">
            <p className="text-sm font-bold">Cuentas de prueba (contraseña 1234)</p>
            <div className="flex flex-wrap gap-2">
              {CUENTAS_DEMO.map((cuenta) => (
                <Button
                  key={cuenta.correo}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCorreo(cuenta.correo)
                    setPassword('1234')
                  }}
                >
                  {cuenta.rol}
                </Button>
              ))}
            </div>
          </div>
        </Card>
      </main>
    </div>
  )
}
