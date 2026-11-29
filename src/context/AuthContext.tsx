import React, { createContext, useContext, useEffect, useState } from 'react';
import { Usuario } from '@/types/concurso';
import {
  guardarSesionUsuario,
  limpiarSesionUsuario,
  obtenerSesionGuardada,
} from '@/utils/authStorage';

interface AuthContextValue {
  usuario: Usuario | null;
  iniciarSesion: (usuario: Usuario) => void;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => obtenerSesionGuardada());

  useEffect(() => {
    const sincronizar = () => setUsuario(obtenerSesionGuardada());
    window.addEventListener('sb-auth-changed', sincronizar);
    window.addEventListener('storage', sincronizar);
    return () => {
      window.removeEventListener('sb-auth-changed', sincronizar);
      window.removeEventListener('storage', sincronizar);
    };
  }, []);

  const iniciarSesion = (nuevoUsuario: Usuario) => {
    guardarSesionUsuario(nuevoUsuario);
    setUsuario(nuevoUsuario);
  };

  const cerrarSesion = () => {
    limpiarSesionUsuario();
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}