import type { ComponentPropsWithoutRef } from 'react'

type ParagraphProps = ComponentPropsWithoutRef<'p'>

export function Paragraph(props: ParagraphProps) {
  return <p {...props} />
}
