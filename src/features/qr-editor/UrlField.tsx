import { useId } from 'react'
import { Input } from '../../ui/atoms/Input'
import { Paragraph } from '../../ui/atoms/Paragraph'
import type { QrUrlResult } from './qrRules'

type UrlFieldProps = {
  value: string
  result: QrUrlResult
  onChange: (value: string) => void
}

export function UrlField({ value, result, onChange }: UrlFieldProps) {
  const inputId = useId()
  const helpId = useId()
  const statusId = useId()
  const invalid = result.status === 'invalid'

  return (
    <div>
      <label htmlFor={inputId} className="editor-label">Destination URL</label>
      <Paragraph id={helpId} className="editor-help">
        Paste the full link, including https:// or http://.
      </Paragraph>
      <Input
        id={inputId}
        name="urlInput"
        type="url"
        inputMode="url"
        placeholder="https://example.com"
        autoComplete="url"
        spellCheck={false}
        aria-invalid={invalid}
        aria-describedby={`${helpId} ${statusId}`}
        value={value}
        onChange={({ currentTarget }) => onChange(currentTarget.value)}
      />
      <Paragraph id={statusId} role="status" className={`editor-status ${invalid ? 'text-danger' : 'text-success'}`}>
        {invalid && result.message}
        {result.status === 'ready' && 'Link ready'}
      </Paragraph>
    </div>
  )
}
