'use client';

import { Download } from 'lucide-react';
import type { ConvertedImage, ImageFormat } from '@/lib/convertImage';
import { formatBytes, MIME } from '@/lib/convertImage';
import ShareButton from './ShareButton';

interface ResultPanelProps {
  converted: ConvertedImage | null;
  originalSize: number;
  format: ImageFormat;
  shareUrl: string;
}

export default function ResultPanel({ converted, originalSize, format, shareUrl }: ResultPanelProps) {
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

          <div className="mt-3">
            <ShareButton
              title="Image Converter — Free Image Converter"
              text="I converted an image to WEBP/PNG/JPEG in my browser with Image Converter. No uploads, fully private."
              url={shareUrl}
              fileUrl={converted.url}
              fileName={`converted-image.${format}`}
              fileType={MIME[format]}
              variant="full"
            />
          </div>
        </>
      )}
    </div>
  );
}
