import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badge = cva('inline-block whitespace-nowrap rounded-full border px-3 py-0.5 text-xs font-semibold', {
  variants: {
    tone: {
      ok: 'border-ok-l bg-ok-b text-ok-t', er: 'border-er-l bg-er-b text-er-t', wa: 'border-wa-l bg-wa-b text-wa-t',
      in: 'border-in-l bg-in-b text-in-t', ne: 'border-ne-l bg-ne-b text-ne-t',
    },
  },
  defaultVariants: { tone: 'ne' },
})
export const Badge = ({ tone, className, ...p }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badge>) => (
  <span className={cn(badge({ tone }), className)} {...p} />
)
