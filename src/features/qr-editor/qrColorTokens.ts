import { useEffect, useState } from 'react'

export type QrColorTokens = {
  foreground: string
  background: string
  swatches: string[]
}

type QrColorTokenState =
  | { status: 'ready'; colors: QrColorTokens }
  | { status: 'loading' }
  | { status: 'error'; message: string }

function readQrColorTokens(): QrColorTokenState {
  const styles = getComputedStyle(document.documentElement)
  const foreground = styles.getPropertyValue('--color-qr-foreground').trim()
  const background = styles.getPropertyValue('--color-qr-background').trim()

  if (foreground && background) {
    const swatches = styles.getPropertyValue('--qr-swatches').trim().split(/\s*,\s*/).filter(Boolean)
    return { status: 'ready', colors: { foreground, background, swatches } }
  }

  if (document.readyState === 'complete') {
    return { status: 'error', message: 'The QR colors could not load. Reload the page and try again.' }
  }

  return { status: 'loading' }
}

export function useQrColorTokens() {
  const [palette, setPalette] = useState(readQrColorTokens)

  useEffect(() => {
    if (palette.status !== 'loading') return

    function syncColors() {
      const next = readQrColorTokens()
      if (next.status !== 'loading') setPalette(next)
    }

    // The production stylesheet can finish loading after React mounts.
    document.addEventListener('load', syncColors, true)
    document.addEventListener('readystatechange', syncColors)
    syncColors()

    return () => {
      document.removeEventListener('load', syncColors, true)
      document.removeEventListener('readystatechange', syncColors)
    }
  }, [palette.status])

  return palette
}
