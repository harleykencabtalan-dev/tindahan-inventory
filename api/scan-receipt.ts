import { GoogleGenAI } from '@google/genai';

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Normalizes quantities and unit costs for extracted receipt lines and computes
 * total quantity and total amount strictly from the listed items.
 */
export function reconcileScannedItems(rawItems: unknown[]): {
  items: Array<Record<string, unknown> & { quantity: number; unitCostPrice: number; lineTotal: number }>;
  computedTotalQty: number;
  computedTotalAmount: number;
} {
  const items: Array<Record<string, unknown> & { quantity: number; unitCostPrice: number; lineTotal: number }> = [];
  let sumQty = 0;
  let sumAmount = 0;

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as Record<string, unknown>;

    const rawQty = Number(raw.quantity);
    const qty = Number.isFinite(rawQty) && rawQty > 0 ? round2(rawQty) : 1;

    const rawUnit = Number(raw.unitCostPrice);
    let unitCost = Number.isFinite(rawUnit) && rawUnit >= 0 ? round2(rawUnit) : 0;

    const rawLine = Number(raw.lineTotal);
    const lineTotal = Number.isFinite(rawLine) && rawLine >= 0 ? round2(rawLine) : 0;

    if (
      qty > 1 &&
      lineTotal > 0 &&
      Math.abs(unitCost - lineTotal) <= 0.05 &&
      Math.abs(round2(qty * unitCost) - lineTotal) > 0.05
    ) {
      unitCost = round2(lineTotal / qty);
    } else if (unitCost === 0 && qty > 0 && lineTotal > 0) {
      unitCost = round2(lineTotal / qty);
    }

    const effectiveLineTotal = lineTotal > 0 ? lineTotal : round2(qty * unitCost);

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
    computedTotalQty: round2(sumQty),
    computedTotalAmount: round2(sumAmount),
  };
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const SCAN_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
] as const;

const MAX_BASE64_LENGTH = 5_800_000;

export interface CompactExistingProduct {
  id: string;
  name: string;
  category: string;
  unit: string;
}

export interface ScanReceiptBody {
  base64Data?: unknown;
  mimeType?: unknown;
  existingProducts?: unknown;
}

export interface HandlerResult {
  status: number;
  body: Record<string, unknown>;
}

const RECEIPT_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    receiptPrintedTotal: {
      type: ['number', 'null'],
      description:
        'Total amount due printed at the bottom of the receipt (if visible), or null if not visible.',
    },
    receiptPrintedTotalQty: {
      type: ['number', 'null'],
      description:
        'Total item count / quantity printed at the bottom of the receipt (if visible), or null if not visible.',
    },
    items: {
      type: 'array',
      description: 'Line items extracted from the receipt or handwritten stock log.',
      items: {
        type: 'object',
        properties: {
          rawName: {
            type: 'string',
            description: 'The exact product text read from the receipt or log.',
          },
          matchedProductId: {
            type: ['string', 'null'],
            description:
              'ID of the matching item from existingProducts, or null if this is a brand-new item.',
          },
          suggestedName: {
            type: 'string',
            description: 'Clean, human-readable product name in title case.',
          },
          category: {
            type: 'string',
            enum: [
              'Rice',
              'Drinks',
              'Snacks',
              'Canned & Noodles',
              'Condiments',
              'Toiletries',
              'Sari-Sari',
            ],
          },
          unit: {
            type: 'string',
            enum: ['kg', 'pc', 'pack', 'sachet', 'bottle', 'can'],
          },
          quantity: {
            type: 'number',
            description:
              'Quantity to add to stock as printed on the line. For Rice in sacks, convert to kg (1 sack = 25 kg).',
          },
          unitCostPrice: {
            type: 'number',
            description:
              'Supplier cost price per single unit (or per kg for Rice) in PHP — NEVER put lineTotal here when qty > 1. Use 0 if not visible.',
          },
          lineTotal: {
            type: 'number',
            description: 'Total line amount in PHP (quantity * unitCostPrice). Use 0 if not visible.',
          },
        },
        required: [
          'rawName',
          'matchedProductId',
          'suggestedName',
          'category',
          'unit',
          'quantity',
          'unitCostPrice',
          'lineTotal',
        ],
      },
    },
  },
  required: ['receiptPrintedTotal', 'receiptPrintedTotalQty', 'items'],
};

async function verifyFirebaseIdToken(authHeader: string | null): Promise<boolean> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) return false;

  const firebaseWebApiKey =
    process.env.VITE_FIREBASE_API_KEY || 'AIzaSyB2JhQ4-saiE62Vf1x7RvZV7lLtN0B9lnQ';

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { users?: Array<{ localId?: string }> };
    return Array.isArray(data.users) && data.users.length > 0 && Boolean(data.users[0]?.localId);
  } catch {
    return false;
  }
}

export async function handleScanReceipt(
  rawBody: ScanReceiptBody,
  authHeader: string | null,
  apiKeyOverride?: string
): Promise<HandlerResult> {
  const isAuthed = await verifyFirebaseIdToken(authHeader);
  if (!isAuthed) {
    return { status: 401, body: { error: 'Please sign in first to scan receipts.' } };
  }

  const apiKey = (apiKeyOverride ?? process.env.GEMINI_API_KEY ?? '').trim();
  if (!apiKey) {
    return {
      status: 500,
      body: {
        error:
          'GEMINI_API_KEY is not configured yet. Add it to .env (local) or Vercel Environment Variables.',
      },
    };
  }

  const base64Data = typeof rawBody.base64Data === 'string' ? rawBody.base64Data.trim() : '';
  const mimeType = typeof rawBody.mimeType === 'string' ? rawBody.mimeType.trim() : '';

  if (!base64Data || base64Data.length > MAX_BASE64_LENGTH) {
    return {
      status: 400,
      body: { error: 'Receipt file is empty or too large (max ~4 MB).' },
    };
  }

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return {
      status: 400,
      body: { error: 'Unsupported file type. Please upload a JPG, PNG, WEBP, or PDF.' },
    };
  }

  const existingProducts: CompactExistingProduct[] = Array.isArray(rawBody.existingProducts)
    ? rawBody.existingProducts
        .filter(
          (p): p is CompactExistingProduct =>
            Boolean(p) &&
            typeof (p as CompactExistingProduct).id === 'string' &&
            typeof (p as CompactExistingProduct).name === 'string'
        )
        .slice(0, 400)
        .map((p) => ({
          id: p.id,
          name: p.name,
          category: String(p.category || 'Sari-Sari'),
          unit: String(p.unit || 'pc'),
        }))
    : [];

  const catalogText =
    existingProducts.length > 0
      ? existingProducts
          .map((p) => `- id="${p.id}" | name="${p.name}" | category="${p.category}" | unit="${p.unit}"`)
          .join('\n')
      : '(none yet)';

  const prompt = [
    'You are a meticulous inventory OCR assistant for a Philippine Sari-Sari Store and Rice (Bigasan) business.',
    'The image may be rotated sideways (90 degrees), long (20-50 lines), or printed in faint thermal ink, OR it may be a handwritten paper stock log.',
    'Read EVERY SINGLE purchased/restocked line item from the very top item down to the very last item before Subtotal/Total. Do NOT skip any line items.',
    '',
    'Rules:',
    '1. Match each line item to an existing store product below when confident (even with receipt abbreviations like "LM P-C KALAM", "ARG CBEEF 150G", "COKE MISMO", "DINORADO"). Put its exact id in matchedProductId; otherwise set matchedProductId to null.',
    '2. Two-line supermarket items (e.g. Puregold): Line 1 has barcode + abbreviated name (e.g. "4801958460009 AJCRISPYORIG33G"), and Line 2 has "qty x unitPrice" on the left and "lineTotal V" on the right (e.g. "8 x 11.25   90.00 V"). Extract quantity = 8, unitCostPrice = 11.25, and lineTotal = 90.00.',
    '3. Wholesale store items (e.g. Mayeth Store): Each item shows Name, Qty, Unit Price, and Line Total (sometimes Name is on one line and Qty / Price / Total on the next). If a line says ".. Clr Part..." or marks a void/clear/cancel, exclude any voided/cleared line that is excluded from the receipt total.',
    '4. Keep the printed line quantity AS PRINTED on the receipt (do NOT multiply by pack sizes printed inside the item name like "6s" or "x10"), EXCEPT for Rice / Bigas written in sacks (e.g. "2 sacks Dinorado" or "2 sk"), where you must convert to kg using 1 sack = 25 kg and divide lineTotal by total kg. Use unit "kg" ONLY for Rice; for non-rice items use "pc", "pack", "sachet", "bottle", or "can".',
    '5. Expand common Philippine abbreviations cleanly into suggestedName (e.g. "LM P-C KALAM" -> "Lucky Me Pancit Canton Kalamansi", "DP SOYSCE" -> "Datu Puti Soy Sauce", "BBRND" -> "Bear Brand", "ARG M-LOAF" -> "Argentina Meat Loaf", "SGUARD" -> "Safeguard", "PNTNE" -> "Pantene", "ENRG" -> "Energen").',
    '6. Verify quantity * unitCostPrice = lineTotal on every single item. Never put lineTotal into unitCostPrice when quantity > 1. If no price is visible (handwritten quantity log), set unitCostPrice = 0 and lineTotal = 0.',
    '7. Also read receiptPrintedTotal (final Total / Total Amt Due printed on the receipt, or null) and receiptPrintedTotalQty (Total Qty / Item Purchased printed on the receipt, or null) purely for cross-checking. Ignore store headers, address, TIN, date, subtotal, VAT breakdown, cash tendered, and change.',
    '8. If the image is NOT a receipt/stock log, is unreadable, or contains no items, return { "receiptPrintedTotal": null, "receiptPrintedTotalQty": null, "items": [] }.',
    '',
    'Existing store products:',
    catalogText,
  ].join('\n');

  const ai = new GoogleGenAI({ apiKey });
  const mediaBlock =
    mimeType === 'application/pdf'
      ? { type: 'document' as const, data: base64Data, mime_type: 'application/pdf' }
      : {
          type: 'image' as const,
          data: base64Data,
          mime_type: mimeType as 'image/jpeg' | 'image/png' | 'image/webp',
        };

  let lastError: unknown = null;

  for (const model of SCAN_MODELS) {
    try {
      const interaction = await ai.interactions.create({
        model,
        store: false,
        generation_config: { thinking_level: 'low' },
        input: [
          {
            type: 'user_input',
            content: [{ type: 'text', text: prompt }, mediaBlock],
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RECEIPT_RESPONSE_SCHEMA,
        },
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        return {
          status: 200,
          body: {
            items: [],
            computedTotalQty: 0,
            computedTotalAmount: 0,
            receiptPrintedTotal: null,
            receiptPrintedTotalQty: null,
          },
        };
      }

      const parsed = JSON.parse(text) as {
        items?: unknown[];
        receiptPrintedTotal?: unknown;
        receiptPrintedTotalQty?: unknown;
      };
      const reconciled = reconcileScannedItems(Array.isArray(parsed.items) ? parsed.items : []);
      const printedTotal =
        typeof parsed.receiptPrintedTotal === 'number' && Number.isFinite(parsed.receiptPrintedTotal)
          ? Math.round(parsed.receiptPrintedTotal * 100) / 100
          : null;
      const printedQty =
        typeof parsed.receiptPrintedTotalQty === 'number' &&
        Number.isFinite(parsed.receiptPrintedTotalQty)
          ? Math.round(parsed.receiptPrintedTotalQty * 100) / 100
          : null;

      return {
        status: 200,
        body: {
          items: reconciled.items,
          computedTotalQty: reconciled.computedTotalQty,
          computedTotalAmount: reconciled.computedTotalAmount,
          receiptPrintedTotal: printedTotal,
          receiptPrintedTotalQty: printedQty,
        },
      };
    } catch (err: unknown) {
      lastError = err;
      const message = err instanceof Error ? err.message : String(err);
      const status = (err as { status?: number })?.status;
      console.error(`[scan-receipt] model=${model} failed (${status ?? 'unknown'}):`, message);

      const isRetryable =
        status === 503 ||
        status === 429 ||
        status === 500 ||
        message.includes('503') ||
        message.includes('429') ||
        message.toLowerCase().includes('high demand') ||
        message.toLowerCase().includes('overloaded');

      if (!isRetryable) {
        break;
      }
    }
  }

  const message = lastError instanceof Error ? lastError.message : String(lastError ?? '');
  if (message.includes('429') || message.toLowerCase().includes('quota') || message.toLowerCase().includes('rate')) {
    return {
      status: 429,
      body: { error: 'Free AI scan limit reached for now. Please wait a minute and try again.' },
    };
  }
  if (message.includes('503') || message.toLowerCase().includes('high demand')) {
    return {
      status: 503,
      body: { error: 'AI scanner is temporarily busy. Please try again in a few seconds.' },
    };
  }
  return {
    status: 500,
    body: { error: 'Could not read receipt right now. Please try a clearer photo.' },
  };
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as ScanReceiptBody;
    const result = await handleScanReceipt(body, request.headers.get('authorization'));
    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid request body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
