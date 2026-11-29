import { roundNum } from '../types';

export interface ReconciledRawItem extends Record<string, unknown> {
  quantity: number;
  unitCostPrice: number;
  lineTotal: number;
}

export interface ReconcileResult {
  items: ReconciledRawItem[];
  computedTotalQty: number;
  computedTotalAmount: number;
}

/**
 * Normalizes quantities and unit costs for extracted receipt lines and computes
 * total quantity and total amount strictly from the listed items.
 */
export function reconcileScannedItems(rawItems: unknown[]): ReconcileResult {
  const items: ReconciledRawItem[] = [];
  let sumQty = 0;
  let sumAmount = 0;

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as Record<string, unknown>;

    const rawQty = Number(raw.quantity);
    const qty = Number.isFinite(rawQty) && rawQty > 0 ? roundNum(rawQty, 2) : 1;

    const rawUnit = Number(raw.unitCostPrice);
    let unitCost = Number.isFinite(rawUnit) && rawUnit >= 0 ? roundNum(rawUnit, 2) : 0;

    const rawLine = Number(raw.lineTotal);
    const lineTotal = Number.isFinite(rawLine) && rawLine >= 0 ? roundNum(rawLine, 2) : 0;

    // Guard against models putting the extended line total into unitCostPrice when qty > 1.
    if (
      qty > 1 &&
      lineTotal > 0 &&
      Math.abs(unitCost - lineTotal) <= 0.05 &&
      Math.abs(roundNum(qty * unitCost, 2) - lineTotal) > 0.05
    ) {
      unitCost = roundNum(lineTotal / qty, 2);
    } else if (unitCost === 0 && qty > 0 && lineTotal > 0) {
      unitCost = roundNum(lineTotal / qty, 2);
    }

    const effectiveLineTotal = lineTotal > 0 ? lineTotal : roundNum(qty * unitCost, 2);

    items.push({
      ...raw,
      quantity: qty,
      unitCostPrice: unitCost,
      lineTotal: effectiveLineTotal,
    });

    sumQty += qty;
    sumAmount += qty * unitCost;
  }

  return {
    items,
    computedTotalQty: roundNum(sumQty, 2),
    computedTotalAmount: roundNum(sumAmount, 2),
  };
}
