import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function publicPageMetadata(): Plugin {
  let publicUrl: string | undefined

  return {
    name: 'public-page-metadata',
    apply: 'build',
    configResolved(config) {
      publicUrl = undefined
      const value = config.env.VITE_PUBLIC_SITE_URL?.trim()
      if (!value) return

      const invalidUrlMessage = 'VITE_PUBLIC_SITE_URL must be an absolute HTTPS page URL without credentials, a query, or a fragment.'
      let url: URL
      try {
        url = new URL(value)
      } catch {
        throw new Error(invalidUrlMessage)
      }

      if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
        throw new Error(invalidUrlMessage)
      }

      publicUrl = url.href
    },
    transformIndexHtml() {
      if (!publicUrl) return

      return [
        { tag: 'link', attrs: { rel: 'canonical', href: publicUrl } },
        { tag: 'meta', attrs: { property: 'og:url', content: publicUrl } },
        {
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'Jake’s QR',
            url: publicUrl,
          }),
        },
      ]
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), publicPageMetadata()],
})
