import {
  type Product,
  type StoreCategory,
  type UnitType,
  calculateSellPriceFromProfitPercent,
  findDuplicateProduct,
  formatProductDisplayName,
  roundNum,
} from '../types';
import { findBestCatalogMatch } from './productCatalog';

export interface RawScannedItem {
  rawName?: unknown;
  matchedProductId?: unknown;
  suggestedName?: unknown;
  category?: unknown;
  unit?: unknown;
  receiptQty?: unknown;
  packSize?: unknown;
  quantity?: unknown;
  unitCostPrice?: unknown;
  lineTotal?: unknown;
  suggestedProfitPercent?: unknown;
}

export type RotationDegrees = 0 | 90 | 180 | 270;

export interface ScanReceiptResponse {
  items: ReviewReceiptItem[];
  computedTotalQty: number;
  computedReceiptQty: number;
  computedTotalAmount: number;
  receiptPrintedTotal: number | null;
  receiptPrintedTotalQty: number | null;
}

export interface ReviewReceiptItem {
  localId: string;
  selected: boolean;
  mode: 'restock' | 'new';
  matchedProductId: string | null;
  rawName: string;
  name: string;
  size?: string;
  imageUrl?: string;
  category: StoreCategory;
  unit: UnitType;
  receiptQty?: number;
  packSize?: number;
  quantity: string;
  costPrice: string;
  sellingPrice: string;
  updateCostPrice: boolean;
  suggestedProfitPercent?: number | null;
}

export interface ConfirmedReceiptItem {
  mode: 'restock' | 'new';
  productId?: string;
  name: string;
  size?: string;
  imageUrl?: string;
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
const MAX_IMAGE_DIM = 2400;
const SAFE_BASE64_THRESHOLD = 5_200_000;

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
  file: File,
  rotationDegrees: RotationDegrees = 0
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

  const rotated90or270 = rotationDegrees === 90 || rotationDegrees === 270;
  const canvas = document.createElement('canvas');
  canvas.width = rotated90or270 ? height : width;
  canvas.height = rotated90or270 ? width : height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not prepare image for upload.');
  }

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotationDegrees * Math.PI) / 180);
  ctx.drawImage(img, -width / 2, -height / 2, width, height);
  ctx.restore();

  const qualitySteps = [0.9, 0.82, 0.72];
  let base64Data = '';
  for (const quality of qualitySteps) {
    const jpegDataUrl = canvas.toDataURL('image/jpeg', quality);
    const commaIdx = jpegDataUrl.indexOf(',');
    base64Data = commaIdx >= 0 ? jpegDataUrl.slice(commaIdx + 1) : jpegDataUrl;
    if (base64Data.length <= SAFE_BASE64_THRESHOLD) {
      break;
    }
  }

  return {
    base64Data,
    mimeType: 'image/jpeg',
  };
}

export function computeReviewTotals(items: ReviewReceiptItem[]): {
  selectedCount: number;
  totalQty: number;
  totalReceiptQty: number;
  totalAmount: number;
} {
  let selectedCount = 0;
  let sumQty = 0;
  let sumReceiptQty = 0;
  let sumAmount = 0;

  for (const item of items) {
    if (!item.selected) continue;
    selectedCount += 1;
    const qty = Math.max(0, parseFloat(item.quantity) || 0);
    const rQty =
      (item.packSize ?? 1) > 1 && typeof item.receiptQty === 'number'
        ? Math.max(0, item.receiptQty)
        : qty;
    const cost = Math.max(0, parseFloat(item.costPrice) || 0);
    sumQty += qty;
    sumReceiptQty += rQty;
    sumAmount += qty * cost;
  }

  return {
    selectedCount,
    totalQty: roundNum(sumQty, 2),
    totalReceiptQty: roundNum(sumReceiptQty, 2),
    totalAmount: roundNum(sumAmount, 2),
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
    let matched = rawId ? productById.get(rawId) ?? null : null;

    let category: StoreCategory = VALID_CATEGORIES.has(raw.category as StoreCategory)
      ? (raw.category as StoreCategory)
      : 'Sari-Sari';
    let unit: UnitType = VALID_UNITS.has(raw.unit as UnitType)
      ? (raw.unit as UnitType)
      : 'pc';

    if (category === 'Rice') unit = 'kg';
    if (unit === 'kg') category = 'Rice';

    const rawName = typeof raw.rawName === 'string' ? raw.rawName.trim() : '';
    const suggestedName =
      typeof raw.suggestedName === 'string' && raw.suggestedName.trim()
        ? raw.suggestedName.trim().slice(0, 120)
        : rawName.slice(0, 120) || 'Unnamed Item';

    // Fallback duplicate prevention: if AI didn't map an ID, check exact normalized match in existing inventory
    if (!matched) {
      matched = findDuplicateProduct(existingProducts, suggestedName);
    }

    if (matched) {
      category = matched.category;
      unit = matched.unit;
    }

    const catalogMatch = !matched ? findBestCatalogMatch(suggestedName) : null;

    const rawQty = Number(raw.quantity);
    let cleanQty = Number.isFinite(rawQty) && rawQty > 0 ? roundNum(rawQty, 2) : 1;

    const rawReceiptQty = Number(raw.receiptQty);
    const cleanReceiptQty =
      Number.isFinite(rawReceiptQty) && rawReceiptQty > 0
        ? roundNum(rawReceiptQty, 2)
        : cleanQty;

    const rawPackSize = Number(raw.packSize);
    const cleanPackSize =
      Number.isFinite(rawPackSize) && rawPackSize > 1 ? roundNum(rawPackSize, 2) : 1;

    if (cleanPackSize > 1 && cleanReceiptQty > 0) {
      cleanQty = roundNum(cleanReceiptQty * cleanPackSize, 2);
    }

    const rawCost = Number(raw.unitCostPrice);
    const cleanCost = Number.isFinite(rawCost) && rawCost >= 0 ? roundNum(rawCost, 2) : 0;

    const effectiveCost =
      cleanCost > 0 ? cleanCost : matched ? roundNum(matched.costPrice || 0, 2) : 0;

    const rawMargin =
      raw.suggestedProfitPercent === null || raw.suggestedProfitPercent === undefined
        ? NaN
        : Number(raw.suggestedProfitPercent);
    const suggestedProfitPercent =
      Number.isFinite(rawMargin) && rawMargin >= 0 && rawMargin <= 200
        ? roundNum(rawMargin, 2)
        : null;

    const autoSellingPrice =
      !matched && effectiveCost > 0 && suggestedProfitPercent !== null
        ? String(calculateSellPriceFromProfitPercent(effectiveCost, suggestedProfitPercent))
        : '';

    return {
      localId: `scan-${Date.now()}-${idx}`,
      selected: true,
      mode: matched ? 'restock' : 'new',
      matchedProductId: matched?.id ?? null,
      rawName: rawName || suggestedName,
      name: matched ? matched.name : suggestedName,
      ...(matched?.size ? { size: matched.size } : catalogMatch?.size ? { size: catalogMatch.size } : {}),
      ...(matched?.imageUrl
        ? { imageUrl: matched.imageUrl }
        : catalogMatch?.imageUrl
          ? { imageUrl: catalogMatch.imageUrl }
          : {}),
      category,
      unit,
      receiptQty: cleanReceiptQty,
      packSize: cleanPackSize,
      quantity: String(cleanQty),
      costPrice: effectiveCost > 0 ? String(effectiveCost) : '',
      sellingPrice: matched ? String(matched.price) : autoSellingPrice,
      updateCostPrice: cleanCost > 0,
      suggestedProfitPercent,
    };
  });
}

export async function scanReceiptWithAI(
  file: File,
  existingProducts: Product[],
  idToken: string,
  rotationDegrees: RotationDegrees = 0
): Promise<ScanReceiptResponse> {
  const { base64Data, mimeType } = await compressImageToBase64(file, rotationDegrees);

  const compactProducts = existingProducts
    .filter((p) => Boolean(p.id))
    .map((p) => ({
      id: p.id!,
      name: formatProductDisplayName(p),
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
    receiptPrintedTotal?: unknown;
    receiptPrintedTotalQty?: unknown;
    error?: string;
  };

  if (!response.ok) {
    throw new Error(payload.error || 'Failed to scan receipt.');
  }

  const normalized = normalizeScannedItems(
    Array.isArray(payload.items) ? payload.items : [],
    existingProducts
  );
  const { totalQty, totalReceiptQty, totalAmount } = computeReviewTotals(normalized);

  const receiptPrintedTotal =
    typeof payload.receiptPrintedTotal === 'number' && Number.isFinite(payload.receiptPrintedTotal)
      ? roundNum(payload.receiptPrintedTotal, 2)
      : null;
  const receiptPrintedTotalQty =
    typeof payload.receiptPrintedTotalQty === 'number' &&
    Number.isFinite(payload.receiptPrintedTotalQty)
      ? roundNum(payload.receiptPrintedTotalQty, 2)
      : null;

  return {
    items: normalized,
    computedTotalQty: totalQty,
    computedReceiptQty: totalReceiptQty,
    computedTotalAmount: totalAmount,
    receiptPrintedTotal,
    receiptPrintedTotalQty,
  };
}
