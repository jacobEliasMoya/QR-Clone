import { forwardRef, type ComponentPropsWithoutRef } from 'react'

type InputProps = ComponentPropsWithoutRef<'input'>

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className = '', type = 'text', ...props },
  ref,
) {
  const inputStyles = type === 'file'
    ? 'p-2 bg-panel-muted hover:bg-panel mt-2 w-full file:mr-1 file:rounded-sm file:border file:border-control file:bg-page file:px-1'
    : 'p-4 rounded-sm tracking-wide w-full border-2 border-control'

  return <input {...props} ref={ref} type={type} className={`${inputStyles} ${className}`} />
})
