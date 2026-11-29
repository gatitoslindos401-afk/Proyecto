import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { guardarTema, obtenerTema } from '@/lib/storage'
import type { Tema } from '@/types'

interface ThemeValor {
  tema: Tema
  alternarTema: () => void
}

const ThemeContext = createContext<ThemeValor | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(() => obtenerTema())

  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'oscuro')
    guardarTema(tema)
  }, [tema])

  const alternarTema = () => setTema((actual) => (actual === 'claro' ? 'oscuro' : 'claro'))

  return <ThemeContext.Provider value={{ tema, alternarTema }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const contexto = useContext(ThemeContext)
  if (!contexto) throw new Error('useTheme debe usarse dentro de ThemeProvider')
  return contexto
}
