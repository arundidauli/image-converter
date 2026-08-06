# Image Converter Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the fake-conversion single `image_converter.tsx` into a real client-side image converter as a Next.js (App Router) + TypeScript + Tailwind v4 project that statically exports to GitHub Pages.

**Architecture:** Next.js App Router with a single page. `app/page.tsx` renders a client-side orchestrator `components/ImageConverter.tsx` that owns all state (selected file, target format, quality, converted result). It delegates presentation to three presentational components (`Dropzone`, `Settings`, `ResultPanel`). Real conversion lives in a pure browser util `lib/convertImage.ts` using canvas 2D + `canvas.toBlob`. `output: 'export'` makes `npm run build` emit a static `out/` for GitHub Pages.

**Tech Stack:** Next.js (App Router), TypeScript, Tailwind CSS v4, `react-dropzone`, `lucide-react`.

## Global Constraints

- Next.js App Router, no `src/` directory, import alias `@/*`.
- `output: "export"` in `next.config.ts` — no server routes, no server components, no `next/image`.
- `npm run dev` for development; `npm run build` must emit a static `out/` directory (GH Pages). Next.js auto-writes `out/.nojekyll`.
- Every `URL.createObjectURL` must be revoked on clear / new file / re-convert.
- Quality slider disabled for `png` (lossless). MIME map: `jpeg→image/jpeg`, `png→image/png`, `webp→image/webp`.
- Preserve existing dark-only styling and arbitrary Tailwind classes (`bg-[#030712]`).
- Accept list unchanged: `image/jpeg (.jpg,.jpeg)`, `image/png (.png)`, `image/webp (.webp)`, `image/gif (.gif)`, `maxFiles: 1`, `multiple: false`.
- No test framework (spec decision — canvas `toBlob` is not unit-testable in Node). Verification is `npx tsc --noEmit`, `npm run lint`, `npm run build`, and a manual browser check.
- Spec: `docs/superpowers/specs/2026-08-06-image-converter-refactor-design.md`

---

### Task 1: Scaffold Next.js + TS + Tailwind project with static export

**Files:**
- Create: scaffold from `create-next-app` (package.json, tsconfig.json, next.config.ts, app/, eslint config)
- Modify: `next.config.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: runnable Next.js project with scripts `dev`/`build`/`lint`, Tailwind v4 wired, deps `react-dropzone` + `lucide-react` installed, static export configured.

- [ ] **Step 1: Scaffold the project into the current directory**

Run:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --turbopack --yes
```
Expected: `create-next-app` installs into `.`, prints a success message with commands `npm run dev`, `npm run build`, `npm run start`, `npm run lint`.
Note: the directory already contains `AGENTS.md`, `docs/`, and `image_converter.tsx` (non-conflicting files) and is a git repo; `create-next-app` tolerates these and skips re-initializing git.
Contingency: if `create-next-app` refuses to run in the non-empty directory, scaffold into a temp dir and copy everything except the three files above into `.`.

- [ ] **Step 2: Install the component dependencies**

Run:
```bash
npm install react-dropzone lucide-react
```
Expected: deps added to `package.json`.

- [ ] **Step 3: Configure static export**

Edit `next.config.ts` to:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // GitHub Pages project site (user.github.io/repo): set basePath to the repo name, e.g. basePath: "/image-converter"
};

export default nextConfig;
```

- [ ] **Step 4: Verify the scaffold builds to a static site**

Run:
```bash
npm run build
```
Expected: build succeeds and reports the export path `Route (app)/...` and the output directory `out/`. Confirm `out/index.html` and `out/.nojekyll` exist:
```bash
ls out/ | grep -E 'index.html|\.nojekyll'
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js + TS + Tailwind project with static export"
```

---

### Task 2: Create `lib/convertImage.ts` (real conversion + shared types/util)

**Files:**
- Create: `lib/convertImage.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `export type ImageFormat = 'png' | 'jpeg' | 'webp'`
  - `export interface SelectedFile { file: File; preview: string; id: string }`
  - `export interface ConvertedImage { url: string; size: number }`
  - `export function formatBytes(bytes: number, decimals?: number): string`
  - `export function convertImage(file: File, format: ImageFormat, quality: number): Promise<ConvertedImage>`

- [ ] **Step 1: Write `lib/convertImage.ts`**

```ts
export type ImageFormat = 'png' | 'jpeg' | 'webp';

export interface SelectedFile {
  file: File;
  preview: string;
  id: string;
}

export interface ConvertedImage {
  url: string;
  size: number;
}

const MIME: Record<ImageFormat, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

export function formatBytes(bytes: number, decimals = 2): string {
  if (!bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function convertImage(
  file: File,
  format: ImageFormat,
  quality: number
): Promise<ConvertedImage> {
  return new Promise((resolve, reject) => {
    const sourceUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(sourceUrl);
        reject(new Error('Canvas 2D is not supported'));
        return;
      }
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(sourceUrl);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Conversion failed'));
            return;
          }
          resolve({ url: URL.createObjectURL(blob), size: blob.size });
        },
        MIME[format],
        format === 'png' ? undefined : quality / 100
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(sourceUrl);
      reject(new Error('Could not load image'));
    };
    img.src = sourceUrl;
  });
}
```

- [ ] **Step 2: Verify it typechecks**

Run:
```bash
npx tsc --noEmit
```
Expected: exits 0, no errors.

- [ ] **Step 3: Commit**

```bash
git add lib/convertImage.ts
git commit -m "feat: add real canvas-based image conversion util"
```

---

### Task 3: Create presentational `Dropzone` and `Settings` components

**Files:**
- Create: `components/Dropzone.tsx`
- Create: `components/Settings.tsx`

**Interfaces:**
- Consumes: `SelectedFile`, `ImageFormat`, `formatBytes` from `@/lib/convertImage` (Task 2).
- Produces:
  - `components/Dropzone.tsx` default export with props:
    ```ts
    interface DropzoneProps {
      file: SelectedFile | null;
      isDragActive: boolean;
      isDragReject: boolean;
      getRootProps: ReturnType<typeof useDropzone>['getRootProps'];
      getInputProps: ReturnType<typeof useDropzone>['getInputProps'];
      onClear: () => void;
    }
    ```
  - `components/Settings.tsx` default export with props:
    ```ts
    interface SettingsProps {
      format: ImageFormat;
      quality: number;
      onFormatChange: (format: ImageFormat) => void;
      onQualityChange: (quality: number) => void;
    }
    ```

- [ ] **Step 1: Write `components/Dropzone.tsx`**

```tsx
'use client';

import { FileImage, Image as ImageIcon, Maximize2, Trash2, Upload } from 'lucide-react';
import type { useDropzone } from 'react-dropzone';
import type { SelectedFile } from '@/lib/convertImage';
import { formatBytes } from '@/lib/convertImage';

type DropzoneHooks = ReturnType<typeof useDropzone>;

interface DropzoneProps {
  file: SelectedFile | null;
  isDragActive: boolean;
  isDragReject: boolean;
  getRootProps: DropzoneHooks['getRootProps'];
  getInputProps: DropzoneHooks['getInputProps'];
  onClear: () => void;
}

export default function Dropzone({ file, isDragActive, isDragReject, getRootProps, getInputProps, onClear }: DropzoneProps) {
  if (!file) {
    return (
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-12 text-center cursor-pointer transition-all duration-300 min-h-[400px] relative overflow-hidden group
          ${isDragActive ? 'border-fuchsia-500 bg-fuchsia-500/10' : 'border-white/10 hover:border-white/30 hover:bg-white/5'}
          ${isDragReject ? 'border-red-500 bg-red-500/10' : ''}
        `}
      >
        <input {...getInputProps()} />

        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div className={`p-5 rounded-full mb-6 transition-all duration-300 ${isDragActive ? 'bg-fuchsia-500/20 text-fuchsia-400 scale-110' : 'bg-white/5 text-slate-400 group-hover:text-white'}`}>
          <Upload className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-semibold text-white mb-3">
          {isDragActive ? 'Drop image here' : 'Drag & drop your image here'}
        </h3>
        <p className="text-sm text-slate-400 mb-8 max-w-xs">
          Supports JPG, PNG, WEBP, GIF up to 50MB
        </p>
        <button className="px-8 py-3 bg-white/10 border border-white/10 text-white rounded-xl font-semibold hover:bg-white/20 transition-all focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:ring-offset-2 focus:ring-offset-[#030712]">
          Browse Files
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-fuchsia-400" />
          Original Image
        </h3>
        <button
          onClick={onClear}
          className="text-slate-400 hover:text-red-400 transition-colors p-2 rounded-xl hover:bg-red-500/10"
          title="Remove image"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 bg-black/40 rounded-2xl overflow-hidden relative flex items-center justify-center min-h-[300px] border border-white/5">
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(45deg, rgba(255,255,255,0.05) 25%, transparent 25%), linear-gradient(135deg, rgba(255,255,255,0.05) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.05) 75%), linear-gradient(135deg, transparent 75%, rgba(255,255,255,0.05) 75%)',
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 10px 0, 10px -10px, 0px 10px',
          }}
        />
        <img
          src={file.preview}
          alt="Preview"
          className="max-w-full max-h-[400px] object-contain relative z-10 drop-shadow-2xl"
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-300 bg-white/5 p-4 rounded-xl border border-white/5 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <FileImage className="w-4 h-4 text-slate-400" />
          <span className="font-medium truncate max-w-[150px]" title={file.file.name}>
            {file.file.name}
          </span>
        </div>
        <div className="h-5 w-px bg-white/10 hidden sm:block"></div>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-fuchsia-400 uppercase tracking-wider">{file.file.type.split('/')[1]}</span>
        </div>
        <div className="h-5 w-px bg-white/10 hidden sm:block"></div>
        <div className="flex items-center gap-2">
          <Maximize2 className="w-4 h-4 text-slate-400" />
          <span>{formatBytes(file.file.size)}</span>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Write `components/Settings.tsx`**

```tsx
'use client';

import { Settings2 } from 'lucide-react';
import type { ImageFormat } from '@/lib/convertImage';

const FORMATS: ImageFormat[] = ['webp', 'png', 'jpeg'];

interface SettingsProps {
  format: ImageFormat;
  quality: number;
  onFormatChange: (format: ImageFormat) => void;
  onQualityChange: (quality: number) => void;
}

export default function Settings({ format, quality, onFormatChange, onQualityChange }: SettingsProps) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-white/10 p-2 rounded-lg">
          <Settings2 className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-xl font-bold text-white">Settings</h3>
      </div>

      <div className="mb-10">
        <label className="block text-sm font-semibold text-slate-400 mb-4 tracking-wide uppercase">Convert to</label>
        <div className="grid grid-cols-3 gap-3">
          {FORMATS.map((f) => (
            <button
              key={f}
              onClick={() => onFormatChange(f)}
              className={`
                py-3 px-3 rounded-xl text-sm font-bold uppercase transition-all duration-300
                ${format === f
                  ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-[0_0_20px_rgba(217,70,239,0.3)] border-transparent'
                  : 'bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 hover:text-white'}
              `}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className={`mb-10 transition-opacity duration-300 ${format === 'png' ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
        <div className="flex justify-between items-end mb-4">
          <label className="block text-sm font-semibold text-slate-400 tracking-wide uppercase">Image Quality</label>
          <span className="text-sm font-bold text-fuchsia-400 bg-fuchsia-500/10 px-3 py-1 rounded-lg border border-fuchsia-500/20">{quality}%</span>
        </div>
        <input
          type="range"
          min="1"
          max="100"
          value={quality}
          onChange={(e) => onQualityChange(parseInt(e.target.value))}
          className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-fuchsia-500"
        />
        <div className="flex justify-between text-xs text-slate-500 mt-3 font-medium">
          <span>Smaller File</span>
          <span>Better Quality</span>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Verify both typecheck**

Run:
```bash
npx tsc --noEmit
```
Expected: exits 0, no errors.

- [ ] **Step 4: Commit**

```bash
git add components/Dropzone.tsx components/Settings.tsx
git commit -m "feat: add presentational Dropzone and Settings components"
```

---

### Task 4: Create presentational `ResultPanel` component

**Files:**
- Create: `components/ResultPanel.tsx`

**Interfaces:**
- Consumes: `ConvertedImage`, `ImageFormat`, `formatBytes` from `@/lib/convertImage` (Task 2).
- Produces: default export with props:
  ```ts
  interface ResultPanelProps {
    converted: ConvertedImage | null;
    originalSize: number;
    format: ImageFormat;
  }
  ```

- [ ] **Step 1: Write `components/ResultPanel.tsx`**

```tsx
'use client';

import { Download } from 'lucide-react';
import type { ConvertedImage, ImageFormat } from '@/lib/convertImage';
import { formatBytes } from '@/lib/convertImage';

interface ResultPanelProps {
  converted: ConvertedImage | null;
  originalSize: number;
  format: ImageFormat;
}

export default function ResultPanel({ converted, originalSize, format }: ResultPanelProps) {
  return (
    <div className={`bg-gradient-to-b from-black/20 to-black/40 p-6 lg:p-10 transition-all duration-500 ease-in-out border-t border-white/5 relative overflow-hidden ${converted ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 py-0 border-t-0'}`}>
      {converted && (
        <>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-50" />

          <div className="flex items-center gap-3 mb-6">
            <div className="bg-emerald-500/20 p-2 rounded-xl border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h4 className="font-bold text-white text-xl">Conversion Ready!</h4>
          </div>

          <div className="bg-white/5 rounded-xl p-5 border border-white/10 backdrop-blur-sm mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">New Size</p>
              <p className="font-bold text-white text-lg">{formatBytes(converted.size)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Saved</p>
              <p className="font-bold text-emerald-400 text-lg shadow-emerald-400/20 drop-shadow-md">
                {Math.max(0, Math.round((1 - converted.size / originalSize) * 100))}%
              </p>
            </div>
          </div>

          <a
            href={converted.url}
            download={`converted-image.${format}`}
            className="w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 bg-white text-slate-900 hover:bg-slate-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] hover:-translate-y-1 text-lg"
          >
            <Download className="w-6 h-6" />
            Download {format.toUpperCase()}
          </a>
        </>
      )}
    </div>
  );
}
```

Note: `originalSize` is always `> 0` whenever `converted` is non-null (conversion requires a selected file), so the division is safe.

- [ ] **Step 2: Verify it typechecks**

Run:
```bash
npx tsc --noEmit
```
Expected: exits 0, no errors.

- [ ] **Step 3: Commit**

```bash
git add components/ResultPanel.tsx
git commit -m "feat: add presentational ResultPanel component"
```

---

### Task 5: Rewrite `ImageConverter` orchestrator and wire `page.tsx`

**Files:**
- Create: `components/ImageConverter.tsx`
- Modify: `app/layout.tsx` (metadata)
- Modify: `app/page.tsx` (render `ImageConverter`)

**Interfaces:**
- Consumes: `convertImage`, `SelectedFile`, `ImageFormat` from `@/lib/convertImage` (Task 2); `Dropzone` (Task 3); `Settings` (Task 3); `ResultPanel` (Task 4).
- Produces: `ImageConverter` default export (stateful, no props); `app/page.tsx` renders it; `app/layout.tsx` sets metadata.

- [ ] **Step 1: Write `components/ImageConverter.tsx`**

```tsx
'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { ArrowRight, RefreshCw } from 'lucide-react';
import type { ImageFormat, SelectedFile } from '@/lib/convertImage';
import { convertImage } from '@/lib/convertImage';
import Dropzone from './Dropzone';
import Settings from './Settings';
import ResultPanel from './ResultPanel';

export default function ImageConverter() {
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [targetFormat, setTargetFormat] = useState<ImageFormat>('webp');
  const [quality, setQuality] = useState(80);
  const [isConverting, setIsConverting] = useState(false);
  const [converted, setConverted] = useState<{ url: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;
      const previewUrl = URL.createObjectURL(file);
      setSelectedFile({ file, preview: previewUrl, id: Math.random().toString(36).substring(7) });
      if (converted) {
        URL.revokeObjectURL(converted.url);
        setConverted(null);
      }
      setError(null);
    },
    [converted]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
      'image/gif': ['.gif'],
    },
    maxFiles: 1,
    multiple: false,
  });

  const handleConvert = async () => {
    if (!selectedFile) return;
    setIsConverting(true);
    setError(null);
    try {
      const result = await convertImage(selectedFile.file, targetFormat, quality);
      if (converted) URL.revokeObjectURL(converted.url);
      setConverted(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed');
    } finally {
      setIsConverting(false);
    }
  };

  const handleClear = () => {
    if (selectedFile) URL.revokeObjectURL(selectedFile.preview);
    if (converted) URL.revokeObjectURL(converted.url);
    setSelectedFile(null);
    setConverted(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-300 font-sans relative overflow-hidden selection:bg-fuchsia-500/30">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-violet-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-fuchsia-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-cyan-600/10 blur-[120px] pointer-events-none" />

      <header className="bg-[#030712]/50 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-violet-500 to-fuchsia-500 p-2.5 rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.4)]">
              <RefreshCw className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
              BrowserConvert
            </h1>
          </div>
          <nav className="hidden sm:flex gap-8 text-sm font-semibold text-slate-400">
            <a href="#" className="text-white hover:text-fuchsia-400 transition-colors">Converter</a>
            <a href="#" className="hover:text-fuchsia-400 transition-colors">Compressor</a>
            <a href="#" className="hover:text-fuchsia-400 transition-colors">About</a>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-6">
            Convert Images <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-fuchsia-400">Client-Side</span>
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Fast, secure, and beautiful. Transform your images to WEBP, PNG, or JPEG instantly in your browser without any server uploads.
          </p>
        </div>

        <div className="bg-white/[0.03] backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/10 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[550px]">
            <div className="lg:col-span-8 p-6 lg:p-10 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-center relative">
              <Dropzone
                file={selectedFile}
                isDragActive={isDragActive}
                isDragReject={isDragReject}
                getRootProps={getRootProps}
                getInputProps={getInputProps}
                onClear={handleClear}
              />
            </div>

            <div className="lg:col-span-4 flex flex-col bg-black/20">
              <div className="p-6 lg:p-10 flex-1 flex flex-col">
                <Settings
                  format={targetFormat}
                  quality={quality}
                  onFormatChange={setTargetFormat}
                  onQualityChange={setQuality}
                />
                <div className="mt-auto pt-8 border-t border-white/10">
                  <button
                    onClick={handleConvert}
                    disabled={!selectedFile || isConverting}
                    className={`
                      w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-300 text-lg
                      ${!selectedFile
                        ? 'bg-white/5 text-slate-600 cursor-not-allowed border border-white/5'
                        : isConverting
                          ? 'bg-fuchsia-500/50 text-white cursor-wait border border-transparent shadow-[0_0_30px_rgba(217,70,239,0.2)]'
                          : 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500 shadow-[0_0_20px_rgba(217,70,239,0.4)] hover:shadow-[0_0_30px_rgba(217,70,239,0.6)] hover:-translate-y-1 border border-transparent'}
                    `}
                  >
                    {isConverting ? (
                      <>
                        <RefreshCw className="w-6 h-6 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Convert Image
                        <ArrowRight className="w-6 h-6" />
                      </>
                    )}
                  </button>
                  {error && <p className="mt-3 text-sm text-red-400 text-center">{error}</p>}
                </div>
              </div>

              <ResultPanel
                converted={converted}
                originalSize={selectedFile?.file.size ?? 0}
                format={targetFormat}
              />
            </div>
          </div>
        </div>

        <div className="mt-24 grid md:grid-cols-3 gap-8 pb-16">
          <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
            <div className="w-14 h-14 bg-violet-500/20 rounded-2xl flex items-center justify-center mb-6 text-violet-400 border border-violet-500/20 shadow-[0_0_20px_rgba(139,92,246,0.15)]">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-3">100% Private</h3>
            <p className="text-slate-400 leading-relaxed">Everything happens locally in your browser. Your images never touch our servers, ensuring absolute privacy.</p>
          </div>
          <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
            <div className="w-14 h-14 bg-fuchsia-500/20 rounded-2xl flex items-center justify-center mb-6 text-fuchsia-400 border border-fuchsia-500/20 shadow-[0_0_20px_rgba(217,70,239,0.15)]">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Lightning Fast</h3>
            <p className="text-slate-400 leading-relaxed">By harnessing the Canvas API natively, conversions happen instantly without waiting for network latency.</p>
          </div>
          <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
            <div className="w-14 h-14 bg-cyan-500/20 rounded-2xl flex items-center justify-center mb-6 text-cyan-400 border border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Completely Free</h3>
            <p className="text-slate-400 leading-relaxed">No subscriptions, no watermarks, no hidden costs. A beautiful, truly free toolkit for everyone.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Rewrite `app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BrowserConvert",
  description: "Convert images to WEBP, PNG, or JPEG in your browser",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 3: Rewrite `app/page.tsx`**

```tsx
import ImageConverter from "@/components/ImageConverter";

export default function Home() {
  return <ImageConverter />;
}
```

- [ ] **Step 4: Verify typecheck and build**

Run:
```bash
npx tsc --noEmit
```
Expected: exits 0, no errors.

Run:
```bash
npm run build
```
Expected: build succeeds, static export to `out/`.

- [ ] **Step 5: Manual smoke test in browser**

Run:
```bash
npm run dev
```
Expected: open http://localhost:3000 — upload a JPEG, convert to webp (and png), confirm:
- the download is a real converted file (blob URL, `download="converted-image.webp"`),
- "New Size" reflects the real `blob.size` and "Saved %" is computed,
- dropping a new file clears the previous result,
- the trash/clear button removes the image and resets the panel,
- selecting `png` disables the quality slider.
Then stop the dev server.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: wire real conversion into ImageConverter orchestrator"
```

---

### Task 6: Remove legacy file and update AGENTS.md

**Files:**
- Delete: `image_converter.tsx`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: everything from Tasks 1-5.
- Produces: repo clean of the legacy single-file component; AGENTS.md reflects the new structure.

- [ ] **Step 1: Delete the legacy component**

Run:
```bash
rm image_converter.tsx
```

- [ ] **Step 2: Rewrite `AGENTS.md`**

```markdown
# AGENTS.md

## Repo shape

- Next.js (App Router) + TypeScript + Tailwind v4; static export for GitHub Pages (`output: "export"` in `next.config.ts`, `npm run build` emits `out/`).
- Entry: `app/page.tsx` → `components/ImageConverter.tsx` (client component) — owns all state (file, format, quality, converted result). Presentation is delegated to `components/Dropzone.tsx`, `components/Settings.tsx`, `components/ResultPanel.tsx`.
- Real conversion: `lib/convertImage.ts` — `convertImage(file, format, quality)` returns `Promise<{ url, size }>` via canvas 2D + `toBlob`.

## Gotchas

- Client-side only: every component using browser APIs needs `"use client"`. `output: "export"` means no server routes / server components / `next/image`.
- Object URLs: each `URL.createObjectURL` (file preview + converted blob) must be revoked on clear / new file / re-convert — currently handled in `ImageConverter.handleClear` / `onDrop` / `handleConvert`.
- `png` is lossless: quality slider is disabled for `png`; `convertImage` passes no quality to `toBlob` for png.
- GIF is accepted as input but converts to the first frame of the target format (not a `toBlob` target).
- Dark-only Tailwind with arbitrary values (`bg-[#030712]`); keep that convention when editing JSX.
- GitHub Pages project site (`user.github.io/repo`): set `basePath: "/<repo>"` in `next.config.ts`.
```

- [ ] **Step 3: Final verification**

Run:
```bash
npm run lint
```
Expected: passes (may surface warnings; fix them).

Run:
```bash
npm run build
```
Expected: succeeds, `out/` produced.

Run:
```bash
npx tsc --noEmit
```
Expected: exits 0.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: remove legacy single-file component, update AGENTS.md"
```

---

## Self-Review

**Spec coverage:**
- Real conversion via canvas + toBlob → Task 2 (util), Task 5 (wiring).
- Next.js App Router + TS + Tailwind → Task 1.
- GH Pages static export, basePath documented → Task 1 Step 3.
- Component split (Dropzone/Settings/ResultPanel/orchestrator) → Tasks 3-5.
- Behavior fixes (real size/URL, saved %, revoke on clear/new/re-convert) → Task 2-5.
- Error handling → Task 5 (`error` state, inline message).
- Verification via lint/build/dev → Task 1, 5, 6.
- AGENTS.md update → Task 6.
- YAGNI (no tests, no resize, no multi-file, no server) → consistent with spec.

**Placeholder scan:** no TBD/TODO/"similar to"; every step has exact code or commands.

**Type consistency:** `ImageFormat`, `SelectedFile`, `ConvertedImage`, `formatBytes`, `convertImage` defined once in Task 2 and referenced identically in Tasks 3-5. `DropzoneProps`/`SettingsProps`/`ResultPanelProps` match Task 3-4 definitions and Task 5 usage (`getRootProps`, `getInputProps`, `onClear`, `onFormatChange`, `onQualityChange`, `converted`, `originalSize`, `format`). Download filename `converted-image.<format>` matches ResultPanel and the original behavior.
