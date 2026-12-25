interface Props {
  name: string
  value: string
  checked: boolean
  onSelect: (value: string) => void
  title: string
  description: string
  aside?: string
}

export function OptionCard({ name, value, checked, onSelect, title, description, aside }: Props) {
  return (
    <label className="flex cursor-pointer items-center gap-4 rounded-2xl border border-input p-4 has-checked:border-primary has-checked:ring-1 has-checked:ring-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onSelect(value)} className="size-5 accent-primary outline-none" />
      <span className="flex-1">
        <span className="block font-medium tabular-nums">{title}</span>
        <span className="block text-muted-foreground">{description}</span>
      </span>
      {aside && <span className="tabular-nums">{aside}</span>}
    </label>
  )
}
