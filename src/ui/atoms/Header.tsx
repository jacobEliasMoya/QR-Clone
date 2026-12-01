import type { ComponentPropsWithoutRef } from 'react'

type HeaderProps = ComponentPropsWithoutRef<'h1'> & {
  level: 1 | 2 | 3 | 4 | 5 | 6
}

export function Header({ level, ...props }: HeaderProps) {
  const Tag = `h${level}` as const

  return <Tag {...props} />
}
