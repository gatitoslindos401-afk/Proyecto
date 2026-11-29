import { cn } from '@/lib/utils'

interface Props { checked: boolean; onCheckedChange: (checked: boolean) => void; label: string }
export function Switch({ checked, onCheckedChange, label }: Props) {
  return (
    <button
      type="button" role="switch" aria-checked={checked} aria-label={label}
      onClick={() => onCheckedChange(!checked)}
      className={cn('relative h-8 w-13 shrink-0 cursor-pointer rounded-full transition-colors', checked ? 'bg-pri' : 'bg-field')}
    >
      <span className={cn('absolute left-1 top-1 size-6 rounded-full bg-card shadow-sm transition-transform', checked && 'translate-x-5')} />
    </button>
  )
}
