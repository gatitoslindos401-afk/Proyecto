import { Form, Link, useActionData, useNavigation } from 'react-router';
import { KeyRound, MonitorPlay, ShieldCheck, UserCheck } from 'lucide-react';
import { USUARIOS_DEMO } from '@/data/mockConcurso';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export function LoginPage() {
  const actionData = useActionData() as { error?: string } | undefined;
  const navigation = useNavigation();
  const enviando = navigation.state === 'submitting';

  return (
    <div className="grid w-full max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
      <Card className="flex flex-col justify-between">
        <div>
          <Badge tipo="info">Módulo Concurso en Vivo · ERS v1.2</Badge>
          <h1 className="mt-3 text-3xl font-extrabold text-[var(--app-text)]">
            Iniciar sesión
          </h1>
          <p className="mt-2 text-sm text-[var(--app-text-muted)]">
            Accede como Administrador del certamen o Juez evaluador para gestionar turnos,
            calificaciones y resultados.
          </p>

          {actionData?.error && (
            <div
              role="alert"
              className="mt-4 rounded-[12px] border border-[#DB7F8E] bg-[#FFDBDA] p-3.5 text-sm font-medium text-[#570210]"
            >
              {actionData.error}
            </div>
          )}

          {/* Formulario gestionado mediante <Form> y action de React Router */}
          <Form method="post" className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="nombreUsuario"
                className="mb-1.5 block text-sm font-semibold text-[var(--app-text)]"
              >
                Usuario institucional
              </label>
              <input
                id="nombreUsuario"
                name="nombreUsuario"
                type="text"
                required
                defaultValue="adminConcurso"
                placeholder="Ej. adminConcurso o juez1"
                className="min-h-[44px] w-full rounded-[12px] border border-[var(--app-input-border)] bg-[var(--app-surface)] px-3.5 text-base text-[var(--app-text)]"
              />
            </div>

            <div>
              <label
                htmlFor="contrasena"
                className="mb-1.5 block text-sm font-semibold text-[var(--app-text)]"
              >
                Contraseña
              </label>
              <input
                id="contrasena"
                name="contrasena"
                type="password"
                required
                defaultValue="Nova2026*"
                className="min-h-[44px] w-full rounded-[12px] border border-[var(--app-input-border)] bg-[var(--app-surface)] px-3.5 text-base text-[var(--app-text)]"
              />
            </div>

            <Button type="submit" className="w-full" disabled={enviando}>
              <KeyRound className="h-4 w-4" />
              {enviando ? 'Verificando credenciales...' : 'Entrar al sistema'}
            </Button>
          </Form>
        </div>

        <div className="mt-6 border-t border-[var(--app-border)] pt-4">
          <Link
            to="/proyeccion"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] border border-[#9381FF] bg-[#F3EEF6] dark:bg-[#3B283C] px-4 text-sm font-bold text-[#4B2138] dark:text-[#FADCD5]"
          >
            <MonitorPlay className="h-4 w-4" />
            Abrir Pantalla 22: Proyección Pública 16:9 (Solo lectura)
          </Link>
        </div>
      </Card>

      {/* Tarjeta de acceso rápido por rol para pruebas de las pantallas 17, 18 y 20 */}
      <Card destacada>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#6D3C52] dark:text-[#FADCD5]" />
          <h2 className="text-xl font-bold">Cuentas de prueba por rol</h2>
        </div>
        <p className="mt-1.5 text-sm text-[var(--app-text-muted)]">
          Selecciona un perfil para ingresar directamente con persistencia en{' '}
          <code className="font-mono text-xs">localStorage</code>:
        </p>

        <div className="mt-4 space-y-3">
          {USUARIOS_DEMO.map((u) => (
            <Form method="post" key={u.id}>
              <input type="hidden" name="nombreUsuario" value={u.nombreUsuario} />
              <input type="hidden" name="contrasena" value="Nova2026*" />
              <button
                type="submit"
                className="flex min-h-[52px] w-full cursor-pointer items-center justify-between rounded-[12px] border border-[var(--app-border)] bg-[var(--app-surface)] p-3.5 text-left transition-colors hover:border-[#9381FF] hover:bg-[#F3EEF6] dark:hover:bg-[#4B2138]"
              >
                <div className="flex items-center gap-3">
                  <UserCheck className="h-5 w-5 text-[#6D3C52] dark:text-[#FADCD5]" />
                  <div>
                    <p className="text-sm font-bold text-[var(--app-text)]">
                      {u.nombreCompleto}
                    </p>
                    <p className="text-xs text-[var(--app-text-muted)]">
                      Usuario: {u.nombreUsuario}
                    </p>
                  </div>
                </div>
                <Badge tipo={u.rol === 'administrador' ? 'advertencia' : 'info'}>
                  {u.rol === 'administrador' ? 'Admin (P17/18)' : 'Juez (P20/18)'}
                </Badge>
              </button>
            </Form>
          ))}
        </div>
      </Card>
    </div>
  );
}