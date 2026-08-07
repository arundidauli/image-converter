'use client';

import { useEffect, useRef } from 'react';
import { Link2, Lock, Scaling, Settings2, Unlock } from 'lucide-react';
import type { ImageFormat, ResizeSettings, Size } from '@/lib/convertImage';

const FORMATS: ImageFormat[] = ['webp', 'png', 'jpeg'];

const ASPECT_PRESETS = [
  { label: 'Free', ratio: 0 },
  { label: '1:1', ratio: 1 },
  { label: '4:3', ratio: 4 / 3 },
  { label: '3:2', ratio: 3 / 2 },
  { label: '16:9', ratio: 16 / 9 },
  { label: '9:16', ratio: 9 / 16 },
];

const fieldClasses =
  'w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent';

interface SettingsProps {
  format: ImageFormat;
  quality: number;
  onFormatChange: (format: ImageFormat) => void;
  onQualityChange: (quality: number) => void;
  resize: ResizeSettings;
  onResizeChange: (resize: ResizeSettings) => void;
  sourceSize: Size | null;
}

export default function Settings({
  format,
  quality,
  onFormatChange,
  onQualityChange,
  resize,
  onResizeChange,
  sourceSize,
}: SettingsProps) {
  const sourceAspect = sourceSize && sourceSize.width > 0 && sourceSize.height > 0
    ? sourceSize.width / sourceSize.height
    : 1;
  const lockedAspect = useRef(0);

  useEffect(() => {
    lockedAspect.current = sourceAspect;
  }, [sourceAspect]);

  const currentAspect =
    resize.width > 0 && resize.height > 0 ? resize.width / resize.height : 0;

  const setLocked = (locked: boolean) => {
    if (locked) {
      lockedAspect.current = currentAspect > 0 ? currentAspect : sourceAspect;
      const width = resize.width > 0 ? resize.width : sourceSize ? sourceSize.width : 1280;
      onResizeChange({
        ...resize,
        keepAspectRatio: true,
        width,
        height: Math.max(1, Math.round(width / lockedAspect.current)),
      });
    } else {
      lockedAspect.current = 0;
      onResizeChange({ ...resize, keepAspectRatio: false });
    }
  };

  const handleWidth = (value: number) => {
    if (!value || value <= 0) {
      onResizeChange({ ...resize, width: 0 });
      return;
    }
    const width = Math.round(value);
    if (resize.keepAspectRatio && lockedAspect.current > 0) {
      onResizeChange({ ...resize, width, height: Math.max(1, Math.round(width / lockedAspect.current)) });
    } else {
      onResizeChange({ ...resize, width });
    }
  };

  const handleHeight = (value: number) => {
    if (!value || value <= 0) {
      onResizeChange({ ...resize, height: 0 });
      return;
    }
    const height = Math.round(value);
    if (resize.keepAspectRatio && lockedAspect.current > 0) {
      onResizeChange({ ...resize, height, width: Math.max(1, Math.round(height * lockedAspect.current)) });
    } else {
      onResizeChange({ ...resize, height });
    }
  };

  const pickPreset = (ratio: number) => {
    if (ratio === 0) {
      lockedAspect.current = 0;
      onResizeChange({ ...resize, keepAspectRatio: false });
      return;
    }
    lockedAspect.current = ratio;
    const width = resize.width > 0 ? resize.width : sourceSize ? sourceSize.width : 1280;
    onResizeChange({
      ...resize,
      keepAspectRatio: true,
      width,
      height: Math.max(1, Math.round(width / ratio)),
    });
  };

  const isActivePreset = (ratio: number) => {
    if (ratio === 0) return !resize.keepAspectRatio;
    return resize.keepAspectRatio && currentAspect > 0 && Math.abs(currentAspect - ratio) < 0.01;
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-5">
        <div className="bg-white/10 p-2 rounded-lg">
          <Settings2 className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-white">Settings</h3>
      </div>

      <div className="mb-5">
        <label className="block text-xs sm:text-sm font-semibold text-slate-400 mb-3 tracking-wide uppercase">Convert to</label>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {FORMATS.map((f) => (
            <button
              key={f}
              onClick={() => onFormatChange(f)}
              className={`
                py-2.5 sm:py-3 px-2 sm:px-3 rounded-xl text-xs sm:text-sm font-bold uppercase transition-all duration-300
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

      <div className={`mb-5 transition-opacity duration-300 ${format === 'png' ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
        <div className="flex justify-between items-end mb-2">
          <label className="block text-xs sm:text-sm font-semibold text-slate-400 tracking-wide uppercase">Image Quality</label>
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

      <div className="mb-5">
        <div className="flex items-center justify-between mb-3">
          <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-400 tracking-wide uppercase">
            <Scaling className="w-4 h-4" />
            Resize Image
          </label>
          <button
            type="button"
            onClick={() => onResizeChange({ ...resize, mode: resize.mode === 'off' ? 'percent' : 'off' })}
            aria-pressed={resize.mode !== 'off'}
            className={`
              inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border transition-all
              ${resize.mode !== 'off'
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                : 'bg-white/5 text-slate-500 border-white/10 hover:text-slate-300'}
            `}
          >
            <span className={`w-2 h-2 rounded-full ${resize.mode !== 'off' ? 'bg-emerald-400' : 'bg-slate-600'}`} />
            {resize.mode !== 'off' ? 'On' : 'Off'}
          </button>
        </div>

        {resize.mode !== 'off' && (
          <>
            <div className="flex gap-1 p-1 bg-white/5 border border-white/10 rounded-xl mb-4">
              <button
                type="button"
                onClick={() => onResizeChange({ ...resize, mode: 'percent' })}
                className={`
                  flex-1 py-1.5 sm:py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all
                  ${resize.mode === 'percent'
                    ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white'
                    : 'text-slate-400 hover:text-white'}
                `}
              >
                Percentage
              </button>
              <button
                type="button"
                onClick={() => onResizeChange({ ...resize, mode: 'dimensions' })}
                className={`
                  flex-1 py-1.5 sm:py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all
                  ${resize.mode === 'dimensions'
                    ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white'
                    : 'text-slate-400 hover:text-white'}
                `}
              >
                Pixels
              </button>
            </div>

            {resize.mode === 'percent' ? (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs text-slate-500 font-medium">Scale</span>
                  <span className="text-sm font-bold text-violet-300">{resize.percent}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="200"
                  value={resize.percent}
                  onChange={(e) => onResizeChange({ ...resize, percent: parseInt(e.target.value) })}
                  className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-violet-500"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-2 font-medium">
                  <span>Smaller</span>
                  <span>Larger</span>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Width</label>
                    <input
                      type="number"
                      min="1"
                      max="10000"
                      value={resize.width || ''}
                      onChange={(e) => handleWidth(parseInt(e.target.value))}
                      className={fieldClasses}
                      placeholder="Auto"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setLocked(!resize.keepAspectRatio)}
                    aria-pressed={resize.keepAspectRatio}
                    title={resize.keepAspectRatio ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
                    className={`
                      w-10 h-10 mb-0.5 rounded-lg border flex items-center justify-center transition-all
                      ${resize.keepAspectRatio
                        ? 'bg-violet-500/20 text-violet-300 border-violet-500/40'
                        : 'bg-white/5 text-slate-500 border-white/10 hover:text-white'}
                    `}
                  >
                    {resize.keepAspectRatio ? <Link2 className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                  </button>
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Height</label>
                    <input
                      type="number"
                      min="1"
                      max="10000"
                      value={resize.height || ''}
                      onChange={(e) => handleHeight(parseInt(e.target.value))}
                      className={fieldClasses}
                      placeholder="Auto"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-2">
                    <Lock className="w-3.5 h-3.5" />
                    Aspect Ratio
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {ASPECT_PRESETS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => pickPreset(p.ratio)}
                        aria-pressed={isActivePreset(p.ratio)}
                        className={`
                          py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all
                          ${isActivePreset(p.ratio)
                            ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white'
                            : 'bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 hover:text-white'}
                        `}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
