# Image Converter — Next.js + TS + Tailwind Refactor & Real Conversion

Date: 2026-08-06

## Goal

Turn the standalone `image_converter.tsx` (fake-conversion single component) into a real
client-side image converter as a Next.js (App Router) + TypeScript + Tailwind v4 project,
deployable to GitHub Pages via static export.

## Decisions (from brainstorming)

- **Real conversion**: canvas 2D + `canvas.toBlob(blob, mime, quality/100)` + `URL.createObjectURL(blob)`. No library.
- **Next.js App Router**, `create-next-app` scaffold, TS + Tailwind enabled.
- **GitHub Pages friendly**: `output: 'export'` in `next.config.ts`, `npm run build` emits `out/` (plus `.nojekyll`), `basePath` documented for project-page (`user.github.io/repo`) deploys. `npm run dev` / `npm run build` are the standard scripts.
- **Split into small components**: page shell, converter orchestrator, dropzone, settings, result panel, plus a pure conversion util.

## Project structure

```
app/
  layout.tsx          # metadata, dark body background
  page.tsx            # renders <ImageConverter/>
  globals.css         # tailwind import (v4)
components/
  ImageConverter.tsx  # "use client"; owns state, handleConvert/handleClear, error message
  Dropzone.tsx        # "use client"; dropzone + preview + clear button (presentation only)
  Settings.tsx        # "use client"; format buttons + quality slider (png disables slider)
  ResultPanel.tsx     # "use client"; new size, saved %, download link
lib/
  convertImage.ts     # real conversion util (browser APIs, imported from client code)
```

## Conversion logic (`lib/convertImage.ts`)

`convertImage(file: File, format: ImageFormat, quality: number): Promise<{ url: string; size: number }>`

1. `URL.createObjectURL(file)` → load into `new Image()`.
2. Draw to a canvas at the source's natural dimensions.
3. `canvas.toBlob(cb, mime, quality/100)` with MIME map:
   - `jpeg → image/jpeg`, `png → image/png`, `webp → image/webp`.
   - Quality passed only for lossy formats; png is lossless so quality is ignored.
4. `URL.createObjectURL(blob)` for the download URL; `blob.size` for real size.
5. Reject on image load error or null blob. Caller shows inline error and keeps original file.

## Behavior changes vs current code

- Download link = real blob URL; filename `converted.<format>`.
- `convertedFileSize` = real `blob.size`; saved % = `1 - size / original`.
- Object URLs tracked and revoked on clear / new file / re-convert (fixes current leak).
- Accept list (`jpg/jpeg/png/webp/gif`), dark-only styling, and arbitrary Tailwind values
  (e.g. `bg-[#030712]`) preserved.

## Error handling

- Conversion errors surface as an inline message in the converter; state keeps the original file.
- No server involvement; all client-side.

## Verification

- `npm run lint`
- `npm run build` (must produce a valid static `out/`)
- Manual check in `npm run dev` (convert jpeg→webp/png, check download bytes are real).

## Out of scope (YAGNI)

- No test framework (canvas `toBlob` isn't unit-testable in Node without heavy jsdom mocks; pure helpers like `formatBytes` and the MIME map are one-liners).
- No image resizing, no multi-file conversion, no compression presets.
- No server routes, no API.
