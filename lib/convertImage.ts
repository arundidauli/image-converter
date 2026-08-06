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
}

export const MIME: Record<ImageFormat, string> = {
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
