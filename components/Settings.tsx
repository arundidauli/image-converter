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
