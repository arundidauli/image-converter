'use client';

import { useCallback, useMemo, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, RefreshCw } from 'lucide-react';
import type { ImageFormat, SelectedFile } from '@/lib/convertImage';
import { convertImage, IMAGE_FORMATS } from '@/lib/convertImage';
import Dropzone from './Dropzone';
import Settings from './Settings';
import ResultPanel from './ResultPanel';
import ShareButton from './ShareButton';

export default function ImageConverter() {
  const searchParams = useSearchParams();
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [targetFormat, setTargetFormat] = useState<ImageFormat>('webp');
  const [quality, setQuality] = useState(80);
  const [isConverting, setIsConverting] = useState(false);
  const [converted, setConverted] = useState<{ url: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [prevParams, setPrevParams] = useState(searchParams);
  if (searchParams !== prevParams) {
    setPrevParams(searchParams);
    const to = searchParams.get('to');
    if (to && (IMAGE_FORMATS as string[]).includes(to)) {
      setTargetFormat(to as ImageFormat);
    }
    const q = Number(searchParams.get('quality'));
    if (Number.isFinite(q) && q >= 1 && q <= 100) {
      setQuality(Math.round(q));
    }
  }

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

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('to', targetFormat);
    url.searchParams.set('quality', String(quality));
    return url.toString();
  }, [targetFormat, quality]);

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
              Image Converter
            </h1>
          </div>
          <nav className="hidden sm:flex gap-8 text-sm font-semibold text-slate-400">
            <a href="#" className="text-white hover:text-fuchsia-400 transition-colors">Converter</a>
            <a href="#" className="hover:text-fuchsia-400 transition-colors">Compressor</a>
            <a href="#" className="hover:text-fuchsia-400 transition-colors">About</a>
          </nav>
          <ShareButton
            title="Image Converter — Free Image Converter"
            text="Convert images to WEBP, PNG, or JPEG free, right in your browser. No uploads, fully private."
            url={shareUrl}
            variant="icon"
          />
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
                shareUrl={shareUrl}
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

      <footer className="relative z-10 border-t border-white/10 bg-black/30 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-violet-500 to-fuchsia-500 p-1.5 rounded-lg">
              <RefreshCw className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-bold text-white">Image Converter</span>
          </div>
          <p className="text-sm text-slate-500">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} · Developed by{' '}
            <a
              href="https://github.com/arundidauli"
              target="_blank"
              rel="noopener noreferrer"
              className="text-fuchsia-400 font-semibold hover:text-fuchsia-300 transition-colors"
            >
              arundidauli
            </a>
          </p>
          </p>
        </div>
      </footer>
    </div>
  );
}
