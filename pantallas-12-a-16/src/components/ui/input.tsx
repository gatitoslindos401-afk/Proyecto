import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const base = 'w-full rounded-md border border-field bg-card px-3 text-base text-ink shadow-sm placeholder:text-muted aria-[invalid=true]:border-er-l'
export const Input = ({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) => <input className={cn(base, 'h-11', className)} {...p} />
export const Select = ({ className, ...p }: SelectHTMLAttributes<HTMLSelectElement>) => <select className={cn(base, 'h-11', className)} {...p} />
export const Textarea = ({ className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea className={cn(base, 'min-h-22 py-3', className)} {...p} />
export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="mb-4 block text-sm font-semibold">
      <span className="mb-1 block">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm font-normal text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-sm font-normal text-er-t">{error}</span>}
    </label>
  )
}
