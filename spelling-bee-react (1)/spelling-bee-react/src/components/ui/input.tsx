import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-11 w-full rounded-xl border bg-card px-4 text-base text-foreground placeholder:text-muted-foreground',
        'border-input focus-visible:border-ring',
        className,
      )}
      {...props}
    />
  )
}
