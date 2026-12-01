export const QR_PREVIEW_SIZE = 768
export const DEFAULT_QR_EXPORT_SIZE = 2304
export const QR_EXPORT_SIZES = [512, 1024, DEFAULT_QR_EXPORT_SIZE] as const
export const MIN_QR_MARGIN = 2
export const STANDARD_QR_MARGIN = 4
export const MAX_QR_MARGIN = 8

export const MIN_LOGO_SIZE = 5
export const DEFAULT_LOGO_SIZE = 12
export const MAX_LOGO_SIZE = 15

export const MAX_URL_BYTES = 512

const MIN_CONTRAST = 4.5
const invalidLinkMessage = 'Enter a full HTTP or HTTPS link.'
const encoder = new TextEncoder()

export type QrUrlResult =
  | { status: 'empty' }
  | { status: 'ready'; url: string }
  | { status: 'invalid'; message: string }

type QrColorResult =
  | { status: 'ready'; foreground: string; background: string }
  | { status: 'invalid'; message: string }

export function validateQrUrl(input: string): QrUrlResult {
  const draft = input.trim()
  if (!draft) return { status: 'empty' }

  let address: URL
  try {
    address = new URL(draft)
  } catch {
    return { status: 'invalid', message: invalidLinkMessage }
  }

  if (address.protocol !== 'http:' && address.protocol !== 'https:') {
    return { status: 'invalid', message: invalidLinkMessage }
  }

  // Count the normalized URL so percent escapes count toward the QR limit.
  if (encoder.encode(address.href).length > MAX_URL_BYTES) {
    return { status: 'invalid', message: `Use a shorter link. The limit is ${MAX_URL_BYTES} encoded bytes.` }
  }

  return { status: 'ready', url: address.href }
}

function luminance(color: string) {
  const match = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color)
  if (!match) return null

  const hex = match[1].length === 3 ? match[1].replace(/./g, '$&$&') : match[1]
  const channels = [0, 2, 4].map((offset) => {
    const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })

  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}

export function validateQrColors(foreground: string, background: string): QrColorResult {
  const dark = luminance(foreground)
  const light = luminance(background)

  if (dark === null || light === null) {
    return { status: 'invalid', message: 'Use opaque hex colors such as #123 or #123456.' }
  }

  if (dark >= light) {
    return { status: 'invalid', message: 'Choose darker modules and a lighter background.' }
  }

  if ((light + 0.05) / (dark + 0.05) < MIN_CONTRAST) {
    return {
      status: 'invalid',
      message: `Increase the contrast between the modules and background to at least ${MIN_CONTRAST}:1.`,
    }
  }

  return { status: 'ready', foreground, background }
}
