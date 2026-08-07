export type ImageFormat = 'png' | 'jpeg' | 'webp';

export const IMAGE_FORMATS: ImageFormat[] = ['png', 'jpeg', 'webp'];

export interface SelectedFile {
  file: File;
  preview: string;
  id: string;
}

export interface ConvertedImage {
  url: string;
  size: number;
  width: number;
  height: number;
}

export const MIME: Record<ImageFormat, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

export type ResizeMode = 'off' | 'percent' | 'dimensions';

export interface ResizeSettings {
  mode: ResizeMode;
  /** Scale factor percentage, 1–500, used when mode === 'percent'. */
  percent: number;
  /** Target width in px, used when mode === 'dimensions'. */
  width: number;
  /** Target height in px, used when mode === 'dimensions'. */
  height: number;
  /** When true, dimensions mode fits the image inside the width/height box keeping aspect ratio. */
  keepAspectRatio: boolean;
}

export const DEFAULT_RESIZE: ResizeSettings = {
  mode: 'off',
  percent: 50,
  width: 1280,
  height: 720,
  keepAspectRatio: true,
};

export interface Size {
  width: number;
  height: number;
}

export function loadImageSize(file: File): Promise<Size> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read image dimensions'));
    };
    img.src = url;
  });
}

export function computeResizedDimensions(source: Size, resize: ResizeSettings): Size {
  if (resize.mode === 'off') return { ...source };
  if (resize.mode === 'percent') {
    const factor = resize.percent / 100;
    return {
      width: Math.max(1, Math.round(source.width * factor)),
      height: Math.max(1, Math.round(source.height * factor)),
    };
  }
  const aspect = source.width / source.height;
  let width = resize.width;
  let height = resize.height;
  if (resize.keepAspectRatio) {
    if (width > 0 && height > 0) {
      const scale = Math.min(width / source.width, height / source.height);
      return {
        width: Math.max(1, Math.round(source.width * scale)),
        height: Math.max(1, Math.round(source.height * scale)),
      };
    }
    if (width > 0) {
      height = Math.max(1, Math.round(width / aspect));
    } else if (height > 0) {
      width = Math.max(1, Math.round(height * aspect));
    } else {
      return { ...source };
    }
  } else {
    width = width > 0 ? width : source.width;
    height = height > 0 ? height : source.height;
  }
  return { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) };
}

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
  quality: number,
  resize: ResizeSettings = DEFAULT_RESIZE
): Promise<ConvertedImage> {
  return new Promise((resolve, reject) => {
    const sourceUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const { width, height } = computeResizedDimensions(
        { width: img.naturalWidth, height: img.naturalHeight },
        resize
      );
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(sourceUrl);
        reject(new Error('Canvas 2D is not supported'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(sourceUrl);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Conversion failed'));
            return;
          }
          resolve({ url: URL.createObjectURL(blob), size: blob.size, width, height });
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
