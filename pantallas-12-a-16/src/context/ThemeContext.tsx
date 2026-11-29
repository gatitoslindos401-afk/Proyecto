import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type Tema = 'light' | 'dark'
const Ctx = createContext<{ tema: Tema; alternar: () => void } | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(() => {
    const g = localStorage.getItem('tema') as Tema | null
    return g ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  })
  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'dark')
    localStorage.setItem('tema', tema)
  }, [tema])
  return <Ctx.Provider value={{ tema, alternar: () => setTema((t) => (t === 'dark' ? 'light' : 'dark')) }}>{children}</Ctx.Provider>
}
export function useTheme() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useTheme debe usarse dentro de ThemeProvider')
  return c
}
