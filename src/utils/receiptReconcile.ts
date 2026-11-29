import { roundNum } from '../types';

export interface PriceListReferenceItem {
  name: string;
  pack: number;
  cost: number;
  srp: number;
  margin: number;
}

/**
 * Parses markdown product tables from the sari-sari store reference price list.
 */
export function parsePriceListMarkdown(mdText: string): PriceListReferenceItem[] {
  const rows: PriceListReferenceItem[] = [];
  for (const line of mdText.split(/\r?\n/)) {
    if (!line.trim().startsWith('|')) continue;
    const cols = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cols.length < 5) continue;
    if (
      cols[0].toLowerCase() === 'product' ||
      cols[0].startsWith(':---') ||
      cols[0].startsWith('---')
    ) {
      continue;
    }
    const name = cols[0].replace(/\\([!()\\-])/g, '$1').trim();
    const pack = parseInt(cols[1], 10);
    const cost = parseFloat(cols[2].replace(/[₱,\s]/g, ''));
    const srp = parseFloat(cols[3].replace(/[₱,\s]/g, ''));
    const margin = parseFloat(cols[4].replace(/[%\s]/g, ''));
    if (!name || !Number.isFinite(cost) || !Number.isFinite(margin)) continue;
    rows.push({
      name,
      pack: Number.isFinite(pack) && pack > 0 ? pack : 1,
      cost,
      srp: Number.isFinite(srp) ? srp : cost,
      margin,
    });
  }
  return rows;
}

export interface ReconciledRawItem extends Record<string, unknown> {
  receiptQty: number;
  packSize: number;
  quantity: number;
  unitCostPrice: number;
  lineTotal: number;
  suggestedProfitPercent: number | null;
}

export interface ReconcileResult {
  items: ReconciledRawItem[];
  computedTotalQty: number;
  computedReceiptQty: number;
  computedTotalAmount: number;
}

/**
 * Normalizes receipt quantities, unpacked bundle counts, unit costs, and suggested profit %
 * for extracted receipt lines and computes totals strictly from the listed items.
 */
export function reconcileScannedItems(rawItems: unknown[]): ReconcileResult {
  const items: ReconciledRawItem[] = [];
  let sumQty = 0;
  let sumReceiptQty = 0;
  let sumAmount = 0;

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as Record<string, unknown>;

    const rawQty = Number(raw.quantity);
    let qty = Number.isFinite(rawQty) && rawQty > 0 ? roundNum(rawQty, 2) : 1;

    const rawReceiptQty = Number(raw.receiptQty);
    const receiptQty =
      Number.isFinite(rawReceiptQty) && rawReceiptQty > 0 ? roundNum(rawReceiptQty, 2) : qty;

    const rawPackSize = Number(raw.packSize);
    const packSize =
      Number.isFinite(rawPackSize) && rawPackSize > 1 ? roundNum(rawPackSize, 2) : 1;

    if (packSize > 1 && receiptQty > 0) {
      qty = roundNum(receiptQty * packSize, 2);
    }

    const rawUnit = Number(raw.unitCostPrice);
    let unitCost = Number.isFinite(rawUnit) && rawUnit >= 0 ? roundNum(rawUnit, 2) : 0;

    const rawLine = Number(raw.lineTotal);
    const lineTotal = Number.isFinite(rawLine) && rawLine >= 0 ? roundNum(rawLine, 2) : 0;

    if (lineTotal > 0 && qty > 0) {
      const unitEqualsLineTotal = qty > 1 && Math.abs(unitCost - lineTotal) <= 0.05;
      const bundleMathOff =
        packSize > 1 && Math.abs(roundNum(qty * unitCost, 2) - lineTotal) > 0.15;
      if (unitCost === 0 || unitEqualsLineTotal || bundleMathOff) {
        unitCost = roundNum(lineTotal / qty, 2);
      }
    }

    const effectiveLineTotal = lineTotal > 0 ? lineTotal : roundNum(qty * unitCost, 2);

    const rawMargin =
      raw.suggestedProfitPercent === null || raw.suggestedProfitPercent === undefined
        ? NaN
        : Number(raw.suggestedProfitPercent);
    const suggestedProfitPercent =
      Number.isFinite(rawMargin) && rawMargin >= 0 && rawMargin <= 200
        ? roundNum(rawMargin, 2)
        : null;

    items.push({
      ...raw,
      receiptQty,
      packSize,
      quantity: qty,
      unitCostPrice: unitCost,
      lineTotal: effectiveLineTotal,
      suggestedProfitPercent,
    });

    sumQty += qty;
    sumReceiptQty += receiptQty;
    sumAmount += qty * unitCost;
  }

  return {
    items,
    computedTotalQty: roundNum(sumQty, 2),
    computedReceiptQty: roundNum(sumReceiptQty, 2),
    computedTotalAmount: roundNum(sumAmount, 2),
  };
}
