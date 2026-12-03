/**
 * Converts a user-selected image File into a crisp square or contained Data URL
 * resized via canvas so local Stage 1 uploads stay fast and lightweight.
 */
export function readImageFileAsDataUrl(
  file: File,
  maxSize = 360,
  squareCrop = true
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        if (squareCrop) {
          const side = Math.min(img.naturalWidth, img.naturalHeight);
          const sx = Math.max(0, (img.naturalWidth - side) / 2);
          const sy = Math.max(0, (img.naturalHeight - side) / 2);
          const target = Math.min(maxSize, side);
          canvas.width = target;
          canvas.height = target;
          ctx.drawImage(img, sx, sy, side, side, 0, 0, target, target);
        } else {
          const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
          canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(mime, 0.9));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
