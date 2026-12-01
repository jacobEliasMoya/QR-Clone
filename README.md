# Jake’s QR

Paste a link, pick your colors, and download a QR code. The link and any logo you add stay in your browser.

[Try Jake’s QR](https://qrclone.netlify.app/)

## The download

The first version waited half a second and saved the preview canvas. I rebuilt that part so the preview and the download start from the same QR grid. Now a 1024 px export comes out at 1024 px on a phone or a desktop. Before saving the file, the app scans it with `jsQR` and checks that it gets the same link back.

PNG, JPEG, and WebP come in 512, 1024, and 2304 px squares. Pick SVG if you need a file you can scale. Downloads are named after the destination, so a PNG for `example.com` saves as `example-qr.png`.

## Run it locally

Use Node 24, as set in [`.nvmrc`](.nvmrc). If you use nvm, run `nvm use` first.

```sh
npm ci
npm run dev
```

It’s a React and TypeScript app built with Vite. The QR editor lives in [`src/features/qr-editor`](src/features/qr-editor), and the shared color and spacing tokens live in [`tokens.css`](src/styles/tokens.css).

## Build and deploy

Run `npm run build` to generate `dist/`, then `npm run preview` to check the build locally. Netlify publishes `dist/` from `main`.

If you deploy it yourself, set `VITE_PUBLIC_SITE_URL` to your public HTTPS URL to include the canonical URL, Open Graph URL, and structured data in the build.
