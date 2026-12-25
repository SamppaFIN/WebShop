import { Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

interface Props {
  label: string
  value: number
  max: number
  onChange: (value: number) => void
  className?: string
}

export function QuantityStepper({ label, value, max, onChange, className }: Props) {
  const button =
    "flex h-full w-10 cursor-pointer items-center justify-center rounded-full hover:bg-foreground/10 disabled:cursor-not-allowed disabled:opacity-35"
  return (
    <div role="group" aria-label={`Määrä: ${label}`} className={cn("inline-flex h-10 items-center rounded-full border border-input", className)}>
      <button type="button" aria-label="Vähennä" className={button} disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus className="size-4" aria-hidden />
      </button>
      <span aria-live="polite" className="w-7 text-center font-medium tabular-nums">
        {value}
      </span>
      <button type="button" aria-label="Lisää" className={button} disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  )
}
