import { Link } from 'react-router';
import { AlertTriangle, ArrowLeft, ShieldAlert } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function AccesoDenegadoPage() {
  return (
    <Card className="max-w-md text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFDBDA] text-[#570210]">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <h1 className="mt-4 text-2xl font-extrabold">403 · Acceso denegado</h1>
      <p className="mt-2 text-sm text-[var(--app-text-muted)]">
        Tu rol actual no cuenta con permisos para acceder a esta vista protegida del concurso
        (RNF-07).
      </p>
      <div className="mt-6">
        <Link to="/login">
          <Button type="button">
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio de sesión
          </Button>
        </Link>
      </div>
    </Card>
  );
}

export function NoEncontradaPage() {
  return (
    <Card className="max-w-md text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFD8BE] text-[#49273F]">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h1 className="mt-4 text-2xl font-extrabold">404 · Página no encontrada</h1>
      <p className="mt-2 text-sm text-[var(--app-text-muted)]">
        La ruta solicitada no existe dentro de la plataforma Spelling Bee.
      </p>
      <div className="mt-6">
        <Link to="/">
          <Button type="button">
            <ArrowLeft className="h-4 w-4" />
            Ir a la pantalla principal
          </Button>
        </Link>
      </div>
    </Card>
  );
}