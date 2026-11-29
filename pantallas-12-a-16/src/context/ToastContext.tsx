import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { CheckCircle2 } from 'lucide-react'

const Ctx = createContext<(m: string) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null)
  const toast = useCallback((m: string) => {
    setMsg(m)
    setTimeout(() => setMsg(null), 2600)
  }, [])
  return (
    <Ctx.Provider value={toast}>
      {children}
      {msg && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[200] flex -translate-x-1/2 items-center gap-2 rounded-md border border-ok-l bg-ok-b px-5 py-3 text-sm font-semibold text-ok-t shadow-lg">
          <CheckCircle2 size={18} /> {msg}
        </div>
      )}
    </Ctx.Provider>
  )
}
export const useToast = () => useContext(Ctx)
