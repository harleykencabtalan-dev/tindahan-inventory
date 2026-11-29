const MAX_THUMB_DIM = 200;
const MAX_DATA_URL_LENGTH = 45000;

export function isValidProductImageUrl(url?: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 65000) return false;
  return (
    /^https:\/\/.+/.test(trimmed) ||
    /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(trimmed)
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image file.'));
    img.src = src;
  });
}

/**
 * Compresses an uploaded or camera product photo into a compact JPEG data URL (<= 45 KB)
 * so it can be stored directly inside Firestore at ₱0 storage cost.
 */
export async function compressProductThumbnail(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, or WebP).');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) {
    throw new Error('Selected image has invalid dimensions.');
  }

  let targetW = srcW;
  let targetH = srcH;
  if (srcW > MAX_THUMB_DIM || srcH > MAX_THUMB_DIM) {
    if (srcW >= srcH) {
      targetH = Math.max(1, Math.round((srcH * MAX_THUMB_DIM) / srcW));
      targetW = MAX_THUMB_DIM;
    } else {
      targetW = Math.max(1, Math.round((srcW * MAX_THUMB_DIM) / srcH));
      targetH = MAX_THUMB_DIM;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not process product photo.');
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  for (const quality of [0.78, 0.65, 0.52, 0.4]) {
    const out = canvas.toDataURL('image/jpeg', quality);
    if (out.length <= MAX_DATA_URL_LENGTH) {
      return out;
    }
  }

  throw new Error('Photo is still too large after compression. Please try a closer crop.');
}
