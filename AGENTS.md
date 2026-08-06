# AGENTS.md

## Repo shape

- Standalone React component: `image_converter.tsx` (default export `ImageConverter`).
- Not a project — no `package.json`, build/test/lint tooling, or routing here. It is meant to be pasted into an existing React + Tailwind + Vite/Next app.
- Assumed external deps (not vendored): `react`, `react-dropzone`, `lucide-react`, Tailwind CSS.

## The important gotcha: conversion is FAKE

`handleConvert` does NOT convert anything. It:
- `setTimeout`s 1.5s, then reuses `selectedFile.preview` as the "converted" URL and fakes `convertedFileSize` with `file.size * (quality/100) * 0.8`.
- The Download button links to the original object URL, so it downloads the source image, not a converted one.

The hidden `<canvas ref={canvasRef}>` and `canvasRef` comment exist explicitly as the placeholder for real conversion. Real work would: draw the image to canvas → `canvas.toBlob(..., mime, quality/100)` → `URL.createObjectURL(blob)` for the download URL and `blob.size` for the real size. Quality slider is disabled for `png` (lossless).

## Gotchas

- `accept` list uses a single-file dropzone (`maxFiles: 1`, `multiple: false`); GIF is accepted for input but is not a valid `toBlob` target format.
- New file drops overwrite the previous `preview` object URL without `URL.revokeObjectURL` — a leak; `handleClear` does revoke correctly.
- Uses arbitrary-value Tailwind classes (`bg-[#030712]`) and dark-only styling; keep that convention if editing JSX.
