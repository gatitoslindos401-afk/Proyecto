import { Form, redirect, useActionData, type ActionFunctionArgs } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/table'
import { Field, Input } from '@/components/ui/input'
import { homeDe, login } from '@/lib/auth'

// Action: lee el formulario con request.formData() y redirige según el rol
export async function loginAction({ request }: ActionFunctionArgs) {
  const fd = await request.formData()
  const sesion = login(String(fd.get('email') ?? ''), String(fd.get('password') ?? ''))
  if (!sesion) return { error: 'Correo o contraseña incorrectos.' }
  return redirect(homeDe(sesion.rol))
}

export default function LoginPage() {
  const data = useActionData() as { error?: string } | undefined
  return (
    <div className="mx-auto mt-10 max-w-md">
      <Card>
        <h1 className="mb-1 text-3xl">Iniciar sesión</h1>
        <p className="mb-6 text-sm text-muted">Demo: profesor@demo.com o admin@demo.com, contraseña 1234.</p>
        {data?.error && <div role="alert" className="mb-4 rounded-md border border-er-l bg-er-b px-4 py-3 text-sm text-er-t">{data.error}</div>}
        <Form method="post">
          <Field label="Correo"><Input name="email" type="email" required /></Field>
          <Field label="Contraseña"><Input name="password" type="password" required /></Field>
          <Button type="submit" className="w-full">Entrar</Button>
        </Form>
      </Card>
    </div>
  )
}
