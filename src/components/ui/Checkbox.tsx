import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { Check } from 'lucide-react';

interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id?: string;
  label: string;
}

export function Checkbox({ checked, onCheckedChange, id, label }: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 select-none"
    >
      <BaseCheckbox.Root
        id={id}
        checked={checked}
        onCheckedChange={(val) => onCheckedChange(Boolean(val))}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border transition-colors ${
          checked
            ? 'border-[#6D3C52] bg-[#6D3C52] text-[#F8F7FF]'
            : 'border-[var(--app-input-border)] bg-[var(--app-surface)]'
        }`}
      >
        <BaseCheckbox.Indicator>
          <Check className="h-4 w-4 stroke-[2.75]" />
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      <span className="text-sm font-medium text-[var(--app-text)]">{label}</span>
    </label>
  );
}