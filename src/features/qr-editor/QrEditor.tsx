import { useState } from 'react'
import { useQrColorTokens } from './qrColorTokens'
import { QrOptions } from './QrOptions'
import { QrPreview } from './QrPreview'
import { DEFAULT_LOGO_SIZE, STANDARD_QR_MARGIN, validateQrColors, validateQrUrl } from './qrRules'
import { UrlField } from './UrlField'
import { useQrLogo } from './useQrLogo'

export function QrEditor() {
  const [draft, setDraft] = useState('')
  const [foregroundDraft, setForeground] = useState('')
  const [backgroundDraft, setBackground] = useState('')
  const [margin, setMargin] = useState(STANDARD_QR_MARGIN)

  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoSize, setLogoSize] = useState(DEFAULT_LOGO_SIZE)

  const palette = useQrColorTokens()
  const logoState = useQrLogo(logoFile)

  const urlResult = validateQrUrl(draft)
  const defaults = palette.status === 'ready' ? palette.colors : undefined
  const colorResult = defaults && validateQrColors(
    foregroundDraft.trim() || defaults.foreground,
    backgroundDraft.trim() || defaults.background,
  )
  const previewColors = colorResult?.status === 'ready' ? colorResult : defaults
  const colorError = colorResult?.status === 'invalid' ? colorResult.message : undefined

  let blockedReason: string | undefined
  if (palette.status === 'error') {
    blockedReason = palette.message
  } else if (colorError) {
    blockedReason = 'Fix the QR colors before downloading.'
  } else if (logoState.status === 'error') {
    blockedReason = 'Choose another logo or remove it before downloading.'
  }

  return (
    <section aria-label="QR code editor" className="editor-grid">
      <div className="editor-link" data-entrance>
        <UrlField value={draft} result={urlResult} onChange={setDraft} />
      </div>

      {/* Keep the download ahead of optional settings in keyboard and mobile reading order. */}
      <div className="editor-preview">
        <QrPreview
          url={urlResult.status === 'ready' ? urlResult.url : undefined}
          foreground={previewColors?.foreground}
          background={previewColors?.background}
          margin={margin}
          logo={logoState.status === 'ready' ? logoState.logo : undefined}
          logoSize={logoSize}
          pending={palette.status === 'loading' || logoState.status === 'loading'}
          blockedReason={blockedReason}
        />
      </div>

      <div className="editor-options">
        <QrOptions
          defaults={defaults}
          foreground={foregroundDraft}
          background={backgroundDraft}
          colorError={colorError}
          onForegroundChange={setForeground}
          onBackgroundChange={setBackground}
          margin={margin}
          onMarginChange={setMargin}
          logoState={logoState}
          onLogoChange={setLogoFile}
          logoSize={logoSize}
          onLogoSizeChange={setLogoSize}
        />
      </div>
    </section>
  )
}
