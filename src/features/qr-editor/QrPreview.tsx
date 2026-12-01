import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { FaDownload, FaQrcode } from 'react-icons/fa6'
import { Button } from '../../ui/atoms/Button'
import { Header } from '../../ui/atoms/Header'
import { Paragraph } from '../../ui/atoms/Paragraph'
import { downloadQrImage, getQrImageFormats, type QrDownloadResult } from './downloadQrImage'
import { drawQrArtwork, encodeQrSymbol, type QrArtwork } from './qrArtwork'
import { DEFAULT_QR_EXPORT_SIZE, QR_EXPORT_SIZES, QR_PREVIEW_SIZE } from './qrRules'
import type { QrLogo } from './useQrLogo'

type QrPreviewProps = {
  url?: string
  foreground?: string
  background?: string
  margin: number
  logo?: QrLogo
  logoSize: number
  pending: boolean
  blockedReason?: string
}

export function QrPreview({
  url, foreground, background, margin,
  logo, logoSize,
  pending, blockedReason,
}: QrPreviewProps) {
  const headingId = useId()
  const statusId = useId()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const exportRequest = useRef<AbortController | null>(null)
  const [formats] = useState(getQrImageFormats)
  const [format, setFormat] = useState(formats[0])
  const [size, setSize] = useState(DEFAULT_QR_EXPORT_SIZE)
  const [preparing, setPreparing] = useState(false)
  const [failedPreview, setFailedPreview] = useState<string | null>(null)
  const [download, setDownload] = useState<{ key: string; result: QrDownloadResult } | null>(null)

  const isVector = format.extension === 'svg'
  const previewKey = JSON.stringify([url, foreground, background, margin, logo?.image.src, logoSize])
  const exportKey = JSON.stringify([previewKey, isVector ? null : size, format.mime])
  const hasLogo = Boolean(logo)
  const symbol = useMemo(() => url ? encodeQrSymbol(url, hasLogo) : undefined, [url, hasLogo])

  const artwork = useMemo<QrArtwork | undefined>(() => {
    if (!url || symbol?.status !== 'ready' || !foreground || !background) return undefined

    return { url, modules: symbol.modules, foreground, background, margin, logo, logoSize }
  }, [url, symbol, foreground, background, margin, logo, logoSize])

  useLayoutEffect(() => {
    if (!artwork || !canvasRef.current) return

    try {
      const context = canvasRef.current.getContext('2d')
      if (!context) {
        setFailedPreview(previewKey)
        return
      }

      drawQrArtwork(context, artwork, QR_PREVIEW_SIZE)
      setFailedPreview(null)
    } catch {
      setFailedPreview(previewKey)
    }
  }, [artwork, previewKey])

  const issue = blockedReason ?? (symbol?.status === 'error' ? symbol.message : undefined)
  const previewUnavailable = failedPreview === previewKey
  const downloadDisabled = Boolean(issue) || pending || !artwork
  // Cancel verification when any input used for the file changes.
  useLayoutEffect(() => () => exportRequest.current?.abort(), [exportKey, downloadDisabled])

  const result = !downloadDisabled && download?.key === exportKey ? download.result : undefined

  let statusMessage = url ? issue : undefined
  if (preparing && !downloadDisabled) {
    statusMessage = 'Verifying your image...'
  } else if (url && !issue && pending) {
    statusMessage = 'Preparing the preview...'
  } else if (url && !issue && previewUnavailable && !result) {
    statusMessage = 'The preview is unavailable. Try downloading the image.'
  }

  async function handleDownload() {
    if (!artwork || downloadDisabled || exportRequest.current) return

    const request = new AbortController()
    exportRequest.current = request
    setDownload(null)
    setPreparing(true)

    try {
      const result = await downloadQrImage(artwork, size, format, request.signal)
      if (result && !request.signal.aborted) setDownload({ key: exportKey, result })
    } finally {
      exportRequest.current = null
      setPreparing(false)
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="preview-card"
    >
      <Header id={headingId} level={2} className="preview-title" data-entrance>Live preview</Header>
      <div className="preview-stage" data-entrance>
        <div hidden={Boolean(artwork && !previewUnavailable)} className="preview-empty">
          <FaQrcode aria-hidden="true" />
          {!url && <Paragraph>Add a link to see your code.</Paragraph>}
        </div>
        <div hidden={!artwork || previewUnavailable} className="preview-artwork">
          <canvas
            ref={canvasRef}
            width={QR_PREVIEW_SIZE}
            height={QR_PREVIEW_SIZE}
            role="img"
            aria-label="Generated QR code"
            className="block w-full h-auto"
          />
        </div>
      </div>

      <div className="preview-export-options" data-entrance-list>
        {!isVector && (
          <label>
            Size (square)
            <select value={size} onChange={({ currentTarget }) => setSize(Number(currentTarget.value))}>
              {QR_EXPORT_SIZES.map((option) => <option key={option} value={option}>{option} px</option>)}
            </select>
          </label>
        )}
        <label>
          Image type
          <select
            value={format.mime}
            onChange={({ currentTarget }) => {
              const selected = formats.find(({ mime }) => mime === currentTarget.value)
              if (selected) setFormat(selected)
            }}
          >
            {formats.map(({ label, mime }) => <option key={mime} value={mime}>{label}</option>)}
          </select>
        </label>
      </div>

      <Button
        className="preview-download"
        data-entrance
        disabled={downloadDisabled}
        aria-disabled={preparing || undefined}
        aria-describedby={statusId}
        onClick={handleDownload}
      >
        <FaDownload aria-hidden="true" />
        <span>Download {format.label}</span>
      </Button>

      <Paragraph
        id={statusId}
        role="status"
        className={`editor-status ${
          issue || result?.status === 'error'
            ? 'preview-error'
            : result?.status === 'verified' ? 'preview-success' : ''
        }`}
      >
        {statusMessage}
        {result?.status === 'error' && result.message}
        {result?.status === 'verified' && `The ${format.label} decoded to your link.`}
      </Paragraph>

      {url && (
        <details className="encoded-link">
          <summary>Encoded link</summary>
          <Paragraph className="wrap-anywhere">{url}</Paragraph>
        </details>
      )}
    </section>
  )
}
