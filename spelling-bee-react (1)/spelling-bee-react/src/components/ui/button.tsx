import type { ButtonHTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

// Alturas de la guía de diseño: 36 / 44 / 52 px
export const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-[#4b2138]',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-[#765d67]',
        outline: 'border-2 border-brand bg-card text-brand hover:bg-muted',
        ghost: 'text-brand hover:bg-muted',
        soft: 'bg-muted text-brand hover:bg-border',
      },
      size: {
        sm: 'h-9 px-4 text-sm',
        default: 'h-11 px-5 text-base',
        lg: 'h-[52px] px-6 text-base',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

type Props = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>

export function Button({ className, variant, size, type = 'button', ...props }: Props) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
