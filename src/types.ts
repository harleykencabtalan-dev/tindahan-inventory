export type BusinessType = 'sari-sari' | 'rice';

export type StoreCategory =
  | 'Rice'
  | 'Drinks'
  | 'Snacks'
  | 'Canned & Noodles'
  | 'Condiments'
  | 'Toiletries'
  | 'Sari-Sari';

export type UnitType = 'kg' | 'pc' | 'pack' | 'sachet' | 'bottle' | 'can';

export const SARI_SARI_CATEGORIES: { id: Exclude<StoreCategory, 'Rice'>; label: string }[] = [
  { id: 'Drinks', label: 'Inumin' },
  { id: 'Snacks', label: 'Meryenda' },
  { id: 'Canned & Noodles', label: 'De Lata & Noodles' },
  { id: 'Condiments', label: 'Pampalasa' },
  { id: 'Toiletries', label: 'Panligo & Panlaba' },
  { id: 'Sari-Sari', label: 'Iba Pang Paninda' },
];

export function getCategoryLabel(category: StoreCategory): string {
  if (category === 'Rice') return 'Bigas';
  return SARI_SARI_CATEGORIES.find((c) => c.id === category)?.label ?? category;
}

export const SARI_SARI_UNITS: { id: Exclude<UnitType, 'kg'>; label: string }[] = [
  { id: 'pc', label: 'piraso (pc)' },
  { id: 'pack', label: 'pakete (pack)' },
  { id: 'sachet', label: 'sachet' },
  { id: 'bottle', label: 'bote' },
  { id: 'can', label: 'lata' },
];

export interface Product {
  id?: string;
  name: string;
  size?: string;        // Optional size/variant (e.g. "Twin Pack", "295ml", "1.5L", "Small")
  imageUrl?: string;    // Optional HTTPS image URL or compressed data:image/... thumbnail
  category: StoreCategory;
  unit: UnitType;
  price: number;        // Selling price per unit (or per kg)
  costPrice: number;    // Cost price per unit (for reference)
  stock: number;        // Current stock (supports decimals for kg)
  lowStockThreshold: number;
  bulkQty?: number;       // Optional units per bulk bundle (e.g. 25 kg = 1 sack, 30 pcs = 1 tray)
  bulkPrice?: number;     // Optional total selling price (₱) for 1 bulk bundle (benta)
  bulkCostPrice?: number; // Optional total cost price (₱) for 1 bulk bundle (puhunan)
  updatedAt: number;
}

export function getSuggestedSizeChips(
  name: string,
  category: StoreCategory,
  unit: UnitType
): readonly string[] {
  const key = normalizeTextKey(name);

  if (/\b(egg|eggs|itlog)\b/.test(key)) {
    return ['Small', 'Medium', 'Large', 'XL', 'Tray (30s)'];
  }
  if (/\b(diaper|diapers|pampers|huggies|eq)\b/.test(key)) {
    return ['Small', 'Medium', 'Large', 'XL', 'XXL'];
  }
  if (
    /\b(coke|coca cola|sprite|royal|pepsi|rc|mountain dew|pop cola)\b/.test(key)
  ) {
    return ['Sakto (200ml)', 'Mismo (295ml)', '8oz', '1L', '1.5L'];
  }
  if (
    unit !== 'sachet' &&
    /\b(toyo|soy sauce|suka|vinegar|patis|cooking oil|mantika|zonrox|alcohol|dishwashing|liquid)\b/.test(
      key
    )
  ) {
    return ['100ml', '200ml', '250ml', '500ml', '1L'];
  }
  if (
    !/\b(powder|sachet|liquid)\b/.test(key) &&
    unit !== 'sachet' &&
    /\b(soap|sabon|safeguard|bioderm|silka|pride|champion|bar)\b/.test(key)
  ) {
    return ['Small (60g)', 'Regular (90g)', 'Big (135g)', 'Long Bar'];
  }
  if (
    unit !== 'bottle' &&
    !/\b(jar|bottle|bar)\b/.test(key) &&
    /\b(kape|coffee|kopiko|nescafe|great taste|san mig|surf|ariel|tide|breeze|wings)\b/.test(
      key
    )
  ) {
    return ['Single', 'Twin Pack', 'Trio', 'Small', 'Big'];
  }
  if (
    /\b(canton|mami|noodle|noodles|yakisoba|batchoy|cup noodle|lucky me|payless|nissin)\b/.test(
      key
    )
  ) {
    return ['Single Pack', 'Xtra Big', 'Cup (Small)', 'Cup (Big)'];
  }
  if (
    /\b(candy|kendi|choc nut|cloud 9|goya|kitkat|mentos|lollipop|toblerone|snow bear|maxx|white rabbit)\b/.test(
      key
    )
  ) {
    return ['Per Piece', 'Small', 'Regular', 'Big'];
  }
  if (
    category === 'Snacks' ||
    /\b(oishi|piattos|nova|chippy|clover|skyflakes|fita|rebisco|hansel|cracker|crackers|biscuit|biscuits|chips|graham|grahams|fudgee|presto)\b/.test(
      key
    )
  ) {
    return ['Single Pack', 'Small', 'Medium', 'Large', 'Family Pack'];
  }
  if (unit === 'can' || category === 'Canned & Noodles') {
    return ['Small (150g)', 'Regular (155g)', 'Big (175g+)', 'Large'];
  }
  if (unit === 'sachet') {
    return ['Single', 'Twin Pack', 'Small', 'Regular'];
  }
  if (unit === 'bottle' || category === 'Drinks') {
    return ['250ml', '350ml', '500ml', '1L', '1.5L'];
  }
  return ['Small', 'Medium', 'Large', 'Regular'];
}

export function normalizeTextKey(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function formatProductDisplayName(
  product: Pick<Product, 'name' | 'size'>
): string {
  const cleanName = product.name.trim();
  const cleanSize = product.size?.trim();
  if (!cleanSize) return cleanName;
  const normName = normalizeTextKey(cleanName);
  const normSize = normalizeTextKey(cleanSize);
  if (normSize && ` ${normName} `.includes(` ${normSize} `)) {
    return cleanName;
  }
  return `${cleanName} (${cleanSize})`;
}

export function getProductIdentityKey(name: string, size?: string): string {
  const normName = normalizeTextKey(name);
  if (!normName) return '';
  const normSize = size ? normalizeTextKey(size) : '';
  if (!normSize) return normName;
  if (` ${normName} `.includes(` ${normSize} `)) {
    return normName;
  }
  return `${normName} ${normSize}`;
}

export function findDuplicateProduct(
  products: Product[],
  name: string,
  size?: string,
  excludeId?: string
): Product | null {
  const targetKey = getProductIdentityKey(name, size);
  if (!targetKey) return null;
  for (const p of products) {
    if (excludeId && p.id === excludeId) continue;
    if (getProductIdentityKey(p.name, p.size) === targetKey) {
      return p;
    }
  }
  return null;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SaleItem {
  productId: string;
  name: string;
  unit: UnitType;
  price: number;
  costPrice?: number;
  quantity: number;
  subtotal: number;
  profit?: number;
}

export interface Sale {
  id?: string;
  source?: BusinessType;
  items: SaleItem[];
  total: number;
  totalCost?: number;
  profit?: number;
  cashReceived: number;
  change: number;
  createdAt: number;
  voided?: boolean;
}

export interface StockLog {
  id?: string;
  productId: string;
  productName: string;
  business: BusinessType;
  unit: UnitType;
  quantityAdded: number;
  createdAt: number;
}

export function getSaleSource(sale: Sale): BusinessType {
  if (sale.source) return sale.source;
  const allKg = sale.items.length > 0 && sale.items.every((i) => i.unit === 'kg');
  return allKg ? 'rice' : 'sari-sari';
}

export function roundNum(n: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round((n + Number.EPSILON) * factor) / factor;
}

export function formatPeso(amount: number): string {
  return `₱${amount.toLocaleString('en-PH', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export const KG_PER_SACK = 25;

export function splitRiceKg(
  totalKg: number,
  kgPerSack = KG_PER_SACK
): { sacks: number; extraKg: number } {
  const clean = Math.max(0, roundNum(totalKg, 2));
  const sacks = Math.floor(clean / kgPerSack);
  const extraKg = roundNum(clean - sacks * kgPerSack, 2);
  return { sacks, extraKg };
}

export function formatRiceStock(totalKg: number, kgPerSack = KG_PER_SACK): string {
  const { sacks, extraKg } = splitRiceKg(totalKg, kgPerSack);
  if (sacks > 0 && extraKg > 0) {
    return `${sacks} sack${sacks === 1 ? '' : 's'} + ${extraKg} kg`;
  }
  if (sacks > 0) {
    return `${sacks} sack${sacks === 1 ? '' : 's'} (${roundNum(totalKg, 2)} kg)`;
  }
  return `${roundNum(totalKg, 2)} kg`;
}

export function formatQty(qty: number, unit: UnitType): string {
  const clean = roundNum(qty, 2);
  if (unit === 'kg') {
    return formatRiceStock(clean, KG_PER_SACK);
  }
  return `${clean} ${unit}${clean !== 1 && unit === 'pc' ? 's' : ''}`;
}

export interface LinePricingResult {
  subtotal: number;
  regularSubtotal: number;
  savings: number;
  bundlesApplied: number;
  remainderQty: number;
  isBulkApplied: boolean;
  effectiveUnitPrice: number;
}

export function hasValidBulkPricing(
  product: Pick<Product, 'price' | 'bulkQty' | 'bulkPrice'>
): boolean {
  const { bulkQty, bulkPrice } = product;
  if (
    typeof bulkQty !== 'number' ||
    typeof bulkPrice !== 'number' ||
    !Number.isFinite(bulkQty) ||
    !Number.isFinite(bulkPrice) ||
    bulkQty <= 0 ||
    bulkPrice < 0
  ) {
    return false;
  }
  const regularBundleTotal = roundNum(product.price * bulkQty, 2);
  return bulkPrice < regularBundleTotal;
}

export function computeLinePricing(
  product: Pick<Product, 'price' | 'bulkQty' | 'bulkPrice'>,
  quantity: number
): LinePricingResult {
  const cleanQty = Math.max(0, roundNum(quantity, 2));
  const regularSubtotal = roundNum(product.price * cleanQty, 2);

  if (cleanQty <= 0 || !hasValidBulkPricing(product)) {
    return {
      subtotal: regularSubtotal,
      regularSubtotal,
      savings: 0,
      bundlesApplied: 0,
      remainderQty: cleanQty,
      isBulkApplied: false,
      effectiveUnitPrice: product.price,
    };
  }

  const bulkQty = roundNum(product.bulkQty!, 2);
  const bulkPrice = roundNum(product.bulkPrice!, 2);
  const bundlesApplied = Math.floor((cleanQty + 1e-9) / bulkQty);

  if (bundlesApplied <= 0) {
    return {
      subtotal: regularSubtotal,
      regularSubtotal,
      savings: 0,
      bundlesApplied: 0,
      remainderQty: cleanQty,
      isBulkApplied: false,
      effectiveUnitPrice: product.price,
    };
  }

  const remainderQty = Math.max(0, roundNum(cleanQty - bundlesApplied * bulkQty, 2));
  const subtotal = roundNum(bundlesApplied * bulkPrice + remainderQty * product.price, 2);
  const savings = Math.max(0, roundNum(regularSubtotal - subtotal, 2));
  const effectiveUnitPrice = roundNum(subtotal / cleanQty, 2);

  return {
    subtotal,
    regularSubtotal,
    savings,
    bundlesApplied,
    remainderQty,
    isBulkApplied: savings > 0,
    effectiveUnitPrice,
  };
}

export function formatBulkLabel(bulkQty: number, unit: UnitType): string {
  const clean = roundNum(bulkQty, 2);
  if (unit === 'kg' && clean === KG_PER_SACK) {
    return `1 Sack (${KG_PER_SACK} kg)`;
  }
  return `${clean} ${unit}${clean !== 1 && unit === 'pc' ? 's' : ''}`;
}

export const PROFIT_PERCENT_PRESETS = [10, 20, 30] as const;

export function calculateSellPriceFromProfitPercent(
  costPrice: number,
  profitPercent: number
): number {
  if (!Number.isFinite(costPrice) || costPrice < 0) return 0;
  if (!Number.isFinite(profitPercent) || profitPercent < 0) {
    return Math.ceil(roundNum(costPrice, 4));
  }
  const raw = roundNum(costPrice * (1 + profitPercent / 100), 4);
  return Math.ceil(raw);
}

export function calculateProfitPercent(
  costPrice: number,
  sellPrice: number
): number | null {
  if (!Number.isFinite(costPrice) || costPrice <= 0 || !Number.isFinite(sellPrice)) {
    return null;
  }
  return roundNum(((sellPrice - costPrice) / costPrice) * 100, 1);
}

export function isCostGreaterThanSell(
  costPrice: number,
  sellPrice: number
): boolean {
  if (!Number.isFinite(costPrice) || !Number.isFinite(sellPrice)) return false;
  return costPrice > 0 && roundNum(costPrice, 2) > roundNum(sellPrice, 2);
}
