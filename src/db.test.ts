import { describe, it, expect } from 'vitest';
import { buildSaleRecord } from './db';
import { computeReviewTotals, normalizeScannedItems } from './utils/receiptScanner';
import { parsePriceListMarkdown, reconcileScannedItems } from './utils/receiptReconcile';
import {
  computeTopItems,
  computePeriodBreakdown,
  groupSalesByDate,
} from './utils/logAnalytics';
import {
  PROFIT_PERCENT_PRESETS,
  calculateProfitPercent,
  calculateSellPriceFromProfitPercent,
  computeLinePricing,
  findDuplicateProduct,
  formatBulkLabel,
  formatPeso,
  formatProductDisplayName,
  formatQty,
  getProductIdentityKey,
  getSaleSource,
  getSuggestedSizeChips,
  hasValidBulkPricing,
  isCostGreaterThanSell,
  normalizeTextKey,
  roundNum,
  splitRiceKg,
  type Product,
  type Sale,
} from './types';
import { SARI_SARI_CATALOG } from './data/sariSariCatalog';
import {
  findBestCatalogMatch,
  searchInventoryAndCatalog,
} from './utils/productCatalog';
import { isValidProductImageUrl } from './utils/productImage';

describe('Helper Functions (Unit Tests)', () => {
  it('formats Philippine peso amounts cleanly', () => {
    expect(formatPeso(0)).toBe('₱0');
    expect(formatPeso(56)).toBe('₱56');
    expect(formatPeso(1250.5)).toBe('₱1,250.50');
  });

  it('formats rice kilos with sack equivalents at 25 kg per sack and splits sacks + extra kg', () => {
    expect(splitRiceKg(71)).toEqual({ sacks: 2, extraKg: 21 });
    expect(formatQty(10, 'kg')).toBe('10 kg');
    expect(formatQty(25, 'kg')).toBe('1 sack (25 kg)');
    expect(formatQty(50, 'kg')).toBe('2 sacks (50 kg)');
    expect(formatQty(71, 'kg')).toBe('2 sacks + 21 kg');
    expect(formatQty(1, 'pc')).toBe('1 pc');
    expect(formatQty(5, 'pc')).toBe('5 pcs');
  });

  it('avoids floating-point rounding bugs', () => {
    expect(roundNum(0.1 + 0.2, 2)).toBe(0.3);
    expect(roundNum(62 * 0.25, 2)).toBe(15.5);
  });

  it('infers sale source for older sales without a source field', () => {
    expect(
      getSaleSource({
        items: [{ productId: '1', name: 'Dinorado', unit: 'kg', price: 62, quantity: 2, subtotal: 124 }],
        total: 124,
        cashReceived: 150,
        change: 26,
        createdAt: Date.now(),
      })
    ).toBe('rice');

    expect(
      getSaleSource({
        items: [{ productId: '2', name: 'Coke', unit: 'bottle', price: 20, quantity: 1, subtotal: 20 }],
        total: 20,
        cashReceived: 20,
        change: 0,
        createdAt: Date.now(),
      })
    ).toBe('sari-sari');
  });
});

describe('Sale & Profit Calculation (Unit Tests)', () => {
  it('computes rice decimal totals, cost, profit, and sukli accurately', () => {
    const rice: Product = {
      id: 'rice-1',
      name: 'Dinorado Rice',
      category: 'Rice',
      unit: 'kg',
      price: 62,
      costPrice: 54,
      stock: 50,
      lowStockThreshold: 15,
      updatedAt: Date.now(),
    };

    const sale = buildSaleRecord([{ product: rice, quantity: 2.5 }], 200, 'rice');

    expect(sale.source).toBe('rice');
    expect(sale.total).toBe(155);
    expect(sale.totalCost).toBe(135);
    expect(sale.profit).toBe(20);
    expect(sale.change).toBe(45);
    expect(sale.voided).toBe(false);
    expect(sale.items[0].profit).toBe(20);
  });

  it('computes mixed sari-sari cart totals and zero change for exact payment', () => {
    const coke: Product = {
      id: 'coke-1',
      name: 'Coke Mismo',
      category: 'Drinks',
      unit: 'bottle',
      price: 20,
      costPrice: 15,
      stock: 24,
      lowStockThreshold: 6,
      updatedAt: Date.now(),
    };
    const eggs: Product = {
      id: 'egg-1',
      name: 'Eggs',
      category: 'Sari-Sari',
      unit: 'pc',
      price: 9,
      costPrice: 7.5,
      stock: 30,
      lowStockThreshold: 10,
      updatedAt: Date.now(),
    };

    const sale = buildSaleRecord(
      [
        { product: coke, quantity: 2 },
        { product: eggs, quantity: 4 },
      ],
      76,
      'sari-sari'
    );

    expect(sale.total).toBe(76);
    expect(sale.totalCost).toBe(60);
    expect(sale.profit).toBe(16);
    expect(sale.change).toBe(0);
  });
});

describe('In-App Log Analytics (Unit Tests)', () => {
  const sampleSales: Sale[] = [
    {
      id: 's1',
      source: 'rice',
      items: [
        {
          productId: 'r1',
          name: 'Dinorado Rice',
          unit: 'kg',
          price: 62,
          costPrice: 54,
          quantity: 5,
          subtotal: 310,
          profit: 40,
        },
      ],
      total: 310,
      totalCost: 270,
      profit: 40,
      cashReceived: 350,
      change: 40,
      createdAt: new Date(2026, 10, 24, 9, 0).getTime(),
      voided: false,
    },
    {
      id: 's2',
      source: 'sari-sari',
      items: [
        {
          productId: 'c1',
          name: 'Coke Mismo',
          unit: 'bottle',
          price: 20,
          costPrice: 15,
          quantity: 3,
          subtotal: 60,
          profit: 15,
        },
      ],
      total: 60,
      totalCost: 45,
      profit: 15,
      cashReceived: 100,
      change: 40,
      createdAt: new Date(2026, 10, 23, 14, 0).getTime(),
      voided: false,
    },
    {
      id: 's3',
      source: 'sari-sari',
      items: [
        {
          productId: 'c1',
          name: 'Coke Mismo',
          unit: 'bottle',
          price: 20,
          costPrice: 15,
          quantity: 2,
          subtotal: 40,
          profit: 10,
        },
      ],
      total: 40,
      totalCost: 30,
      profit: 10,
      cashReceived: 50,
      change: 10,
      createdAt: new Date(2026, 10, 24, 15, 0).getTime(),
      voided: true, // Voided sale must be excluded from totals & top items
    },
  ];

  it('ranks top selling items by revenue and excludes voided sales', () => {
    const top = computeTopItems(sampleSales, new Map());
    expect(top).toHaveLength(2);
    expect(top[0].name).toBe('Dinorado Rice');
    expect(top[0].revenue).toBe(310);
    expect(top[0].profit).toBe(40);
    expect(top[1].name).toBe('Coke Mismo');
    expect(top[1].quantity).toBe(3); // Voided s3 excluded
  });

  it('groups sales by date with friendly labels and excludes voided revenue', () => {
    const now = new Date(2026, 10, 24, 18, 0);
    const groups = groupSalesByDate(sampleSales, now);
    expect(groups).toHaveLength(2);
    expect(groups[0].label).toBe('Today');
    expect(groups[0].totalRevenue).toBe(310); // s3 is voided
    expect(groups[1].label).toBe('Yesterday');
    expect(groups[1].totalRevenue).toBe(60);
  });

  it('builds daily breakdown buckets for weekly/monthly views', () => {
    const buckets = computePeriodBreakdown(sampleSales, 'weekly', (s) => s.profit ?? 0);
    expect(buckets).toHaveLength(2);
    expect(buckets[0].key).toBe('2026-11-24');
    expect(buckets[0].revenue).toBe(310);
    expect(buckets[1].key).toBe('2026-11-23');
    expect(buckets[1].revenue).toBe(60);
  });
});

describe('Receipt Scanner Normalizer (Unit Tests)', () => {
  const existing: Product[] = [
    {
      id: 'prod-coke',
      name: 'Coke Mismo 295ml',
      category: 'Drinks',
      unit: 'bottle',
      price: 20,
      costPrice: 15,
      stock: 10,
      lowStockThreshold: 6,
      updatedAt: 1000,
    },
    {
      id: 'prod-dinorado',
      name: 'Dinorado Rice',
      category: 'Rice',
      unit: 'kg',
      price: 62,
      costPrice: 54,
      stock: 50,
      lowStockThreshold: 25,
      updatedAt: 1000,
    },
  ];

  it('matches existing products, pre-fills selling price, and aligns Rice/kg', () => {
    const result = normalizeScannedItems(
      [
        {
          rawName: 'COKE MISMO 1 CASE',
          matchedProductId: 'prod-coke',
          suggestedName: 'Coke Mismo',
          category: 'Drinks',
          unit: 'bottle',
          quantity: 24,
          unitCostPrice: 14.5,
        },
        {
          rawName: 'DINORADO 2 SK',
          matchedProductId: 'prod-dinorado',
          suggestedName: 'Dinorado',
          category: 'Sari-Sari', // Even if AI guessed wrong, matched Rice overrides
          unit: 'pack',
          quantity: 50,
          unitCostPrice: 0,
        },
      ],
      existing
    );

    expect(result).toHaveLength(2);
    expect(result[0].mode).toBe('restock');
    expect(result[0].name).toBe('Coke Mismo 295ml');
    expect(result[0].quantity).toBe('24');
    expect(result[0].costPrice).toBe('14.5');
    expect(result[0].sellingPrice).toBe('20');
    expect(result[0].updateCostPrice).toBe(true);

    expect(result[1].mode).toBe('restock');
    expect(result[1].category).toBe('Rice');
    expect(result[1].unit).toBe('kg');
    expect(result[1].costPrice).toBe('54'); // Falls back to existing costPrice when receipt omits it
    expect(result[1].updateCostPrice).toBe(false);
  });

  it('sanitizes invalid categories/units, negative numbers, and unknown product IDs', () => {
    const result = normalizeScannedItems(
      [
        {
          rawName: 'MYSTERY CHIPS',
          matchedProductId: 'non-existent-id',
          suggestedName: 'Mystery Chips',
          category: 'InvalidCategory',
          unit: 'box',
          quantity: -5,
          unitCostPrice: -10,
        },
        {
          rawName: 'GANADOR',
          matchedProductId: null,
          suggestedName: 'Ganador Rice',
          category: 'Rice',
          unit: 'pc', // Should force to kg when category is Rice
          quantity: 25,
          unitCostPrice: 51.25,
        },
      ],
      existing
    );

    expect(result[0].mode).toBe('new');
    expect(result[0].matchedProductId).toBeNull();
    expect(result[0].category).toBe('Sari-Sari');
    expect(result[0].unit).toBe('pc');
    expect(result[0].quantity).toBe('1'); // Clamped invalid <= 0 qty to 1
    expect(result[0].costPrice).toBe(''); // Negative cost ignored
    expect(result[0].sellingPrice).toBe(''); // Prompt user to set selling price

    expect(result[1].mode).toBe('new');
    expect(result[1].category).toBe('Rice');
    expect(result[1].unit).toBe('kg');
    expect(result[1].costPrice).toBe('51.25');
  });
});

describe('Bulk / Wholesale Pricing (Unit Tests)', () => {
  const dinoradoWithSack: Product = {
    id: 'rice-bulk',
    name: 'Dinorado Rice',
    category: 'Rice',
    unit: 'kg',
    price: 62,
    costPrice: 54,
    stock: 100,
    lowStockThreshold: 25,
    bulkQty: 25,
    bulkPrice: 1450,
    updatedAt: Date.now(),
  };

  const eggsWithTray: Product = {
    id: 'egg-bulk',
    name: 'Eggs (Medium)',
    category: 'Sari-Sari',
    unit: 'pc',
    price: 9,
    costPrice: 7.5,
    stock: 60,
    lowStockThreshold: 10,
    bulkQty: 30,
    bulkPrice: 240,
    updatedAt: Date.now(),
  };

  it('formats bulk bundle labels naturally for sacks and pieces', () => {
    expect(formatBulkLabel(25, 'kg')).toBe('1 Sack (25 kg)');
    expect(formatBulkLabel(12.5, 'kg')).toBe('12.5 kg');
    expect(formatBulkLabel(30, 'pc')).toBe('30 pcs');
    expect(formatBulkLabel(12, 'pack')).toBe('12 pack');
  });

  it('charges regular per-unit price when quantity is below bulk threshold', () => {
    const res = computeLinePricing(dinoradoWithSack, 10);
    expect(res.isBulkApplied).toBe(false);
    expect(res.bundlesApplied).toBe(0);
    expect(res.subtotal).toBe(620);
    expect(res.savings).toBe(0);
    expect(res.effectiveUnitPrice).toBe(62);
  });

  it('applies exact sack price for 1 sack (25 kg) and multiple sacks (50 kg)', () => {
    const oneSack = computeLinePricing(dinoradoWithSack, 25);
    expect(oneSack.isBulkApplied).toBe(true);
    expect(oneSack.bundlesApplied).toBe(1);
    expect(oneSack.remainderQty).toBe(0);
    expect(oneSack.regularSubtotal).toBe(1550);
    expect(oneSack.subtotal).toBe(1450);
    expect(oneSack.savings).toBe(100);
    expect(oneSack.effectiveUnitPrice).toBe(58);

    const twoSacks = computeLinePricing(dinoradoWithSack, 50);
    expect(twoSacks.isBulkApplied).toBe(true);
    expect(twoSacks.bundlesApplied).toBe(2);
    expect(twoSacks.subtotal).toBe(2900);
    expect(twoSacks.savings).toBe(200);
  });

  it('charges bulk price for full bundles plus regular price for extra remainder units', () => {
    // 27 kg = 1 sack (1450) + 2 kg * 62 (124) = 1574 (vs 27 * 62 = 1674)
    const riceRes = computeLinePricing(dinoradoWithSack, 27);
    expect(riceRes.isBulkApplied).toBe(true);
    expect(riceRes.bundlesApplied).toBe(1);
    expect(riceRes.remainderQty).toBe(2);
    expect(riceRes.subtotal).toBe(1574);
    expect(riceRes.savings).toBe(100);

    // 35 eggs = 1 tray (240) + 5 * 9 (45) = 285 (vs 35 * 9 = 315)
    const eggRes = computeLinePricing(eggsWithTray, 35);
    expect(eggRes.isBulkApplied).toBe(true);
    expect(eggRes.bundlesApplied).toBe(1);
    expect(eggRes.remainderQty).toBe(5);
    expect(eggRes.subtotal).toBe(285);
    expect(eggRes.savings).toBe(30);
  });

  it('ignores missing or non-discounted bulk settings safely', () => {
    expect(hasValidBulkPricing({ price: 62 })).toBe(false);
    expect(hasValidBulkPricing({ price: 62, bulkQty: 25, bulkPrice: 1550 })).toBe(false);
    expect(hasValidBulkPricing({ price: 62, bulkQty: 25, bulkPrice: 1600 })).toBe(false);

    const res = computeLinePricing({ price: 62, bulkQty: 25, bulkPrice: 1600 }, 25);
    expect(res.isBulkApplied).toBe(false);
    expect(res.subtotal).toBe(1550);
    expect(res.savings).toBe(0);
  });

  it('computes accurate bulk revenue, effective price, and profit in buildSaleRecord', () => {
    const sale = buildSaleRecord([{ product: dinoradoWithSack, quantity: 25 }], 1500, 'rice');
    // Revenue = 1450, Cost = 25 * 54 = 1350, Profit = 100, Change = 50
    expect(sale.total).toBe(1450);
    expect(sale.totalCost).toBe(1350);
    expect(sale.profit).toBe(100);
    expect(sale.change).toBe(50);
    expect(sale.items[0].price).toBe(58);
    expect(sale.items[0].subtotal).toBe(1450);
    expect(sale.items[0].profit).toBe(100);
  });
});

describe('Receipt Totals & Reconciliation (Unit Tests)', () => {
  it('computes totalQty and totalAmount strictly from selected review items', () => {
    const totals = computeReviewTotals([
      {
        localId: '1',
        selected: true,
        mode: 'restock',
        matchedProductId: 'p1',
        rawName: 'CAMEL',
        name: 'Camel',
        category: 'Sari-Sari',
        unit: 'pack',
        quantity: '5',
        costPrice: '146',
        sellingPrice: '160',
        updateCostPrice: true,
      },
      {
        localId: '2',
        selected: true,
        mode: 'new',
        matchedProductId: null,
        rawName: 'DINORADO',
        name: 'Dinorado Rice',
        category: 'Rice',
        unit: 'kg',
        quantity: '2.5',
        costPrice: '54.25',
        sellingPrice: '62',
        updateCostPrice: true,
      },
      {
        localId: '3',
        selected: false, // Unchecked — must NOT be counted
        mode: 'new',
        matchedProductId: null,
        rawName: 'SKIP',
        name: 'Skipped Item',
        category: 'Sari-Sari',
        unit: 'pc',
        quantity: '10',
        costPrice: '99',
        sellingPrice: '120',
        updateCostPrice: true,
      },
    ]);

    expect(totals.selectedCount).toBe(2);
    expect(totals.totalQty).toBe(7.5);
    expect(totals.totalAmount).toBe(865.63); // 5*146 (730) + 2.5*54.25 (135.625 -> rounded 865.63)
  });

  it('reconciles scanned items, auto-corrects unitCostPrice from lineTotal, and computes totals from listed items', () => {
    const res = reconcileScannedItems([
      {
        rawName: '4801958460009 AJCRISPYORIG33G',
        quantity: 8,
        unitCostPrice: 90, // Model mistakenly put lineTotal here
        lineTotal: 90,
      },
      {
        rawName: 'B-TREE ADLT 33g',
        quantity: 4,
        unitCostPrice: 0, // Missing unitCostPrice, derived from lineTotal
        lineTotal: 199,
      },
      {
        rawName: 'RIM M/RED',
        quantity: 1,
        unitCostPrice: 1760,
        lineTotal: 1760,
      },
    ]);

    expect(res.items[0].unitCostPrice).toBe(11.25);
    expect(res.items[1].unitCostPrice).toBe(49.75);
    expect(res.computedTotalQty).toBe(13); // 8 + 4 + 1
    expect(res.computedTotalAmount).toBe(2049); // 90 + 199 + 1760
  });
});

describe('Profit Markup % & Cost Guard (Unit Tests)', () => {
  it('computes selling price from cost price and profit percentage and always rounds up', () => {
    expect(calculateSellPriceFromProfitPercent(100, 20)).toBe(120);
    expect(calculateSellPriceFromProfitPercent(54, 15)).toBe(63);
    expect(calculateSellPriceFromProfitPercent(10, 10)).toBe(11);
    expect(calculateSellPriceFromProfitPercent(10, 15)).toBe(12);
    expect(calculateSellPriceFromProfitPercent(10, 22)).toBe(13);
    expect(calculateSellPriceFromProfitPercent(12.5, 20)).toBe(15);
    expect(calculateSellPriceFromProfitPercent(10, 12.5)).toBe(12);
    expect(calculateSellPriceFromProfitPercent(20, 12.5)).toBe(23);
    expect(calculateSellPriceFromProfitPercent(0.55, 20)).toBe(1);
    expect(calculateSellPriceFromProfitPercent(50, 0)).toBe(50);
    expect(calculateSellPriceFromProfitPercent(-10, 20)).toBe(0);
    expect(calculateSellPriceFromProfitPercent(50, -5)).toBe(50);
  });

  it('computes actual profit percentage from cost price and selling price', () => {
    expect(calculateProfitPercent(50, 60)).toBe(20);
    expect(calculateProfitPercent(54, 62)).toBe(14.8);
    expect(calculateProfitPercent(0, 10)).toBeNull();
  });

  it('flags when cost price is greater than selling price', () => {
    expect(isCostGreaterThanSell(60, 50)).toBe(true);
    expect(isCostGreaterThanSell(50, 50)).toBe(false);
    expect(isCostGreaterThanSell(45, 50)).toBe(false);
    expect(isCostGreaterThanSell(0, 0)).toBe(false);
  });
});

describe('Bundle Unpacking & Reference Price List (Unit Tests)', () => {
  it('parses markdown price tables with escaped names, costs, and margins cleanly', () => {
    const sampleMd = [
      '| Product | Pack | Cost | SRP | Margin | Tags |',
      '| :--- | --- | --- | --- | --- | --- |',
      '| Nescafé 3-in-1 Original (twin pack) | 20 | ₱12.50 | ₱16.00 | 22% | FAST |',
      '| Kopiko Brown Coffee (twin pack) | 20 | ₱13.00 | ₱17.00 | 24% | FAST |',
      '| Great Taste White (twin pack) | 20 | ₱12.00 | ₱16.00 | 25% | FAST |',
      '| Lucky Me\\! Pancit Canton Original (60g) | 24 | ₱14.50 | ₱18.00 | 19% | FAST |',
    ].join('\n');

    const parsed = parsePriceListMarkdown(sampleMd);
    expect(parsed).toHaveLength(4);
    expect(parsed[0]).toEqual({
      name: 'Nescafé 3-in-1 Original (twin pack)',
      pack: 20,
      cost: 12.5,
      srp: 16,
      margin: 22,
    });
    expect(parsed[1].margin).toBe(24);
    expect(parsed[2].margin).toBe(25);
    expect(parsed[3].name).toBe('Lucky Me! Pancit Canton Original (60g)');
  });

  it('reconciles bundled receipt lines into unpacked units, per-unit cost, receiptQty, and suggestedProfitPercent', () => {
    const res = reconcileScannedItems([
      {
        rawName: 'NESCAFE 3-IN-1',
        receiptQty: 1,
        packSize: 6,
        quantity: 1, // Even if raw quantity wasn't multiplied yet, packSize*receiptQty enforces 6
        unitCostPrice: 60, // Bundle price accidentally left here
        lineTotal: 60,
        suggestedProfitPercent: 22,
      },
      {
        rawName: 'K BRWN TWN',
        receiptQty: 2,
        packSize: 5,
        quantity: 10,
        unitCostPrice: 12.95,
        lineTotal: 129.5,
        suggestedProfitPercent: 24,
      },
    ]);

    expect(res.items[0].receiptQty).toBe(1);
    expect(res.items[0].packSize).toBe(6);
    expect(res.items[0].quantity).toBe(6);
    expect(res.items[0].unitCostPrice).toBe(10);
    expect(res.items[0].suggestedProfitPercent).toBe(22);

    expect(res.items[1].quantity).toBe(10);
    expect(res.items[1].unitCostPrice).toBe(12.95);
    expect(res.computedTotalQty).toBe(16);
    expect(res.computedReceiptQty).toBe(3);
    expect(res.computedTotalAmount).toBe(189.5);
  });

  it('automatically pre-fills sellingPrice for new items from suggestedProfitPercent and computes bundle totals', () => {
    const normalized = normalizeScannedItems(
      [
        {
          rawName: 'NESCAFE 3-IN-1',
          matchedProductId: null,
          suggestedName: 'Nescafe 3-in-1 Original Twin Pack',
          category: 'Drinks',
          unit: 'sachet',
          receiptQty: 1,
          packSize: 6,
          quantity: 6,
          unitCostPrice: 10,
          lineTotal: 60,
          suggestedProfitPercent: 22,
        },
      ],
      []
    );

    expect(normalized[0].mode).toBe('new');
    expect(normalized[0].quantity).toBe('6');
    expect(normalized[0].costPrice).toBe('10');
    expect(normalized[0].sellingPrice).toBe('13');
    expect(normalized[0].suggestedProfitPercent).toBe(22);

    const totals = computeReviewTotals(normalized);
    expect(totals.selectedCount).toBe(1);
    expect(totals.totalQty).toBe(6);
    expect(totals.totalReceiptQty).toBe(1);
    expect(totals.totalAmount).toBe(60);
  });
});

describe('Duplicate Prevention, Sizes, Catalog & Product Images (Unit Tests)', () => {
  const baseProducts: Product[] = [
    {
      id: 'p-1',
      name: 'Kopiko Blanca',
      size: 'Twin Pack',
      category: 'Drinks',
      unit: 'sachet',
      price: 17,
      costPrice: 13,
      stock: 20,
      lowStockThreshold: 5,
      updatedAt: 1000,
    },
    {
      id: 'p-2',
      name: 'Kape Blanca',
      category: 'Drinks',
      unit: 'sachet',
      price: 10,
      costPrice: 8,
      stock: 10,
      lowStockThreshold: 5,
      updatedAt: 1000,
    },
    {
      id: 'p-3',
      name: 'Nescafé 3-in-1 Original (twin pack)',
      category: 'Drinks',
      unit: 'sachet',
      price: 16,
      costPrice: 12.5,
      stock: 15,
      lowStockThreshold: 5,
      updatedAt: 1000,
    },
  ];

  it('normalizes text keys and formats product display names with optional size', () => {
    expect(normalizeTextKey('  Nescafé  3-in-1! ')).toBe('nescafe 3 in 1');
    expect(formatProductDisplayName({ name: 'Kopiko Blanca', size: 'Twin Pack' })).toBe(
      'Kopiko Blanca (Twin Pack)'
    );
    expect(formatProductDisplayName({ name: 'Kape Blanca' })).toBe('Kape Blanca');
    expect(
      formatProductDisplayName({
        name: 'Nescafé 3-in-1 Original (twin pack)',
        size: 'Twin Pack',
      })
    ).toBe('Nescafé 3-in-1 Original (twin pack)');
  });

  it('blocks exact duplicates (case/accent/whitespace) while allowing distinct sizes', () => {
    expect(findDuplicateProduct(baseProducts, 'kape  blanca')?.id).toBe('p-2');
    expect(findDuplicateProduct(baseProducts, 'Kopiko Blanca', 'twin pack')?.id).toBe('p-1');
    // Legacy item with size embedded in name matches new structured Name + Size
    expect(findDuplicateProduct(baseProducts, 'Nescafe 3-in-1 Original', 'Twin Pack')?.id).toBe(
      'p-3'
    );
    // Different size of Kopiko Blanca is allowed as a separate SKU
    expect(findDuplicateProduct(baseProducts, 'Kopiko Blanca', 'Single')).toBeNull();
    // Editing an item ignores itself
    expect(findDuplicateProduct(baseProducts, 'Kopiko Blanca', 'Twin Pack', 'p-1')).toBeNull();
    expect(getProductIdentityKey('Kopiko Blanca', 'Single')).not.toBe(
      getProductIdentityKey('Kopiko Blanca', 'Twin Pack')
    );
  });

  it('includes 250+ valid Philippine sari-sari catalog items with Cost <= SRP', () => {
    expect(SARI_SARI_CATALOG.length).toBeGreaterThanOrEqual(250);
    for (const item of SARI_SARI_CATALOG) {
      expect(item.name.trim().length).toBeGreaterThan(0);
      expect(item.srp).toBeGreaterThan(0);
      expect(item.costPrice).toBeLessThanOrEqual(item.srp);
    }
    const kopikoBlanca = SARI_SARI_CATALOG.find((c) => c.id === 'kopiko-blanca-twin-pack');
    expect(kopikoBlanca).toBeDefined();
    expect(kopikoBlanca?.srp).toBe(17);
  });

  it('searches both existing inventory and catalog via Filipino aliases', () => {
    const res = searchInventoryAndCatalog('kape blanca', baseProducts);
    expect(res.existingMatches.some((p) => p.id === 'p-2')).toBe(true);
    expect(res.catalogMatches.some((m) => m.item.id === 'kopiko-blanca-twin-pack')).toBe(true);
    const kopikoMatch = res.catalogMatches.find((m) => m.item.id === 'kopiko-blanca-twin-pack');
    expect(kopikoMatch?.alreadyInStock?.id).toBe('p-1');

    const toyoRes = searchInventoryAndCatalog('toyo', baseProducts);
    expect(toyoRes.catalogMatches.some((m) => m.item.name.toLowerCase().includes('soy sauce'))).toBe(
      true
    );
  });

  it('includes size in SaleItem.name when building sale records and keeps legacy names clean', () => {
    const sale = buildSaleRecord(
      [
        { product: baseProducts[0], quantity: 2 },
        { product: baseProducts[1], quantity: 1 },
      ],
      50,
      'sari-sari'
    );
    expect(sale.items[0].name).toBe('Kopiko Blanca (Twin Pack)');
    expect(sale.items[1].name).toBe('Kape Blanca');
  });

  it('auto-links duplicate scanned receipt items to restock and enriches new items from catalog', () => {
    const normalized = normalizeScannedItems(
      [
        {
          rawName: 'KAPE BLANCA',
          matchedProductId: null,
          suggestedName: 'kape blanca',
          category: 'Drinks',
          unit: 'sachet',
          quantity: 10,
          unitCostPrice: 8,
        },
        {
          rawName: 'KOPIKO BROWN TWIN',
          matchedProductId: null,
          suggestedName: 'Kopiko Brown Coffee Twin Pack',
          category: 'Drinks',
          unit: 'sachet',
          quantity: 10,
          unitCostPrice: 13,
        },
      ],
      baseProducts
    );

    // Exact match with existing 'Kape Blanca' switches straight to restock!
    expect(normalized[0].mode).toBe('restock');
    expect(normalized[0].matchedProductId).toBe('p-2');

    // New item matches catalog entry
    expect(normalized[1].mode).toBe('new');
    const catalogHit = findBestCatalogMatch('Kopiko Brown Coffee Twin Pack');
    expect(catalogHit?.id).toBe('kopiko-brown-coffee-twin-pack');
  });

  it('uses bulkCostPrice for bulk bundles when configured and falls back to regular cost otherwise', () => {
    const riceWithBulkCost: Product = {
      id: 'rice-bulk',
      name: 'Dinorado Rice',
      category: 'Rice',
      unit: 'kg',
      price: 64,
      costPrice: 54,
      stock: 100,
      lowStockThreshold: 25,
      bulkQty: 25,
      bulkPrice: 1450,
      bulkCostPrice: 1300,
      updatedAt: 1000,
    };

    // 27 kg = 1 sack (25 kg @ ₱1,450 sell / ₱1,300 cost) + 2 kg remainder (@ ₱64 sell / ₱54 cost)
    const sale = buildSaleRecord([{ product: riceWithBulkCost, quantity: 27 }], 2000, 'rice');
    expect(sale.total).toBe(1578);
    expect(sale.totalCost).toBe(1408);
    expect(sale.profit).toBe(170);
    expect(sale.items[0].profit).toBe(170);

    // Without bulkCostPrice, regular costPrice * qty is used
    const { bulkCostPrice: _, ...riceWithoutBulkCost } = riceWithBulkCost;
    const fallbackSale = buildSaleRecord(
      [{ product: riceWithoutBulkCost, quantity: 27 }],
      2000,
      'rice'
    );
    expect(fallbackSale.total).toBe(1578);
    expect(fallbackSale.totalCost).toBe(1458);
    expect(fallbackSale.profit).toBe(120);
  });

  it('validates allowed product image URLs (HTTPS and compressed data URIs)', () => {
    expect(isValidProductImageUrl('https://images.openfoodfacts.org/sample.jpg')).toBe(true);
    expect(isValidProductImageUrl('data:image/jpeg;base64,/9j/4AAQ')).toBe(true);
    expect(isValidProductImageUrl('http://insecure.example.com/a.jpg')).toBe(false);
    expect(isValidProductImageUrl('javascript:alert(1)')).toBe(false);
  });

  it('provides 10/20/30 profit presets and product-aware size chip suggestions', () => {
    expect(PROFIT_PERCENT_PRESETS).toEqual([10, 20, 30]);

    const oishiChips = getSuggestedSizeChips('Oishi Prawn Crackers', 'Snacks', 'pack');
    expect(oishiChips).not.toContain('Twin Pack');
    expect(oishiChips).toEqual(expect.arrayContaining(['Small', 'Medium', 'Large']));

    const kopikoChips = getSuggestedSizeChips('Kopiko Blanca', 'Drinks', 'sachet');
    expect(kopikoChips).toEqual(expect.arrayContaining(['Single', 'Twin Pack']));

    const cokeChips = getSuggestedSizeChips('Coca-Cola', 'Drinks', 'bottle');
    expect(cokeChips).toEqual(expect.arrayContaining(['Mismo (295ml)', '1.5L']));

    const eggChips = getSuggestedSizeChips('Eggs', 'Sari-Sari', 'pc');
    expect(eggChips).toContain('Tray (30s)');
    expect(eggChips).not.toContain('Twin Pack');
  });
});
