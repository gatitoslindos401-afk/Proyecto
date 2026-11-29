import { useEffect, type ReactNode } from 'react'

interface Props { open: boolean; onClose: () => void; title: string; children: ReactNode }
export function Dialog({ open, onClose, title, children }: Props) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1B0C1A]/60 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-lg overflow-auto rounded-xl border border-line bg-card p-5 shadow-lg sm:p-8">
        <h2 className="mb-4 text-2xl">{title}</h2>
        {children}
      </div>
    </div>
  )
}
export const DialogActions = ({ children }: { children: ReactNode }) => <div className="mt-6 flex flex-wrap justify-end gap-3">{children}</div>
