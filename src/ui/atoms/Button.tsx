import type { ComponentPropsWithoutRef } from 'react'

type ButtonProps = ComponentPropsWithoutRef<'button'>

export function Button({ className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`p-4 bg-brand hover:bg-brand-hover text-on-brand rounded-sm mt-3 cursor-pointer ${className}`}
    />
  )
}
