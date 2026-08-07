'use client';

import { useCallback, useMemo, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, RefreshCw } from 'lucide-react';
import type { ConvertedImage, ImageFormat, ResizeSettings, SelectedFile, Size } from '@/lib/convertImage';
import { convertImage, DEFAULT_RESIZE, IMAGE_FORMATS, loadImageSize } from '@/lib/convertImage';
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
  const [converted, setConverted] = useState<ConvertedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resize, setResize] = useState<ResizeSettings>(DEFAULT_RESIZE);
  const [sourceSize, setSourceSize] = useState<Size | null>(null);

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
      setSourceSize(null);
      loadImageSize(file)
        .then(setSourceSize)
        .catch(() => setSourceSize(null));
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
      const result = await convertImage(selectedFile.file, targetFormat, quality, resize);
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
    <div className="flex flex-col min-h-dvh lg:h-dvh lg:overflow-hidden bg-[#030712] text-slate-300 font-sans relative overflow-x-hidden selection:bg-fuchsia-500/30">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-violet-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-fuchsia-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-cyan-600/10 blur-[120px] pointer-events-none" />

      <header className="shrink-0 bg-[#030712]/50 backdrop-blur-xl border-b border-white/5 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-violet-500 to-fuchsia-500 p-2 rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.4)]">
              <RefreshCw className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
              Image Converter
            </h1>
          </div>
          <ShareButton
            title="Image Converter — Free Image Converter"
            text="Convert images to WEBP, PNG, or JPEG free, right in your browser. No uploads, fully private."
            url={shareUrl}
            variant="icon"
          />
        </div>
      </header>

      <main className="flex-1 min-h-0 relative z-10">
        <div className="h-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-3">
          <div className="h-full bg-white/[0.03] backdrop-blur-2xl rounded-2xl sm:rounded-3xl shadow-2xl border border-white/10 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
              <div className="lg:col-span-8 p-5 sm:p-8 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-center relative overflow-hidden lg:min-h-0">
                <Dropzone
                  file={selectedFile}
                  isDragActive={isDragActive}
                  isDragReject={isDragReject}
                  getRootProps={getRootProps}
                  getInputProps={getInputProps}
                  onClear={handleClear}
                  sourceSize={sourceSize}
                />
              </div>

              <div className="lg:col-span-4 relative flex flex-col bg-black/20 lg:min-h-0 lg:overflow-hidden">
                <div className="scroll-area p-5 sm:p-7 pb-3 flex-1 lg:min-h-0 flex flex-col lg:overflow-y-auto lg:overscroll-contain">
                  <Settings
                    format={targetFormat}
                    quality={quality}
                    onFormatChange={setTargetFormat}
                    onQualityChange={setQuality}
                    resize={resize}
                    onResizeChange={setResize}
                    sourceSize={sourceSize}
                  />
                </div>
                <div className="shrink-0 px-5 sm:px-7 pt-3 pb-4 border-t border-white/10">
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

                <ResultPanel
                  converted={converted}
                  originalSize={selectedFile?.file.size ?? 0}
                  format={targetFormat}
                  shareUrl={shareUrl}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="shrink-0 relative z-10 border-t border-white/10 bg-black/30 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-violet-500 to-fuchsia-500 p-1.5 rounded-lg">
              <RefreshCw className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-bold text-white">Image Converter</span>
          </div>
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
        </div>
      </footer>
    </div>
  );
}
