import type { TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'min-h-32 w-full rounded-xl border border-input bg-card p-4 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-ring',
        className,
      )}
      {...props}
    />
  )
}
