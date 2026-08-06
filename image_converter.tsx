import React, { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  Upload, 
  Image as ImageIcon, 
  Settings2, 
  Download, 
  RefreshCw, 
  Trash2,
  FileImage,
  ArrowRight,
  Maximize2
} from 'lucide-react';

type ImageFormat = 'png' | 'jpeg' | 'webp';

interface SelectedFile {
  file: File;
  preview: string;
  id: string;
}

export default function ImageConverter() {
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [targetFormat, setTargetFormat] = useState<ImageFormat>('webp');
  const [quality, setQuality] = useState<number>(80);
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [convertedFileUrl, setConvertedFileUrl] = useState<string | null>(null);
  const [convertedFileSize, setConvertedFileSize] = useState<number | null>(null);
  
  // Dummy ref for a hidden canvas if we were actually processing
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      const previewUrl = URL.createObjectURL(file);
      setSelectedFile({
        file,
        preview: previewUrl,
        id: Math.random().toString(36).substring(7)
      });
      // Reset previous conversions when a new file is uploaded
      setConvertedFileUrl(null);
      setConvertedFileSize(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
      'image/gif': ['.gif']
    },
    maxFiles: 1,
    multiple: false
  });

  const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  const handleClear = () => {
    if (selectedFile) {
      URL.revokeObjectURL(selectedFile.preview);
    }
    setSelectedFile(null);
    setConvertedFileUrl(null);
    setConvertedFileSize(null);
  };

  const handleConvert = () => {
    if (!selectedFile) return;
    
    setIsConverting(true);
    
    // Simulate processing time
    setTimeout(() => {
      setIsConverting(false);
      // In a real app, this would be the URL from canvas.toBlob()
      setConvertedFileUrl(selectedFile.preview); 
      // Mocking a reduced file size
      setConvertedFileSize(selectedFile.file.size * (quality / 100) * 0.8);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-300 font-sans relative overflow-hidden selection:bg-fuchsia-500/30">
      
      {/* Ambient Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-violet-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-fuchsia-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-cyan-600/10 blur-[120px] pointer-events-none" />

      {/* Header */}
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
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-6">
            Convert Images <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-fuchsia-400">Client-Side</span>
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Fast, secure, and beautiful. Transform your images to WEBP, PNG, or JPEG instantly in your browser without any server uploads.
          </p>
        </div>

        {/* Glassmorphism Card */}
        <div className="bg-white/[0.03] backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/10 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[550px]">
            
            {/* Left Column: Upload / Preview Area */}
            <div className="lg:col-span-8 p-6 lg:p-10 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-center relative">
              
              {!selectedFile ? (
                <div 
                  {...getRootProps()} 
                  className={`
                    border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-12 text-center cursor-pointer transition-all duration-300 min-h-[400px] relative overflow-hidden group
                    ${isDragActive ? 'border-fuchsia-500 bg-fuchsia-500/10' : 'border-white/10 hover:border-white/30 hover:bg-white/5'}
                    ${isDragReject ? 'border-red-500 bg-red-500/10' : ''}
                  `}
                >
                  <input {...getInputProps()} />
                  
                  {/* Hover gradient effect inside dropzone */}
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
              ) : (
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <ImageIcon className="w-5 h-5 text-fuchsia-400" />
                      Original Image
                    </h3>
                    <button 
                      onClick={handleClear}
                      className="text-slate-400 hover:text-red-400 transition-colors p-2 rounded-xl hover:bg-red-500/10"
                      title="Remove image"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <div className="flex-1 bg-black/40 rounded-2xl overflow-hidden relative flex items-center justify-center min-h-[300px] border border-white/5">
                     {/* Dark Checkerboard background for transparent images */}
                    <div className="absolute inset-0 opacity-30 pointer-events-none" 
                         style={{ backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,0.05) 25%, transparent 25%), linear-gradient(135deg, rgba(255,255,255,0.05) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.05) 75%), linear-gradient(135deg, transparent 75%, rgba(255,255,255,0.05) 75%)', backgroundSize: '20px 20px', backgroundPosition: '0 0, 10px 0, 10px -10px, 0px 10px' }}>
                    </div>
                    <img 
                      src={selectedFile.preview} 
                      alt="Preview" 
                      className="max-w-full max-h-[400px] object-contain relative z-10 drop-shadow-2xl"
                    />
                  </div>
                  
                  <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-300 bg-white/5 p-4 rounded-xl border border-white/5 backdrop-blur-md">
                    <div className="flex items-center gap-2">
                      <FileImage className="w-4 h-4 text-slate-400" />
                      <span className="font-medium truncate max-w-[150px]" title={selectedFile.file.name}>
                        {selectedFile.file.name}
                      </span>
                    </div>
                    <div className="h-5 w-px bg-white/10 hidden sm:block"></div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-fuchsia-400 uppercase tracking-wider">{selectedFile.file.type.split('/')[1]}</span>
                    </div>
                    <div className="h-5 w-px bg-white/10 hidden sm:block"></div>
                    <div className="flex items-center gap-2">
                      <Maximize2 className="w-4 h-4 text-slate-400" />
                      <span>{formatBytes(selectedFile.file.size)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Settings & Actions */}
            <div className="lg:col-span-4 flex flex-col bg-black/20">
              <div className="p-6 lg:p-10 flex-1 flex flex-col">
                <div className="flex items-center gap-3 mb-8">
                  <div className="bg-white/10 p-2 rounded-lg">
                    <Settings2 className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Settings</h3>
                </div>

                {/* Format Selection */}
                <div className="mb-10">
                  <label className="block text-sm font-semibold text-slate-400 mb-4 tracking-wide uppercase">Convert to</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['webp', 'png', 'jpeg'] as ImageFormat[]).map((format) => (
                      <button
                        key={format}
                        onClick={() => setTargetFormat(format)}
                        className={`
                          py-3 px-3 rounded-xl text-sm font-bold uppercase transition-all duration-300
                          ${targetFormat === format 
                            ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-[0_0_20px_rgba(217,70,239,0.3)] border-transparent' 
                            : 'bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 hover:text-white'}
                        `}
                      >
                        {format}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quality Slider */}
                <div className={`mb-10 transition-opacity duration-300 ${targetFormat === 'png' ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
                  <div className="flex justify-between items-end mb-4">
                    <label className="block text-sm font-semibold text-slate-400 tracking-wide uppercase">Image Quality</label>
                    <span className="text-sm font-bold text-fuchsia-400 bg-fuchsia-500/10 px-3 py-1 rounded-lg border border-fuchsia-500/20">{quality}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="100" 
                    value={quality} 
                    onChange={(e) => setQuality(parseInt(e.target.value))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-fuchsia-500"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-3 font-medium">
                    <span>Smaller File</span>
                    <span>Better Quality</span>
                  </div>
                </div>

                {/* Conversion Action */}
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
                </div>
              </div>

              {/* Success Result Area */}
              <div className={`bg-gradient-to-b from-black/20 to-black/40 p-6 lg:p-10 transition-all duration-500 ease-in-out border-t border-white/5 relative overflow-hidden ${convertedFileUrl ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 py-0 border-t-0'}`}>
                
                {/* Success Glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-50" />
                
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-emerald-500/20 p-2 rounded-xl border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                    <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <h4 className="font-bold text-white text-xl">Conversion Ready!</h4>
                </div>
                
                <div className="bg-white/5 rounded-xl p-5 border border-white/10 backdrop-blur-sm mb-6 flex items-center justify-between">
                   <div>
                     <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">New Size</p>
                     <p className="font-bold text-white text-lg">{formatBytes(convertedFileSize || 0)}</p>
                   </div>
                   {selectedFile && convertedFileSize && (
                     <div className="text-right">
                       <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Saved</p>
                       <p className="font-bold text-emerald-400 text-lg shadow-emerald-400/20 drop-shadow-md">
                         {Math.max(0, Math.round((1 - (convertedFileSize / selectedFile.file.size)) * 100))}%
                       </p>
                     </div>
                   )}
                </div>

                <a
                  href={convertedFileUrl || '#'}
                  download={`converted-image.${targetFormat}`}
                  className="w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 bg-white text-slate-900 hover:bg-slate-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] hover:-translate-y-1 text-lg"
                >
                  <Download className="w-6 h-6" />
                  Download {targetFormat.toUpperCase()}
                </a>
              </div>
            </div>
          </div>
        </div>
        
        {/* Features Section */}
        <div className="mt-24 grid md:grid-cols-3 gap-8 pb-16">
           <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
             <div className="w-14 h-14 bg-violet-500/20 rounded-2xl flex items-center justify-center mb-6 text-violet-400 border border-violet-500/20 shadow-[0_0_20px_rgba(139,92,246,0.15)]">
               <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
             </div>
             <h3 className="text-xl font-bold text-white mb-3">100% Private</h3>
             <p className="text-slate-400 leading-relaxed">Everything happens locally in your browser. Your images never touch our servers, ensuring absolute privacy.</p>
           </div>
           <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
             <div className="w-14 h-14 bg-fuchsia-500/20 rounded-2xl flex items-center justify-center mb-6 text-fuchsia-400 border border-fuchsia-500/20 shadow-[0_0_20px_rgba(217,70,239,0.15)]">
               <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
             </div>
             <h3 className="text-xl font-bold text-white mb-3">Lightning Fast</h3>
             <p className="text-slate-400 leading-relaxed">By harnessing the Canvas API natively, conversions happen instantly without waiting for network latency.</p>
           </div>
           <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
             <div className="w-14 h-14 bg-cyan-500/20 rounded-2xl flex items-center justify-center mb-6 text-cyan-400 border border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
               <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             </div>
             <h3 className="text-xl font-bold text-white mb-3">Completely Free</h3>
             <p className="text-slate-400 leading-relaxed">No subscriptions, no watermarks, no hidden costs. A beautiful, truly free toolkit for everyone.</p>
           </div>
        </div>
      </main>

      {/* Hidden canvas for actual conversion logic (stubbed out here) */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}