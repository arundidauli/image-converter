'use client';

import { FileImage, Image as ImageIcon, Maximize2, Trash2, Upload } from 'lucide-react';
import type { useDropzone } from 'react-dropzone';
import type { SelectedFile, Size } from '@/lib/convertImage';
import { formatBytes } from '@/lib/convertImage';

type DropzoneHooks = ReturnType<typeof useDropzone>;

interface DropzoneProps {
  file: SelectedFile | null;
  isDragActive: boolean;
  isDragReject: boolean;
  getRootProps: DropzoneHooks['getRootProps'];
  getInputProps: DropzoneHooks['getInputProps'];
  onClear: () => void;
  sourceSize: Size | null;
}

export default function Dropzone({ file, isDragActive, isDragReject, getRootProps, getInputProps, onClear, sourceSize }: DropzoneProps) {
  if (!file) {
    return (
      <div
        {...getRootProps()}
        className={`
          w-full border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-6 sm:p-8 text-center cursor-pointer transition-all duration-300 min-h-[200px] sm:min-h-[260px] relative overflow-hidden group
          ${isDragActive ? 'border-fuchsia-500 bg-fuchsia-500/10' : 'border-white/10 hover:border-white/30 hover:bg-white/5'}
          ${isDragReject ? 'border-red-500 bg-red-500/10' : ''}
        `}
      >
        <input {...getInputProps()} />

        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div className={`p-4 sm:p-5 rounded-full mb-4 sm:mb-6 transition-all duration-300 ${isDragActive ? 'bg-fuchsia-500/20 text-fuchsia-400 scale-110' : 'bg-white/5 text-slate-400 group-hover:text-white'}`}>
          <Upload className="w-9 h-9 sm:w-10 sm:h-10" />
        </div>
        <h3 className="text-lg sm:text-xl font-semibold text-white mb-2 sm:mb-3">
          {isDragActive ? 'Drop image here' : 'Drag & drop your image here'}
        </h3>
        <p className="text-xs sm:text-sm text-slate-400 mb-6 sm:mb-8 max-w-xs">
          Supports JPG, PNG, WEBP, GIF up to 50MB
        </p>
        <button className="px-6 py-2.5 sm:px-8 sm:py-3 bg-white/10 border border-white/10 text-white rounded-xl font-semibold hover:bg-white/20 transition-all focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:ring-offset-2 focus:ring-offset-[#030712]">
          Browse Files
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h3 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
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

      <div className="flex-1 bg-black/40 rounded-2xl overflow-hidden relative flex items-center justify-center min-h-[150px] sm:min-h-[220px] border border-white/5">
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(45deg, rgba(255,255,255,0.05) 25%, transparent 25%), linear-gradient(135deg, rgba(255,255,255,0.05) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.05) 75%), linear-gradient(135deg, transparent 75%, rgba(255,255,255,0.05) 75%)',
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 10px 0, 10px -10px, 0px 10px',
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- blob object URLs cannot go through the Next image optimizer */}
        <img
          src={file.preview}
          alt={`Original image: ${file.file.name}`}
          className="max-w-full max-h-[35vh] sm:max-h-[45vh] object-contain relative z-10 drop-shadow-2xl"
        />
      </div>

      <div className="mt-4 sm:mt-6 flex flex-wrap gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-300 bg-white/5 p-3 sm:p-4 rounded-xl border border-white/5 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <FileImage className="w-4 h-4 text-slate-400" />
          <span className="font-medium truncate max-w-[150px]" title={file.file.name}>
            {file.file.name}
          </span>
        </div>
        <div className="h-5 w-px bg-white/10 hidden sm:block"></div>
        {sourceSize && (
          <>
            <div className="flex items-center gap-2">
              <Maximize2 className="w-4 h-4 text-slate-400" />
              <span>{sourceSize.width} × {sourceSize.height} px</span>
            </div>
            <div className="h-5 w-px bg-white/10 hidden sm:block"></div>
          </>
        )}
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
