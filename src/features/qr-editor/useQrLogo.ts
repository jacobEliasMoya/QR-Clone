import { useEffect, useState } from 'react'

const logoTypes = ['image/png', 'image/jpeg', 'image/webp']
const maxLogoBytes = 2 * 1024 * 1024
const maxLogoDimension = 2048

export const logoFileAccept = logoTypes.join(',')

export type QrLogo = {
  image: HTMLImageElement
  width: number
  height: number
}

type LogoResult = {
  file: File
  outcome: LogoOutcome
}

type LogoOutcome =
  | { status: 'ready'; logo: QrLogo }
  | { status: 'error'; message: string }

export type QrLogoState = LogoOutcome | { status: 'empty' } | { status: 'loading' }

function getLogoFileError(file: File): string | undefined {
  if (!logoTypes.includes(file.type)) return 'Choose a PNG, JPEG, or WebP image.'
  if (file.size > maxLogoBytes) return 'Choose an image no larger than 2 MB.'
  return undefined
}

async function decodeLogo(src: string): Promise<LogoOutcome> {
  try {
    const image = new Image()
    image.src = src
    await image.decode()

    const { naturalWidth: width, naturalHeight: height } = image

    if (!width || !height) {
      return { status: 'error', message: 'The logo has no visible dimensions. Try another image.' }
    }

    if (Math.max(width, height) > maxLogoDimension) {
      return { status: 'error', message: `Choose an image no larger than ${maxLogoDimension} pixels per side.` }
    }

    return { status: 'ready', logo: { image, width, height } }
  } catch {
    return { status: 'error', message: 'The logo could not be opened. Try another image.' }
  }
}

export function useQrLogo(file: File | null): QrLogoState {
  const [result, setResult] = useState<LogoResult | null>(null)
  const fileError = file ? getLogoFileError(file) : undefined

  useEffect(() => {
    if (!file || fileError) return

    let src: string
    try {
      src = URL.createObjectURL(file)
    } catch {
      setResult({
        file,
        outcome: {
          status: 'error',
          message: 'The browser could not open the selected logo. Choose another file or remove it.',
        },
      })

      return
    }

    // Decoding can finish after the user removes or replaces the file.
    let active = true
    void decodeLogo(src).then((outcome) => {
      if (active) setResult({ file, outcome })
    })

    return () => {
      active = false
      URL.revokeObjectURL(src)
    }
  }, [file, fileError])

  if (!file) return { status: 'empty' }
  if (fileError) return { status: 'error', message: fileError }
  if (result?.file === file) return result.outcome

  return { status: 'loading' }
}
