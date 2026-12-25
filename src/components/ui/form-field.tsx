import { Input } from "@/components/ui/input"

interface Props extends React.ComponentProps<"input"> {
  name: string
  label: string
  error?: string
}

export function FormField({ name, label, error, className, ...props }: Props) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block font-medium">
        {label}
      </label>
      <Input id={name} name={name} aria-invalid={error ? true : undefined} aria-describedby={error ? `${name}-error` : undefined} {...props} />
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
