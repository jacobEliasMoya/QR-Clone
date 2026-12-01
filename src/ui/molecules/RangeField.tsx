import { useId } from 'react'
import { Input } from '../atoms/Input'

type RangeFieldProps = {
  label: string
  value: number
  min: number
  max: number
  unit: string
  onChange: (value: number) => void
}

export function RangeField({ label, value, min, max, unit, onChange }: RangeFieldProps) {
  const inputId = useId()
  const displayValue = unit === '%' ? `${value}%` : `${value} ${unit}`

  return (
    <div className="mt-4">
      <div className="flex flex-wrap justify-between gap-x-2 gap-y-1">
        <label htmlFor={inputId}>{label}</label>
        <span aria-hidden="true">{displayValue}</span>
      </div>
      <Input
        id={inputId}
        type="range"
        aria-valuetext={displayValue}
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={({ currentTarget }) => onChange(currentTarget.valueAsNumber)}
      />
    </div>
  )
}
