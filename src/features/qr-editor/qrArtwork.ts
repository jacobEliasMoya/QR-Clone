import { create, type BitMatrix } from 'qrcode'
import type { QrLogo } from './useQrLogo'

type QrSymbolResult =
  | { status: 'ready'; modules: BitMatrix }
  | { status: 'error'; message: string }

export type QrArtwork = {
  url: string
  modules: BitMatrix
  foreground: string
  background: string
  margin: number
  logo?: QrLogo
  logoSize: number
}

export function encodeQrSymbol(url: string, hasLogo: boolean): QrSymbolResult {
  try {
    const symbol = create(url, { errorCorrectionLevel: hasLogo ? 'H' : 'M' })

    if (!hasLogo) {
      // Keep the smallest symbol that can fit the link and boost correction within that version.
      for (const level of ['H', 'Q'] as const) {
        try {
          const boosted = create(url, { errorCorrectionLevel: level, version: symbol.version })
          return { status: 'ready', modules: boosted.modules }
        } catch {
          // This version may have room at a lower correction level.
        }
      }
    }

    return { status: 'ready', modules: symbol.modules }
  } catch {
    return { status: 'error', message: 'The QR code could not be generated. Try a shorter link.' }
  }
}

export function getQrGridSize({ modules, margin }: QrArtwork) {
  return modules.size + margin * 2
}

function forEachDarkModule(modules: BitMatrix, draw: (column: number, row: number) => void) {
  for (let row = 0; row < modules.size; row++) {
    for (let column = 0; column < modules.size; column++) {
      if (modules.get(row, column)) draw(column, row)
    }
  }
}

function getLogoPlacement(artwork: QrArtwork, logo: QrLogo) {
  const { modules, margin, logoSize } = artwork
  const scale = getQrGridSize(artwork) * logoSize / (100 * Math.max(logo.width, logo.height))
  const width = logo.width * scale
  const height = logo.height * scale
  const x = margin + (modules.size - width) / 2
  const y = margin + (modules.size - height) / 2
  const backingX = Math.floor(x)
  const backingY = Math.floor(y)

  return {
    x, y, width, height, backingX, backingY,
    backingWidth: Math.ceil(x + width) - backingX,
    backingHeight: Math.ceil(y + height) - backingY,
  }
}

export function drawQrArtwork(context: CanvasRenderingContext2D, artwork: QrArtwork, size: number) {
  const { modules, margin, foreground, background, logo } = artwork
  const totalModules = getQrGridSize(artwork)

  if (size < totalModules) throw new RangeError('The canvas is too small for the QR modules.')

  // Reserve the quiet zone, then spread rounding across the grid to keep every edge sharp.
  const border = Math.ceil(margin * size / totalModules)
  const modulePixels = (size - 2 * border) / modules.size
  const toPixels = (unit: number) => border + (unit - margin) * modulePixels
  const edge = (unit: number) => Math.round(toPixels(unit))

  function fillModules(x: number, y: number, width: number, height: number) {
    const left = edge(x)
    const top = edge(y)
    context.fillRect(left, top, edge(x + width) - left, edge(y + height) - top)
  }

  context.fillStyle = background
  context.fillRect(0, 0, size, size)
  context.fillStyle = foreground

  forEachDarkModule(modules, (column, row) => {
    fillModules(margin + column, margin + row, 1, 1)
  })

  if (!logo) return

  const placement = getLogoPlacement(artwork, logo)

  // Clear the same whole modules behind the logo at every output size.
  context.fillStyle = background
  fillModules(placement.backingX, placement.backingY, placement.backingWidth, placement.backingHeight)
  context.drawImage(
    logo.image,
    toPixels(placement.x),
    toPixels(placement.y),
    placement.width * modulePixels,
    placement.height * modulePixels,
  )
}

export function renderQrSvg(artwork: QrArtwork) {
  const { modules, margin, foreground, background, logo } = artwork
  const size = getQrGridSize(artwork)
  const path: string[] = []

  forEachDarkModule(modules, (column, row) => {
    path.push(`M${margin + column} ${margin + row}h1v1h-1z`)
  })

  const elements = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">`,
    `<rect width="${size}" height="${size}" fill="${background}"/>`,
    `<path fill="${foreground}" shape-rendering="crispEdges" d="${path.join('')}"/>`,
  ]

  if (logo) {
    // Embed the decoded logo so the downloaded SVG can render on its own.
    const canvas = document.createElement('canvas')
    canvas.width = logo.width
    canvas.height = logo.height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('The logo could not be embedded.')

    context.drawImage(logo.image, 0, 0)
    const source = canvas.toDataURL('image/png')
    if (!source.startsWith('data:image/png;base64,')) throw new Error('The logo could not be embedded.')

    const { x, y, width, height, backingX, backingY, backingWidth, backingHeight } = getLogoPlacement(artwork, logo)
    elements.push(
      `<rect x="${backingX}" y="${backingY}" width="${backingWidth}" height="${backingHeight}" fill="${background}"/>`,
      `<image x="${x}" y="${y}" width="${width}" height="${height}" href="${source}"/>`,
    )
  }

  return [...elements, '</svg>'].join('\n')
}
