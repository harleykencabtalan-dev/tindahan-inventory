import {
  type Product,
  type StoreCategory,
  type UnitType,
  roundNum,
} from '../types';

export interface RawScannedItem {
  rawName?: unknown;
  matchedProductId?: unknown;
  suggestedName?: unknown;
  category?: unknown;
  unit?: unknown;
  quantity?: unknown;
  unitCostPrice?: unknown;
}

export interface ReviewReceiptItem {
  localId: string;
  selected: boolean;
  mode: 'restock' | 'new';
  matchedProductId: string | null;
  rawName: string;
  name: string;
  category: StoreCategory;
  unit: UnitType;
  quantity: string;
  costPrice: string;
  sellingPrice: string;
  updateCostPrice: boolean;
}

export interface ConfirmedReceiptItem {
  mode: 'restock' | 'new';
  productId?: string;
  name: string;
  category: StoreCategory;
  unit: UnitType;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
  updateCostPrice: boolean;
}

const VALID_CATEGORIES = new Set<StoreCategory>([
  'Rice',
  'Drinks',
  'Snacks',
  'Canned & Noodles',
  'Condiments',
  'Toiletries',
  'Sari-Sari',
]);

const VALID_UNITS = new Set<UnitType>(['kg', 'pc', 'pack', 'sachet', 'bottle', 'can']);

const MAX_PDF_BYTES = 4 * 1024 * 1024;
const MAX_IMAGE_DIM = 1600;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image file.'));
    img.src = src;
  });
}

export async function compressImageToBase64(
  file: File
): Promise<{ base64Data: string; mimeType: string }> {
  if (file.type === 'application/pdf') {
    if (file.size > MAX_PDF_BYTES) {
      throw new Error('PDF is too large (max 4 MB). Try taking a photo of the receipt instead.');
    }
    const dataUrl = await readFileAsDataUrl(file);
    const commaIdx = dataUrl.indexOf(',');
    return {
      base64Data: commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl,
      mimeType: 'application/pdf',
    };
  }

  const dataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(dataUrl);

  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  if (width > MAX_IMAGE_DIM || height > MAX_IMAGE_DIM) {
    if (width >= height) {
      height = Math.max(1, Math.round((height * MAX_IMAGE_DIM) / width));
      width = MAX_IMAGE_DIM;
    } else {
      width = Math.max(1, Math.round((width * MAX_IMAGE_DIM) / height));
      height = MAX_IMAGE_DIM;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not prepare image for upload.');
  }
  ctx.drawImage(img, 0, 0, width, height);

  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.82);
  const commaIdx = jpegDataUrl.indexOf(',');
  return {
    base64Data: commaIdx >= 0 ? jpegDataUrl.slice(commaIdx + 1) : jpegDataUrl,
    mimeType: 'image/jpeg',
  };
}

export function normalizeScannedItems(
  rawItems: RawScannedItem[],
  existingProducts: Product[]
): ReviewReceiptItem[] {
  const productById = new Map<string, Product>();
  for (const p of existingProducts) {
    if (p.id) productById.set(p.id, p);
  }

  return rawItems.map((raw, idx) => {
    const rawId = typeof raw.matchedProductId === 'string' ? raw.matchedProductId.trim() : '';
    const matched = rawId ? productById.get(rawId) ?? null : null;

    let category: StoreCategory = VALID_CATEGORIES.has(raw.category as StoreCategory)
      ? (raw.category as StoreCategory)
      : 'Sari-Sari';
    let unit: UnitType = VALID_UNITS.has(raw.unit as UnitType)
      ? (raw.unit as UnitType)
      : 'pc';

    if (category === 'Rice') unit = 'kg';
    if (unit === 'kg') category = 'Rice';

    if (matched) {
      category = matched.category;
      unit = matched.unit;
    }

    const rawQty = Number(raw.quantity);
    const cleanQty = Number.isFinite(rawQty) && rawQty > 0 ? roundNum(rawQty, 2) : 1;

    const rawCost = Number(raw.unitCostPrice);
    const cleanCost = Number.isFinite(rawCost) && rawCost >= 0 ? roundNum(rawCost, 2) : 0;

    const rawName = typeof raw.rawName === 'string' ? raw.rawName.trim() : '';
    const suggestedName =
      typeof raw.suggestedName === 'string' && raw.suggestedName.trim()
        ? raw.suggestedName.trim().slice(0, 120)
        : rawName.slice(0, 120) || 'Unnamed Item';

    const effectiveCost =
      cleanCost > 0 ? cleanCost : matched ? roundNum(matched.costPrice || 0, 2) : 0;

    return {
      localId: `scan-${Date.now()}-${idx}`,
      selected: true,
      mode: matched ? 'restock' : 'new',
      matchedProductId: matched?.id ?? null,
      rawName: rawName || suggestedName,
      name: matched ? matched.name : suggestedName,
      category,
      unit,
      quantity: String(cleanQty),
      costPrice: effectiveCost > 0 ? String(effectiveCost) : '',
      sellingPrice: matched ? String(matched.price) : '',
      updateCostPrice: cleanCost > 0,
    };
  });
}

export async function scanReceiptWithAI(
  file: File,
  existingProducts: Product[],
  idToken: string
): Promise<ReviewReceiptItem[]> {
  const { base64Data, mimeType } = await compressImageToBase64(file);

  const compactProducts = existingProducts
    .filter((p) => Boolean(p.id))
    .map((p) => ({
      id: p.id!,
      name: p.name,
      category: p.category,
      unit: p.unit,
    }));

  const response = await fetch('/api/scan-receipt', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      base64Data,
      mimeType,
      existingProducts: compactProducts,
    }),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    items?: RawScannedItem[];
    error?: string;
  };

  if (!response.ok) {
    throw new Error(payload.error || 'Failed to scan receipt.');
  }

  return normalizeScannedItems(Array.isArray(payload.items) ? payload.items : [], existingProducts);
}
