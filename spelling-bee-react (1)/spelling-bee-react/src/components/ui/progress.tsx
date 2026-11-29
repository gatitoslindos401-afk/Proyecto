import { Progress as ProgressPrimitive } from '@base-ui/react/progress'
import { cn } from '@/lib/utils'

// shadcn/ui sobre Base UI
export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <ProgressPrimitive.Root value={value} className={cn('w-full', className)}>
      <ProgressPrimitive.Track className="block h-3 w-full overflow-hidden rounded-full bg-muted">
        <ProgressPrimitive.Indicator className="block h-full rounded-full bg-bar transition-all" />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}
