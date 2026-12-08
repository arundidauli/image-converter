# Image Converter

Free image converter **and resizer** that runs **100% in your browser**. Convert and resize images to **WEBP, PNG, or JPEG** with quality control — no uploads, no servers, fully private.

🔗 **Live site:** https://arundidauli.github.io/image-converter/

## Features

- Convert JPG, PNG, WEBP (and GIF input) to WEBP, PNG, or JPEG
- Resize by percentage (1–200%) or exact width × height dimensions
- Maintain-aspect-ratio option for dimension resizing
- Adjustable quality slider (disabled for lossless PNG)
- Real conversion via the Canvas API — files never leave your device
- Original + converted size comparison with % saved
- Share button: native share sheet (shares the converted image directly on mobile), copy link, and social links (X, Facebook, LinkedIn, WhatsApp, Telegram, Email)
- Deep-linkable settings — shared links like `?to=png&quality=90` pre-select format and quality
- SEO-ready: rich metadata, Open Graph/Twitter cards, JSON-LD, sitemap, robots.txt, generated OG image

## Tech Stack

- [Next.js](https://nextjs.org) (App Router, static export) + TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [react-dropzone](https://react-dropzone.js.org)
- [lucide-react](https://lucide.dev) icons

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000/image-converter](http://localhost:3000/image-converter) (the app is served under the `basePath`).

## Scripts

| Script               | Description                                        |
| -------------------- | -------------------------------------------------- |
| `npm run dev`        | Start the dev server                               |
| `npm run build`      | Generate the static export into `out/`             |
| `npm run lint`       | Run ESLint                                         |
| `npm run generate:og`| Regenerate `public/og.png` (runs automatically on build) |

## Project Structure

```
app/                 # Next.js App Router (layout, metadata, page)
components/          # ImageConverter, Dropzone, Settings, ResultPanel, ShareButton
lib/                 # convertImage.ts (canvas conversion + resize), site.ts (SEO config)
public/              # og.png, robots.txt, sitemap.xml, icons
scripts/             # generate-og.mjs (OG image generator)
```

## Configuration

Site URL and branding live in `lib/site.ts`. Override the URL at build time:

```bash
NEXT_PUBLIC_SITE_URL=https://arundidauli.github.io/image-converter npm run build
```

`basePath` defaults to `/image-converter` for GitHub Pages project sites — override with `NEXT_PUBLIC_BASE_PATH` if you deploy elsewhere.

## Deployment

The app builds to a fully static export (`output: "export"`) in `out/`. Deploy that directory to any static host:

- **GitHub Pages:** run `npm run build`, then publish the `out/` directory (e.g., via a GitHub Actions workflow or by pushing the contents of `out/` to `gh-pages`).
- **Vercel / Netlify / any CDN:** point the host at the `out/` folder.

The postbuild step writes `out/.nojekyll` automatically so GitHub Pages serves `_next/` assets correctly.

---
**Author & Keywords:** Arun Kumar (`aruninf`) · `arunandroid` · `androidarun` · `arun android` · `arundidauli` · `android arun` · `arun kumar`
