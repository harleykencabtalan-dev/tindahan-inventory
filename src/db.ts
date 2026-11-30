import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  writeBatch,
} from 'firebase/firestore';
import { firestore } from './firebase';
import {
  type Product,
  type Sale,
  type CartItem,
  type StockLog,
  type BusinessType,
  KG_PER_SACK,
  computeLinePricing,
  formatProductDisplayName,
  roundNum,
} from './types';
import { type ConfirmedReceiptItem } from './utils/receiptScanner';

const SAMPLE_PRODUCTS: Omit<Product, 'id'>[] = [
  {
    name: 'Dinorado Rice',
    category: 'Rice',
    unit: 'kg',
    price: 62,
    costPrice: 54,
    stock: 75,
    lowStockThreshold: 15,
    updatedAt: Date.now(),
  },
  {
    name: 'Sinandomeng Rice',
    category: 'Rice',
    unit: 'kg',
    price: 56,
    costPrice: 49,
    stock: 50,
    lowStockThreshold: 15,
    updatedAt: Date.now(),
  },
  {
    name: 'Jasmin Rice',
    category: 'Rice',
    unit: 'kg',
    price: 60,
    costPrice: 52,
    stock: 25,
    lowStockThreshold: 10,
    updatedAt: Date.now(),
  },
  {
    name: 'Lucky Me Pancit Canton (Original)',
    category: 'Canned & Noodles',
    unit: 'pack',
    price: 16,
    costPrice: 13,
    stock: 24,
    lowStockThreshold: 6,
    updatedAt: Date.now(),
  },
  {
    name: 'Lucky Me Pancit Canton (Calamansi)',
    category: 'Canned & Noodles',
    unit: 'pack',
    price: 16,
    costPrice: 13,
    stock: 18,
    lowStockThreshold: 6,
    updatedAt: Date.now(),
  },
  {
    name: 'Argentina Corned Beef 150g',
    category: 'Canned & Noodles',
    unit: 'can',
    price: 42,
    costPrice: 36,
    stock: 12,
    lowStockThreshold: 4,
    updatedAt: Date.now(),
  },
  {
    name: 'Coke Mismo 295ml',
    category: 'Drinks',
    unit: 'bottle',
    price: 20,
    costPrice: 15,
    stock: 24,
    lowStockThreshold: 6,
    updatedAt: Date.now(),
  },
  {
    name: 'Nescafe 3-in-1 Twin Pack',
    category: 'Drinks',
    unit: 'sachet',
    price: 15,
    costPrice: 12.5,
    stock: 30,
    lowStockThreshold: 10,
    updatedAt: Date.now(),
  },
  {
    name: 'Piattos Cheese (Small)',
    category: 'Snacks',
    unit: 'pack',
    price: 18,
    costPrice: 14,
    stock: 10,
    lowStockThreshold: 5,
    updatedAt: Date.now(),
  },
  {
    name: 'Silver Swan Soy Sauce (Sachet)',
    category: 'Condiments',
    unit: 'sachet',
    price: 12,
    costPrice: 9.5,
    stock: 15,
    lowStockThreshold: 5,
    updatedAt: Date.now(),
  },
  {
    name: 'Surf Powder Detergent (Sachet)',
    category: 'Toiletries',
    unit: 'sachet',
    price: 9,
    costPrice: 7,
    stock: 5,
    lowStockThreshold: 8,
    updatedAt: Date.now(),
  },
  {
    name: 'Eggs (Medium)',
    category: 'Sari-Sari',
    unit: 'pc',
    price: 9,
    costPrice: 7.5,
    stock: 30,
    lowStockThreshold: 10,
    updatedAt: Date.now(),
  },
];

function productsCol(uid: string) {
  return collection(firestore, 'stores', uid, 'products');
}

function salesCol(uid: string) {
  return collection(firestore, 'stores', uid, 'sales');
}

function stockLogsCol(uid: string) {
  return collection(firestore, 'stores', uid, 'stockLogs');
}

export function buildSaleRecord(
  cart: CartItem[],
  cashReceived: number,
  source: BusinessType
): Omit<Sale, 'id'> {
  let rawTotalCost = 0;
  const items = cart.map((c) => {
    const qty = roundNum(c.quantity, 2);
    const pricing = computeLinePricing(c.product, qty);
    const unitCost = c.product.costPrice || 0;
    const hasBulkCost =
      pricing.bundlesApplied > 0 &&
      typeof c.product.bulkCostPrice === 'number' &&
      Number.isFinite(c.product.bulkCostPrice) &&
      c.product.bulkCostPrice >= 0;
    const lineCost = hasBulkCost
      ? roundNum(
          pricing.bundlesApplied * c.product.bulkCostPrice! + pricing.remainderQty * unitCost,
          2
        )
      : roundNum(unitCost * qty, 2);
    const effectiveUnitCost =
      hasBulkCost && qty > 0 ? roundNum(lineCost / qty, 2) : unitCost;
    const itemProfit = roundNum(pricing.subtotal - lineCost, 2);
    rawTotalCost += lineCost;

    return {
      productId: c.product.id!,
      name: formatProductDisplayName(c.product),
      unit: c.product.unit,
      price: pricing.effectiveUnitPrice,
      costPrice: effectiveUnitCost,
      quantity: qty,
      subtotal: pricing.subtotal,
      profit: itemProfit,
    };
  });

  const total = roundNum(items.reduce((sum, item) => sum + item.subtotal, 0));
  const totalCost = roundNum(rawTotalCost);
  const profit = roundNum(total - totalCost);
  const change = roundNum(Math.max(0, cashReceived - total));

  return {
    source,
    items,
    total,
    totalCost,
    profit,
    cashReceived: roundNum(cashReceived),
    change,
    createdAt: Date.now(),
    voided: false,
  };
}

export function subscribeProducts(uid: string, onData: (items: Product[]) => void) {
  const q = query(productsCol(uid), orderBy('name'));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) })));
  });
}

export function subscribeSales(uid: string, onData: (items: Sale[]) => void) {
  const q = query(salesCol(uid), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Sale, 'id'>) })));
  });
}

export function subscribeStockLogs(uid: string, onData: (items: StockLog[]) => void) {
  const q = query(stockLogsCol(uid), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StockLog, 'id'>) })));
  });
}

export async function ensureSeeded(uid: string): Promise<void> {
  const key = `tindahan_seeded_v2_${uid}`;
  if (localStorage.getItem(key)) return;
  const snap = await getDocs(productsCol(uid));
  if (snap.empty) {
    const batch = writeBatch(firestore);
    const now = Date.now();
    for (const p of SAMPLE_PRODUCTS) {
      const ref = doc(productsCol(uid));
      batch.set(ref, { ...p, updatedAt: now });
    }
    await batch.commit();
  }
  localStorage.setItem(key, '1');
}

function cleanOptionalSize(size?: unknown): string | undefined {
  if (typeof size !== 'string') return undefined;
  const trimmed = size.trim().slice(0, 40);
  return trimmed ? trimmed : undefined;
}

function cleanOptionalImageUrl(url?: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 65000) return undefined;
  if (
    /^https:\/\/.+/.test(trimmed) ||
    /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(trimmed)
  ) {
    return trimmed;
  }
  return undefined;
}

function extractBulkFields(
  bulkQty?: number,
  bulkPrice?: number,
  bulkCostPrice?: number
): { hasBulk: boolean; bulkQty?: number; bulkPrice?: number; bulkCostPrice?: number } {
  const hasBulk =
    typeof bulkQty === 'number' &&
    Number.isFinite(bulkQty) &&
    bulkQty > 0 &&
    typeof bulkPrice === 'number' &&
    Number.isFinite(bulkPrice) &&
    bulkPrice >= 0;
  if (!hasBulk) return { hasBulk: false };

  const hasBulkCost =
    typeof bulkCostPrice === 'number' &&
    Number.isFinite(bulkCostPrice) &&
    bulkCostPrice >= 0;

  return {
    hasBulk: true,
    bulkQty: roundNum(bulkQty!, 2),
    bulkPrice: roundNum(bulkPrice!, 2),
    ...(hasBulkCost ? { bulkCostPrice: roundNum(bulkCostPrice!, 2) } : {}),
  };
}

export async function saveProduct(
  uid: string,
  payload: Omit<Product, 'id'>,
  existingId?: string
): Promise<void> {
  const { bulkQty, bulkPrice, bulkCostPrice, size, imageUrl, ...baseFields } = payload;
  const bulk = extractBulkFields(bulkQty, bulkPrice, bulkCostPrice);
  const cleanSize = cleanOptionalSize(size);
  const cleanImageUrl = cleanOptionalImageUrl(imageUrl);

  if (existingId) {
    await updateDoc(doc(firestore, 'stores', uid, 'products', existingId), {
      ...baseFields,
      size: cleanSize ?? deleteField(),
      imageUrl: cleanImageUrl ?? deleteField(),
      bulkQty: bulk.hasBulk ? bulk.bulkQty! : deleteField(),
      bulkPrice: bulk.hasBulk ? bulk.bulkPrice! : deleteField(),
      bulkCostPrice:
        bulk.hasBulk && bulk.bulkCostPrice !== undefined
          ? bulk.bulkCostPrice
          : deleteField(),
    });
  } else {
    const createPayload: Record<string, unknown> = {
      ...baseFields,
      ...(cleanSize ? { size: cleanSize } : {}),
      ...(cleanImageUrl ? { imageUrl: cleanImageUrl } : {}),
      ...(bulk.hasBulk
        ? {
            bulkQty: bulk.bulkQty,
            bulkPrice: bulk.bulkPrice,
            ...(bulk.bulkCostPrice !== undefined ? { bulkCostPrice: bulk.bulkCostPrice } : {}),
          }
        : {}),
    };
    await addDoc(productsCol(uid), createPayload);
  }
}

export async function deleteProduct(uid: string, productId: string): Promise<void> {
  await deleteDoc(doc(firestore, 'stores', uid, 'products', productId));
}

export async function completeSaleTransaction(
  uid: string,
  cart: CartItem[],
  cashReceived: number,
  source: BusinessType
): Promise<Sale> {
  const saleRecord = buildSaleRecord(cart, cashReceived, source);
  const newSaleRef = doc(salesCol(uid));

  await runTransaction(firestore, async (tx) => {
    const prodSnapshots = await Promise.all(
      cart
        .filter((item) => item.product.id != null)
        .map(async (item) => {
          const ref = doc(firestore, 'stores', uid, 'products', item.product.id!);
          const snap = await tx.get(ref);
          return { ref, snap, qty: item.quantity };
        })
    );

    for (const { ref, snap, qty } of prodSnapshots) {
      if (snap.exists()) {
        const currentStock = Number(snap.data().stock ?? 0);
        const nextStock = Math.max(0, roundNum(currentStock - qty, 2));
        tx.update(ref, { stock: nextStock, updatedAt: Date.now() });
      }
    }

    tx.set(newSaleRef, saleRecord);
  });

  return { ...saleRecord, id: newSaleRef.id };
}

export async function restockProductTransaction(
  uid: string,
  product: Product,
  addQty: number
): Promise<void> {
  if (!product.id || isNaN(addQty) || addQty <= 0) return;
  const cleanAdd = roundNum(addQty, 2);
  const business: BusinessType =
    product.category === 'Rice' || product.unit === 'kg' ? 'rice' : 'sari-sari';

  const prodRef = doc(firestore, 'stores', uid, 'products', product.id);
  const logRef = doc(stockLogsCol(uid));

  await runTransaction(firestore, async (tx) => {
    const snap = await tx.get(prodRef);
    if (!snap.exists()) return;
    const data = snap.data() as Omit<Product, 'id'>;
    tx.update(prodRef, {
      stock: roundNum((data.stock ?? 0) + cleanAdd, 2),
      updatedAt: Date.now(),
    });
    tx.set(logRef, {
      productId: product.id!,
      productName: data.name,
      business,
      unit: data.unit,
      quantityAdded: cleanAdd,
      createdAt: Date.now(),
    });
  });
}

export async function applyReceiptRestockBatch(
  uid: string,
  items: ConfirmedReceiptItem[]
): Promise<{ restockedCount: number; addedCount: number }> {
  let restockedCount = 0;
  let addedCount = 0;

  for (const item of items) {
    const cleanQty = roundNum(item.quantity, 2);
    if (!Number.isFinite(cleanQty) || cleanQty <= 0) continue;

    const cleanCost = Math.max(0, roundNum(item.costPrice, 2));
    const now = Date.now();

    if (item.mode === 'restock' && item.productId) {
      const prodRef = doc(firestore, 'stores', uid, 'products', item.productId);
      const logRef = doc(stockLogsCol(uid));

      const didRestock = await runTransaction(firestore, async (tx) => {
        const snap = await tx.get(prodRef);
        if (!snap.exists()) return false;
        const data = snap.data() as Omit<Product, 'id'>;
        const business: BusinessType =
          data.category === 'Rice' || data.unit === 'kg' ? 'rice' : 'sari-sari';

        tx.update(prodRef, {
          stock: roundNum((data.stock ?? 0) + cleanQty, 2),
          costPrice: item.updateCostPrice ? cleanCost : Number(data.costPrice ?? 0),
          updatedAt: now,
        });

        tx.set(logRef, {
          productId: item.productId!,
          productName: data.name,
          business,
          unit: data.unit,
          quantityAdded: cleanQty,
          createdAt: now,
        });
        return true;
      });

      if (didRestock) restockedCount++;
    } else if (item.mode === 'new') {
      const cleanName = item.name.trim().slice(0, 120);
      if (!cleanName) continue;

      const isRice = item.category === 'Rice' || item.unit === 'kg';
      const cleanSize = cleanOptionalSize(item.size);
      const cleanImageUrl = cleanOptionalImageUrl(item.imageUrl);
      const payload: Omit<Product, 'id'> = {
        name: cleanName,
        ...(cleanSize ? { size: cleanSize } : {}),
        ...(cleanImageUrl ? { imageUrl: cleanImageUrl } : {}),
        category: isRice ? 'Rice' : item.category,
        unit: isRice ? 'kg' : item.unit,
        price: Math.max(0, roundNum(item.sellingPrice, 2)),
        costPrice: cleanCost,
        stock: cleanQty,
        lowStockThreshold: isRice ? KG_PER_SACK * 2 : 5,
        updatedAt: now,
      };

      const newProdRef = await addDoc(productsCol(uid), payload);
      await addDoc(stockLogsCol(uid), {
        productId: newProdRef.id,
        productName: cleanName,
        business: isRice ? 'rice' : 'sari-sari',
        unit: payload.unit,
        quantityAdded: cleanQty,
        createdAt: now,
      });
      addedCount++;
    }
  }

  return { restockedCount, addedCount };
}

export async function voidSaleTransaction(uid: string, saleId: string): Promise<void> {
  const saleRef = doc(firestore, 'stores', uid, 'sales', saleId);

  await runTransaction(firestore, async (tx) => {
    const saleSnap = await tx.get(saleRef);
    if (!saleSnap.exists()) return;
    const sale = saleSnap.data() as Omit<Sale, 'id'>;

    if (!sale.voided) {
      const prodSnapshots = await Promise.all(
        sale.items.map(async (item) => {
          const ref = doc(firestore, 'stores', uid, 'products', String(item.productId));
          const snap = await tx.get(ref);
          return { ref, snap, qty: item.quantity };
        })
      );

      for (const { ref, snap, qty } of prodSnapshots) {
        if (snap.exists()) {
          const currentStock = Number(snap.data().stock ?? 0);
          tx.update(ref, {
            stock: roundNum(currentStock + qty, 2),
            updatedAt: Date.now(),
          });
        }
      }
    }

    tx.delete(saleRef);
  });
}

export async function exportAllData(uid: string): Promise<string> {
  const [prodSnap, salesSnap, logsSnap] = await Promise.all([
    getDocs(productsCol(uid)),
    getDocs(salesCol(uid)),
    getDocs(stockLogsCol(uid)),
  ]);

  const products = prodSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const sales = salesSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const stockLogs = logsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

  return JSON.stringify(
    {
      app: 'TindahanInventory',
      version: 3,
      exportedAt: new Date().toISOString(),
      products,
      sales,
      stockLogs,
    },
    null,
    2
  );
}

export async function clearSalesOnly(uid: string): Promise<number> {
  const salesSnap = await getDocs(salesCol(uid));
  const refs = salesSnap.docs.map((d) => d.ref);
  for (let i = 0; i < refs.length; i += 450) {
    const batch = writeBatch(firestore);
    for (const ref of refs.slice(i, i + 450)) {
      batch.delete(ref);
    }
    await batch.commit();
  }
  return refs.length;
}

export async function clearAllData(uid: string): Promise<void> {
  const [prodSnap, salesSnap, logsSnap] = await Promise.all([
    getDocs(productsCol(uid)),
    getDocs(salesCol(uid)),
    getDocs(stockLogsCol(uid)),
  ]);

  const allRefs = [...prodSnap.docs, ...salesSnap.docs, ...logsSnap.docs].map((d) => d.ref);
  for (let i = 0; i < allRefs.length; i += 450) {
    const batch = writeBatch(firestore);
    for (const ref of allRefs.slice(i, i + 450)) {
      batch.delete(ref);
    }
    await batch.commit();
  }
}

export async function importAllData(
  uid: string,
  jsonText: string
): Promise<{ products: number; sales: number; stockLogs: number }> {
  const parsed = JSON.parse(jsonText);
  if (!parsed || !Array.isArray(parsed.products)) {
    throw new Error('Invalid backup file format.');
  }

  const products: Product[] = parsed.products;
  const sales: Sale[] = Array.isArray(parsed.sales) ? parsed.sales : [];
  const stockLogs: StockLog[] = Array.isArray(parsed.stockLogs) ? parsed.stockLogs : [];

  await clearAllData(uid);

  const ops: Array<{ ref: ReturnType<typeof doc>; data: Record<string, unknown> }> = [];
  for (const p of products) {
    const { id, bulkQty, bulkPrice, bulkCostPrice, size, imageUrl, ...rest } = p;
    const bulk = extractBulkFields(bulkQty, bulkPrice, bulkCostPrice);
    const cleanSize = cleanOptionalSize(size);
    const cleanImageUrl = cleanOptionalImageUrl(imageUrl);
    const data: Record<string, unknown> = {
      ...rest,
      ...(cleanSize ? { size: cleanSize } : {}),
      ...(cleanImageUrl ? { imageUrl: cleanImageUrl } : {}),
      ...(bulk.hasBulk
        ? {
            bulkQty: bulk.bulkQty,
            bulkPrice: bulk.bulkPrice,
            ...(bulk.bulkCostPrice !== undefined ? { bulkCostPrice: bulk.bulkCostPrice } : {}),
          }
        : {}),
    };
    const ref = id ? doc(firestore, 'stores', uid, 'products', String(id)) : doc(productsCol(uid));
    ops.push({ ref, data });
  }
  for (const s of sales) {
    const { id, ...rest } = s;
    const ref = id ? doc(firestore, 'stores', uid, 'sales', String(id)) : doc(salesCol(uid));
    ops.push({ ref, data: rest });
  }
  for (const l of stockLogs) {
    const { id, ...rest } = l;
    const ref = id ? doc(firestore, 'stores', uid, 'stockLogs', String(id)) : doc(stockLogsCol(uid));
    ops.push({ ref, data: rest });
  }

  for (let i = 0; i < ops.length; i += 450) {
    const batch = writeBatch(firestore);
    for (const op of ops.slice(i, i + 450)) {
      batch.set(op.ref, op.data);
    }
    await batch.commit();
  }

  return { products: products.length, sales: sales.length, stockLogs: stockLogs.length };
}
