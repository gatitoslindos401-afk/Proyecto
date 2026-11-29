import type { ReactNode } from 'react'
import { ThemeProvider } from '@/context/ThemeContext'
import { ToastProvider } from '@/context/ToastContext'
import { WordsProvider } from '@/context/WordsContext'
import { ConcursoProvider } from '@/context/ConcursoContext'

// Todos los providers juntos; el RouterProvider va dentro (ver main.tsx)
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <WordsProvider>
          <ConcursoProvider>{children}</ConcursoProvider>
        </WordsProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
