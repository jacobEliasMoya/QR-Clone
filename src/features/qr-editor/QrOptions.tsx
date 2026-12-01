import { useId, useRef } from 'react'
import { FaGear, FaImage } from 'react-icons/fa6'
import { Button } from '../../ui/atoms/Button'
import { Header } from '../../ui/atoms/Header'
import { Input } from '../../ui/atoms/Input'
import { Paragraph } from '../../ui/atoms/Paragraph'
import { ColorField } from '../../ui/molecules/ColorField'
import { Disclosure } from '../../ui/molecules/Disclosure'
import { RangeField } from '../../ui/molecules/RangeField'
import type { QrColorTokens } from './qrColorTokens'
import { MAX_LOGO_SIZE, MAX_QR_MARGIN, MIN_LOGO_SIZE, MIN_QR_MARGIN, STANDARD_QR_MARGIN } from './qrRules'
import { logoFileAccept, type QrLogoState } from './useQrLogo'

type QrOptionsProps = {
  defaults?: QrColorTokens
  foreground: string
  background: string
  colorError?: string
  onForegroundChange: (value: string) => void
  onBackgroundChange: (value: string) => void
  margin: number
  onMarginChange: (value: number) => void
  logoState: QrLogoState
  onLogoChange: (file: File | null) => void
  logoSize: number
  onLogoSizeChange: (value: number) => void
}

export function QrOptions({
  defaults, foreground, background, colorError, onForegroundChange, onBackgroundChange,
  margin, onMarginChange,
  logoState, onLogoChange, logoSize, onLogoSizeChange,
}: QrOptionsProps) {
  const fileInput = useRef<HTMLInputElement>(null)
  const colorErrorId = useId()
  const fileInputId = useId()
  const logoHelpId = useId()
  const logoErrorId = useId()

  const logoError = logoState.status === 'error' ? logoState.message : undefined

  function removeLogo() {
    if (fileInput.current) {
      fileInput.current.value = ''
      fileInput.current.focus()
    }

    onLogoChange(null)
  }

  return (
    <div className="options-list" data-entrance-list>
      <Disclosure label="Colors and spacing" description="Set QR colors and border width." icon={<FaGear aria-hidden="true" />}>
        <Header level={2} className="mt-1 text-lg font-semibold">Colors</Header>
        <ColorField
          label="Background"
          labelClassName="flex items-center gap-2 mt-2"
          placeholder={defaults?.background}
          swatches={defaults?.swatches ?? []}
          value={background}
          errorId={colorError ? colorErrorId : undefined}
          onChange={onBackgroundChange}
        />
        <ColorField
          label="QR modules"
          labelClassName="flex items-center gap-2 mt-4"
          placeholder={defaults?.foreground}
          swatches={defaults?.swatches ?? []}
          value={foreground}
          errorId={colorError ? colorErrorId : undefined}
          onChange={onForegroundChange}
        />
        <Paragraph id={colorErrorId} className={colorError ? 'mt-2 text-danger' : undefined} role="status">
          {colorError && `${colorError} The preview is using the default colors.`}
        </Paragraph>

        <RangeField
          label="Quiet zone"
          description={`The clear border inside the QR image. Use at least ${STANDARD_QR_MARGIN} modules for standard scanning clearance.`}
          value={margin}
          min={MIN_QR_MARGIN}
          max={MAX_QR_MARGIN}
          unit="modules"
          onChange={onMarginChange}
        />
      </Disclosure>

      <Disclosure label="Logo" description="Add an image to the center." icon={<FaImage aria-hidden="true" />}>
        <label htmlFor={fileInputId} className="block font-semibold">Upload logo</label>
        <Input
          ref={fileInput}
          id={fileInputId}
          type="file"
          aria-describedby={logoError ? `${logoHelpId} ${logoErrorId}` : logoHelpId}
          aria-invalid={Boolean(logoError)}
          accept={logoFileAccept}
          onChange={({ currentTarget }) => {
            const file = currentTarget.files?.[0]
            if (file) onLogoChange(file)
          }}
        />
        <Paragraph id={logoHelpId} className="mt-2 text-ink-muted">PNG, JPEG, or WebP, up to 2 MB.</Paragraph>

        <Paragraph
          id={logoErrorId}
          className={logoError ? 'mt-2 text-danger' : logoState.status === 'loading' ? 'mt-2' : undefined}
          role="status"
        >
          {logoError ?? (logoState.status === 'loading' ? 'Loading logo...' : undefined)}
        </Paragraph>

        {logoState.status !== 'empty' && <Button onClick={removeLogo}>Remove logo</Button>}
        {logoState.status === 'ready' && (
          <RangeField
            label="Logo size"
            value={logoSize}
            min={MIN_LOGO_SIZE}
            max={MAX_LOGO_SIZE}
            unit="%"
            onChange={onLogoSizeChange}
          />
        )}
      </Disclosure>
    </div>
  )
}
