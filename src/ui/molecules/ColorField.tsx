import { useId } from 'react'
import { FaCheck } from 'react-icons/fa6'
import { Input } from '../atoms/Input'

type ColorFieldProps = {
  label: string
  labelClassName: string
  placeholder?: string
  value: string
  swatches: string[]
  errorId?: string
  onChange: (color: string) => void
}

export function ColorField({ label, labelClassName, placeholder, value, swatches, errorId, onChange }: ColorFieldProps) {
  const inputId = useId()
  const selectedColor = (value.trim() || placeholder)?.toLowerCase()

  return (
    <div>
      <label htmlFor={inputId} className={labelClassName}>
        {label}
      </label>
      <div className="grid gap-3 mt-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
        <Input
          id={inputId}
          placeholder={placeholder}
          value={value}
          aria-invalid={Boolean(errorId)}
          aria-describedby={errorId}
          onChange={({ currentTarget }) => onChange(currentTarget.value)}
        />
        {swatches.length > 0 && (
          <fieldset className="min-w-0" aria-describedby={errorId}>
            <legend className="sr-only">{label} swatches</legend>
            <div className="flex flex-wrap gap-2">
              {swatches.map((color) => (
                <label key={color} className="relative block size-8" title={color}>
                  <input
                    type="radio"
                    name={`${inputId}-swatches`}
                    aria-label={color}
                    value={color}
                    checked={selectedColor === color.toLowerCase()}
                    onChange={() => onChange(color)}
                    className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-full border border-control forced-color-adjust-none forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-[Highlight]"
                    style={{ backgroundColor: color }}
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 peer-checked:opacity-100">
                    <FaCheck className="size-4 rounded-full bg-page p-0.5 text-brand" />
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>
    </div>
  )
}
