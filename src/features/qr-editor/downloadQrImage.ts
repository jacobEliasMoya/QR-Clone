import jsQR from 'jsqr'
import { drawQrArtwork, getQrGridSize, renderQrSvg, type QrArtwork } from './qrArtwork'
import { QR_PREVIEW_SIZE } from './qrRules'

const png = { label: 'PNG', mime: 'image/png', extension: 'png' } as const
const svg = { label: 'SVG', mime: 'image/svg+xml', extension: 'svg' } as const
const formats = [
  png,
  { label: 'JPEG', mime: 'image/jpeg', extension: 'jpg' },
  { label: 'WebP', mime: 'image/webp', extension: 'webp' },
  svg,
] as const

type QrImageFormat = (typeof formats)[number]

export type QrDownloadResult =
  | { status: 'verified' }
  | { status: 'error'; message: string }

export function getQrImageFormats() {
  try {
    const sample = document.createElement('canvas')
    sample.width = sample.height = 1
    return formats.filter((format) => (
      format === png || format === svg || sample.toDataURL(format.mime).startsWith(`data:${format.mime};`)
    ))
  } catch {
    return [png, svg]
  }
}

function renderQrRaster(context: CanvasRenderingContext2D, artwork: QrArtwork, size: number, mime: string) {
  drawQrArtwork(context, artwork, size)
  return new Promise<Blob | null>((resolve) => context.canvas.toBlob(resolve, mime, 0.98))
}

async function getQrFilename(url: string, extension: QrImageFormat['extension']) {
  const { hostname } = new URL(url)
  // Load the suffix list on demand and keep the export usable if it is unavailable.
  const domain = await import('tldts')
    .then(({ getDomainWithoutSuffix }) => getDomainWithoutSuffix(hostname, {
      allowPrivateDomains: true,
      extractHostname: false,
    }))
    .catch(() => null)

  const name = (domain || hostname).replace(/[^a-z0-9-]+/gi, '-').slice(0, 80).replace(/^-+|-+$/g, '')
  return `${name || 'link'}-qr.${extension}`
}

export async function downloadQrImage(
  artwork: QrArtwork, rasterSize: number, format: QrImageFormat, signal: AbortSignal,
): Promise<QrDownloadResult | undefined> {
  let imageUrl: string | undefined

  try {
    const isVector = format.mime === svg.mime
    const gridSize = getQrGridSize(artwork)
    const size = isVector ? Math.floor(QR_PREVIEW_SIZE / gridSize) * gridSize : rasterSize
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const context = canvas.getContext('2d', { willReadFrequently: true })

    if (!context) {
      return { status: 'error', message: 'Your browser could not create the image. Try reloading the page.' }
    }

    const file = isVector
      ? new Blob([renderQrSvg(artwork)], { type: format.mime })
      : await renderQrRaster(context, artwork, size, format.mime)
    if (signal.aborted) return undefined

    if (file?.type !== format.mime) {
      return { status: 'error', message: `Your browser could not save a ${format.label}. Choose another image type.` }
    }

    // Verify the encoded file so compression problems are caught before it is saved.
    imageUrl = URL.createObjectURL(file)
    const image = new Image()
    image.src = imageUrl
    const [filename] = await Promise.all([getQrFilename(artwork.url, format.extension), image.decode()])
    if (signal.aborted) return undefined

    if (!isVector && (image.naturalWidth !== size || image.naturalHeight !== size)) {
      return { status: 'error', message: 'The downloaded image would have the wrong dimensions. Try another size.' }
    }

    context.clearRect(0, 0, size, size)
    context.drawImage(image, 0, 0, size, size)
    const { data } = context.getImageData(0, 0, size, size)
    const decoded = jsQR(data, size, size, { inversionAttempts: 'dontInvert' })

    if (!decoded) {
      return {
        status: 'error',
        message: `This ${format.label} did not decode to your link. Try ${isVector ? '' : 'a larger size, '}a smaller logo or stronger contrast.`,
      }
    }

    if (decoded.data !== artwork.url) {
      return { status: 'error', message: 'The image contains a different link. Edit the URL and try again.' }
    }

    const link = document.createElement('a')
    link.href = imageUrl
    link.download = filename
    link.click()
    window.setTimeout(URL.revokeObjectURL, 30_000, imageUrl)
    imageUrl = undefined

    return { status: 'verified' }
  } catch {
    return { status: 'error', message: 'Your browser could not finish the image. Try another size or image type.' }
  } finally {
    if (imageUrl) URL.revokeObjectURL(imageUrl)
  }
}
