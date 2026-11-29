import type { HTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const badgeVariants = cva('inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-bold', {
  variants: {
    variant: {
      success: 'border-success-border bg-success text-success-foreground',
      warning: 'border-warning-border bg-warning text-warning-foreground',
      danger: 'border-danger-border bg-danger text-danger-foreground',
      info: 'border-info-border bg-info text-info-foreground',
      neutral: 'border-neutral-border bg-neutral text-neutral-foreground',
    },
  },
  defaultVariants: { variant: 'neutral' },
})

type Props = HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>

export function Badge({ className, variant, ...props }: Props) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
