import { useId, useState, type ReactNode } from 'react'
import { FaChevronDown } from 'react-icons/fa6'
import { Button } from '../atoms/Button'

type DisclosureProps = {
  label: string
  description: string
  icon: ReactNode
  children: ReactNode
}

export function Disclosure({ label, description, icon, children }: DisclosureProps) {
  const panelId = useId()
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="option">
      <Button
        aria-expanded={expanded}
        aria-controls={panelId}
        className="option-trigger"
        onClick={() => setExpanded((open) => !open)}
      >
        {icon}
        <span>
          <span>{label}</span>
          <span className="option-description">{description}</span>
        </span>
        <FaChevronDown aria-hidden="true" className="option-chevron" />
      </Button>
      <div id={panelId} hidden={!expanded} className="option-content">
        {children}
      </div>
    </div>
  )
}
