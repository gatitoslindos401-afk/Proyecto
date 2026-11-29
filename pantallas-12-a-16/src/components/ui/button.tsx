import type { ButtonHTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border text-sm font-semibold no-underline shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'border-pri bg-pri text-on-pri hover:border-pri-h hover:bg-pri-h active:bg-pri-a',
        secondary: 'border-field bg-transparent text-ink hover:bg-soft',
        danger: 'border-er-l bg-er-b text-er-t',
      },
      size: { sm: 'h-9 px-3', md: 'h-11 px-5' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)
type Props = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>
export function Button({ className, variant, size, type = 'button', ...p }: Props) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...p} />
}
