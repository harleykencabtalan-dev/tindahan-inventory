import { GoogleGenAI } from '@google/genai';

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

const REFERENCE_PRICE_LIST = `Nescafé 3-in-1 Original (twin pack)|20|12.5|22
Nescafé Classic Stick (1.8g)|30|3|40
Kopiko Brown Coffee (twin pack)|20|13|24
Kopiko Blanca (twin pack)|20|13|24
Great Taste White (twin pack)|20|12|25
Great Taste Premium (Trio)|20|9.5|27
San Mig Super Coffee 3-in-1 (twin)|20|11.5|23
Café Puro Black Stick (2g)|30|2.5|38
Nescafé Original 50g jar|12|95|17
Birch Tree Coffee Creamer (sachet 25g)|24|7.5|32
Milo Sachet (24g)|20|11|27
Bear Brand Milk Powder (33g)|20|15|25
Nido Fortified (33g)|20|18|25
Ovaltine Sachet (25g)|20|9|31
Tang Orange/Mango (19g)|24|6|33
Eight O'Clock Powdered Juice (20g)|24|5.5|31
Zest-O Powdered (35g, 1L make)|24|11|27
Sun-Up Orange Juice (20g)|24|5|38
Hi-C Orange (25g)|24|6.5|35
Coffee-Mate Creamer Sachet (5g)|100|1.5|50
Wilkins Pure Water (500ml)|24|11|27
Wilkins Pure Water (1L)|12|22|27
Nature's Spring Water (500ml)|24|10|29
C2 Green Tea (500ml)|12|24|20
Zesto Juice Box (200ml)|30|9.5|27
Del Monte Pineapple Juice (240ml)|24|24|25
Minute Maid Pulpy Orange (250ml)|24|18|28
Chuckie Choco Drink (250ml)|24|18|25
Yakult (single bottle)|50|8.5|29
Vitamilk Soya (300ml)|24|22|21
Coca-Cola Mismo (295ml)|24|16.5|25
Coca-Cola Sakto (200ml)|24|13|28
Coca-Cola 1.5L PET|6|68|20
Sprite Mismo (295ml)|24|16.5|25
Royal Tru-Orange Mismo (295ml)|24|16.5|25
RC Cola Big (1L)|12|28|26
RC Cola Small (250ml)|24|12|29
Mountain Dew Mismo (295ml)|24|16.5|25
Pop Cola (250ml)|24|11|27
Pepsi Mismo (295ml)|24|16.5|25
Cobra Energy Drink Yellow (240ml)|24|18|25
Sting Energy (240ml, Red/Gold)|24|22|21
Red Bull (250ml can)|24|45|18
Gatorade (500ml)|12|42|16
Pocari Sweat (500ml)|12|48|17
Lipovitan (100ml)|24|16|27
Extra Joss Sachet (4g)|24|7|36
Lucky Me! Pancit Canton Original (60g)|24|14.5|19
Lucky Me! Pancit Canton Chilimansi (60g)|24|14.5|19
Lucky Me! Pancit Canton Sweet & Spicy (60g)|24|14.5|19
Lucky Me! Beef Mami (55g)|24|10.5|25
Lucky Me! Chicken Mami (55g)|24|10.5|25
Lucky Me! La Paz Batchoy (55g)|24|10.5|25
Payless Xtra Big Pancit Canton|12|16|20
Nissin Cup Noodles Seafood (40g)|12|21|19
Nissin Yakisoba (109g)|12|32|20
Homi Instant Mami|24|9.5|27
Quickchow Pancit Canton|24|12|25
Sotanghon (small pack)|12|18|28
Bihon (small pack)|12|18|28
Misua (small pack)|12|8|33
Spaghetti Pasta (500g)|6|62|17
Spaghetti Sauce Pouch (250g)|12|35|17
Mega Sardines Green (155g)|10|22.5|20
Mega Sardines Red (155g)|10|22.5|20
555 Sardines (155g)|10|21|19
Ligo Sardines Chili (155g)|10|23|18
Young's Town Sardines (155g)|10|21|19
Argentina Corned Beef (175g)|10|42|16
Purefoods Star Corned Beef (150g)|10|36|14
CDO Karne Norte (150g)|10|32|16
Argentina Meat Loaf (150g)|10|25|17
CDO Liver Spread (85g)|12|22|21
Purefoods Luncheon Meat (165g)|10|88|16
Century Tuna Flakes in Oil (155g)|10|41|15
555 Tuna Spanish Style (155g)|10|35|17
Del Monte Tomato Sauce Pouch (200g)|12|18|25
Del Monte Fruit Cocktail (432g)|6|95|17
Vienna Sausage (small can)|12|32|20
SkyFlakes Crackers (single pack)|30|8.5|29
Fita Crackers (single pack)|30|8.5|29
M.Y. San Grahams (single)|24|9|31
Hansel Sandwich (single)|30|9|31
Rebisco Sandwich (single)|30|8.5|29
Magic Flakes (single)|30|8.5|29
Presto Creams (single)|30|8|27
Bingo Sandwich (single)|30|8|27
Cream-O Sandwich (single)|30|8.5|29
Fudgee Barr (single)|24|8.5|29
Eng Bee Tin Hopia (small)|12|12|25
Piattos (40g)|12|16|27
Nova Multigrain (40g)|12|16|27
Chippy Barbecue (27g)|20|8|33
Clover Chips (60g)|20|14|30
V-Cut Spicy BBQ (60g)|12|16|27
Tortillos Cheese (40g)|12|14|30
Oishi Prawn Crackers (small)|30|8|33
Oishi Pillows (38g)|24|11|27
Ding Dong Mixed Nuts (small)|24|8.5|29
Boy Bawang (100g)|12|22|21
Roller Coaster (60g)|20|14|30
Cheese Ring (60g)|20|11|27
Mr. Chips (60g)|20|14|30
Marty's Cracklin' (90g)|12|22|21
Mang Juan (60g)|20|11|27
Maxx Candy (per piece)|100|0.55|45
Snow Bear Candy (per piece)|100|0.55|45
Mentos (single roll)|24|14|22
Choc-Nut (per piece)|100|1.5|50
Cloud 9 Mini|24|7|30
Stick-O Junior|24|10|33
KitKat 2-Finger|24|18|28
Hershey's Kisses (per piece)|100|4|33
Toblerone Tiny|24|22|27
White Rabbit (per piece)|100|1.5|50
Goya Chocolate Bar (35g)|24|18|28
Mik-Mik Powdered Candy|50|2.5|50
Marbles Bubble Gum (per piece)|100|1|50
Lollipop (Yummy/Sweet Corn)|100|1.5|50
Gardenia Classic White Loaf (600g)|6|78|15
Gardenia Whole Wheat (450g)|6|88|16
Pan de Sal (per piece, local supplier)|100|2.5|38
Monay (per piece)|50|6|40
Spanish Bread (per piece)|50|6|40
Ensaymada (per piece)|24|12|33
Bread Pan (Lemon/Pinipig)|24|9|31
Loaf Bread Tasty (450g)|6|65|19
Cheese Bread (per piece)|30|6|40
Alaska Evaporated Milk (370ml)|12|43|14
Alaska Condensed Milk (300ml)|12|62|14
Carnation Evaporada (370ml)|12|45|13
Liberty Condensada (300ml)|12|60|14
Magnolia Fresh Milk (1L)|6|110|15
Cheez Whiz Pouch (220g)|6|78|18
Quickmelt Cheese (165g)|6|78|18
Eden Cheese (165g block)|6|78|18
Anchor Butter (small)|6|95|17
Egg, large (per tray of 30)|1|240|11
Egg (per piece, retail)|30|8|20
Purefoods Tender Juicy Hotdog (1kg)|4|235|13
CDO Hotdog Classic (1kg)|4|215|14
Virginia Tocino (450g)|6|95|17
Pampanga's Best Longganisa (250g)|6|80|18
Magnolia Chicken Nuggets (200g)|6|95|17
Selecta Ice Cream (1L)|4|175|17
Selecta Cornetto Single|24|28|26
Magnum Mini (single)|12|38|24
Frozen Bangus (per piece)|6|65|24
Ice Candy (per piece, homemade)|50|4|50
Silver Swan Soy Sauce (200ml)|12|12.5|22
Silver Swan Soy Sauce (1L)|6|55|21
Datu Puti Soy Sauce (200ml)|12|12.5|22
Silver Swan Vinegar (200ml)|12|10.5|25
Datu Puti Vinegar (385ml)|12|22|21
Datu Puti Patis (150ml)|12|16|27
UFC Banana Ketchup Pouch (200g)|12|20|23
Del Monte Ketchup Pouch (200g)|12|28|22
Mang Tomas All-Purpose (small)|12|18|28
Mama Sita's Oyster Sauce|12|9|31
Knorr Liquid Seasoning (130ml)|12|52|20
Heinz Mayonnaise (small pouch)|12|18|28
Lady's Choice Sandwich Spread (small)|6|38|21
Bagoong Alamang (small jar)|6|35|22
Tabasco-Style Hot Sauce (small)|12|32|24
Cooking Oil Sachet/Tingi (50ml)|24|12|25
Golden Fiesta Cooking Oil (1L)|6|145|15
Palm Cooking Oil (1L)|6|135|16
Brown Sugar (per 1/4 kg)|1|20|20
White Sugar (per 1/4 kg)|1|22|21
Iodized Salt Asin (small pack)|24|5.5|31
Magic Sarap (8g sachet)|50|5.5|31
Knorr Cube Beef/Pork (single)|50|6|33
Sinigang Mix Sampaloc (22g)|30|14|22
Ajinomoto Small Pack|30|4.5|36
Paminta Powder (small)|24|5|38
Bawang (per head, retail)|1|8|33
Sibuyas Bombay (per piece)|1|8|33
Garlic Powder (small)|12|18|28
Star Margarine 100g|12|38|21
Flour All-Purpose (1/4 kg)|1|18|28
Baking Powder (small)|12|22|27
Eggs (per piece, retail)|30|8|20
Rice Sinandomeng (per kilo)|25|52|13
Rice Dinorado (per kilo)|25|62|14
Safeguard Bar Soap (60g)|24|22|21
Bioderm Bar Soap (60g)|24|18|25
Silka Papaya Soap (75g)|24|35|22
Sunsilk Shampoo Sachet (12ml)|24|7.5|32
Palmolive Shampoo Sachet|24|7.5|32
Pantene Shampoo Sachet|24|8|33
Creamsilk Conditioner Sachet|24|8.5|29
Colgate Toothpaste Sachet (4g)|50|4|43
Colgate Toothpaste 75g Tube|12|35|22
Close-Up Toothpaste Sachet|50|4|43
Toothbrush (single, generic)|24|12|33
Modess Sanitary Pad (single)|24|8.5|29
Whisper Sanitary Pad (single)|24|8.5|29
Rexona Deodorant Sachet|24|11|27
Bench Cologne (small)|12|38|24
Baby Powder Small (50g)|12|22|27
Cotton Buds (small pack)|24|10|33
Cotton Balls (small pack)|24|12|33
Razor Disposable (single)|24|12|33
Alcohol 40% Ethyl (250ml)|12|32|24
Hand Sanitizer (small)|12|25|29
Surf Powder Twin Pack (60g)|24|12.5|26
Ariel Powder Twin Pack (66g)|24|13|28
Tide Powder Twin Pack (61g)|24|12.5|26
Breeze Powder Twin Pack|24|11.5|28
Wings Powder Twin Pack|24|9|31
Surf Bar Soap (Long Bar)|12|22|27
Pride Detergent Bar|12|8|33
Champion Detergent Bar|12|9|31
Downy Fabric Conditioner Sachet|24|7.5|32
Surf Fabric Conditioner Sachet|24|7.5|32
Del Rosa Fabric Conditioner (1L)|6|52|20
Zonrox Bleach (250ml)|12|18|25
Zonrox Color Safe (500ml)|12|38|24
Ariel Liquid Detergent Sachet|24|8|33
Joy Dishwashing Liquid Sachet|24|12|25
Joy Dishwashing Liquid (250ml)|12|45|22
Scotch-Brite Scouring Pad|24|15|32
Steel Wool (per pack)|24|8|33
Domex Toilet Cleaner (small)|12|42|19
Lysol Disinfectant Spray (small)|12|95|21
Glade Air Freshener (small)|12|75|21
Toilet Paper Tissue (per roll)|24|14|30
Paper Towel (single roll)|12|32|29
Candle, white small (per piece)|50|4|43
Matches (per box)|100|3|40
Disposable Lighter|24|12|40
Katol Mosquito Coil (per coil)|50|2.5|50
Off Lotion Sachet|24|9|25
Baygon Spray (small)|6|95|21
Eveready Battery AA (pair)|24|32|29
Eveready Battery AAA (pair)|24|32|29
Plastic Cup (pack of 50)|12|27|29
Plastic Spoon & Fork (pack)|12|27|29
Plastic Bag (per bundle)|12|18|36
Aluminum Foil (small roll)|12|35|27
Clothes Hanger (per piece)|50|5|38
EQ Diaper Medium (single)|24|9|31
EQ Diaper Large (single)|24|10|29
Pampers Baby-Dry Medium (single)|24|12|25
Huggies Dry Medium (single)|24|11|27
Cycles Baby Detergent Sachet|24|9|31
Johnson's Baby Powder (50g)|12|32|24
Johnson's Baby Shampoo (50ml)|12|38|24
Johnson's Baby Cologne (small)|12|45|22
Baby Wipes (small pack 30s)|12|22|31
Lactum 0-6 / 6-12 Sachet|24|28|26
Promil Gold Sachet|24|32|24
Bonna Sachet|24|28|26
Feeding Bottle (small)|12|65|24
Pacifier (single)|12|35|30
Panda Ballpen Black/Blue|50|5|38
HBW Ballpen Black/Blue|50|6|40
Pilot Pen (single)|24|22|27
Pencil Mongol No. 2|50|6|40
Eraser (single)|50|4|43
Pencil Sharpener (single)|24|8|33
Notebook 80 pages (single)|30|18|28
Spiral Notebook 80 lvs|24|28|26
Yellow Pad Paper (50s)|24|35|27
Bond Paper Long (per piece)|100|1.5|50
Ruler 12-inch|24|12|33
Scissors (small)|12|25|34
Glue Stick (small)|24|12|33
Elmer's Glue (small)|24|18|28
Crayons 8 colors|24|35|27
Pentel Pen (single)|24|28|26
Folder Plastic (single)|24|9|36
Brown Envelope Long|50|4|43
Index Card 3x5 (per pack)|12|18|28
Manila Paper (single sheet)|50|5|38
Pedigree Adult Dog Sachet (130g)|24|22|27
Pedigree Puppy Sachet (130g)|24|24|25
Vitality Adult Dog Sachet|24|18|31
Aozi Premium Dog (sachet)|24|16|33
Whiskas Cat Food Sachet (80g)|24|22|27
Friskies Cat Food Sachet|24|18|31
Vitakraft Bird Seed (small)|6|65|24
Cat Litter (1kg pack)|6|55|27
Smart/TNT Load (per peso)|1|0.97|3
Globe/TM Load (per peso)|1|0.97|3
DITO Load (per peso)|1|0.97|3
Smart/Globe Promo Load (e.g., GIGA 50)|1|48|4
Cignal/SatLite Load|1|95|5
ML Diamonds / Game Pin (small)|1|95|10
Sim Card (per piece, Smart/Globe/DITO)|12|35|30`;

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
    let qty = Number.isFinite(rawQty) && rawQty > 0 ? round2(rawQty) : 1;

    const rawReceiptQty = Number(raw.receiptQty);
    const receiptQty =
      Number.isFinite(rawReceiptQty) && rawReceiptQty > 0 ? round2(rawReceiptQty) : qty;

    const rawPackSize = Number(raw.packSize);
    const packSize =
      Number.isFinite(rawPackSize) && rawPackSize > 1 ? round2(rawPackSize) : 1;

    if (packSize > 1 && receiptQty > 0) {
      qty = round2(receiptQty * packSize);
    }

    const rawUnit = Number(raw.unitCostPrice);
    let unitCost = Number.isFinite(rawUnit) && rawUnit >= 0 ? round2(rawUnit) : 0;

    const rawLine = Number(raw.lineTotal);
    const lineTotal = Number.isFinite(rawLine) && rawLine >= 0 ? round2(rawLine) : 0;

    if (lineTotal > 0 && qty > 0) {
      const unitEqualsLineTotal = qty > 1 && Math.abs(unitCost - lineTotal) <= 0.05;
      const bundleMathOff =
        packSize > 1 && Math.abs(round2(qty * unitCost) - lineTotal) > 0.15;
      if (unitCost === 0 || unitEqualsLineTotal || bundleMathOff) {
        unitCost = round2(lineTotal / qty);
      }
    }

    const effectiveLineTotal = lineTotal > 0 ? lineTotal : round2(qty * unitCost);

    const rawMargin =
      raw.suggestedProfitPercent === null || raw.suggestedProfitPercent === undefined
        ? NaN
        : Number(raw.suggestedProfitPercent);
    const suggestedProfitPercent =
      Number.isFinite(rawMargin) && rawMargin >= 0 && rawMargin <= 200
        ? round2(rawMargin)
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
    computedTotalQty: round2(sumQty),
    computedReceiptQty: round2(sumReceiptQty),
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
          receiptQty: {
            type: 'number',
            description:
              'Original quantity printed on the receipt line (e.g. 1 for 1 bundle/tie, 2 for 2 ties).',
          },
          packSize: {
            type: 'number',
            description:
              'Number of individual retail pieces per receipt bundle (1 if bought per piece; e.g. 6, 8, 10, 12, 16, 20, 24, 30 if bundled).',
          },
          quantity: {
            type: 'number',
            description:
              'Total individual sellable units to add to stock (receiptQty * packSize, or kg for Rice sacks).',
          },
          unitCostPrice: {
            type: 'number',
            description:
              'Supplier cost price per SINGLE retail piece (lineTotal / quantity, or per kg for Rice) in PHP. Use 0 if not visible.',
          },
          lineTotal: {
            type: 'number',
            description: 'Total line amount printed on the receipt in PHP (quantity * unitCostPrice). Use 0 if not visible.',
          },
          suggestedProfitPercent: {
            type: ['number', 'null'],
            description:
              'Profit percentage (Margin%) from the Reference Price List for the matched product, or null if not listed.',
          },
        },
        required: [
          'rawName',
          'matchedProductId',
          'suggestedName',
          'category',
          'unit',
          'receiptQty',
          'packSize',
          'quantity',
          'unitCostPrice',
          'lineTotal',
          'suggestedProfitPercent',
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
    '2. Two-line supermarket items (e.g. Puregold): Line 1 has barcode + abbreviated name (e.g. "4801958460009 AJCRISPYORIG33G"), and Line 2 has "qty x unitPrice" on the left and "lineTotal V" on the right (e.g. "8 x 11.25   90.00 V").',
    '3. Wholesale store items (e.g. Mayeth Store): Each item shows Name, Qty, Unit Price, and Line Total (sometimes Name is on one line and Qty / Price / Total on the next). Exclude any voided/cleared lines marked ".. Clr Part..." when excluded from the receipt total.',
    '4. UNPACKING WHOLESALE BUNDLES & TIES (CRITICAL): Store owners often buy wholesale ties/bundles that print on the receipt as qty=1 at the bundle price, even though they sell individual sachets/twin-packs/pieces:',
    '   a) Explicit bundle count in name (e.g. "X12", "X10", "X8S", "16\'s", "6s", "12s", "doz", "case 24s", "tray 30"): set receiptQty = printed qty, packSize = count in bundle, quantity = receiptQty * packSize, and unitCostPrice = round(lineTotal / quantity, 2).',
    '   b) Hidden bundle detected via the Reference Price List below (Product|StdPack|RefUnitCost|Profit%): compute bundlePrice = lineTotal / receiptQty. If the item matches a single-piece/sachet/twin-pack product in the Reference Price List and bundlePrice is at least ~1.8x higher than RefUnitCost, it was bought as a bundle! Compute packSize = Math.round(bundlePrice / RefUnitCost) (preferring common PH bundle sizes 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 30, 48, 50, 100 when lineTotal / quantity is within ~15% of RefUnitCost), set quantity = receiptQty * packSize, and unitCostPrice = round(lineTotal / quantity, 2).',
    '   Examples:',
    '   - "NESCAFE 3-IN-1  1 x 60.00" (RefUnitCost ~10-12.50) -> receiptQty: 1, packSize: 6, quantity: 6, unitCostPrice: 10, lineTotal: 60, suggestedProfitPercent: 22.',
    '   - "GREAT TASTE WHITTWN  1 x 123.25" (RefUnitCost 12, Profit% 25) -> receiptQty: 1, packSize: 10, quantity: 10, unitCostPrice: 12.33, lineTotal: 123.25, suggestedProfitPercent: 25.',
    '   - "K BRWN TWN  2 x 64.75 = 129.50" (RefUnitCost 13, Profit% 24) -> receiptQty: 2, packSize: 5, quantity: 10, unitCostPrice: 12.95, lineTotal: 129.50, suggestedProfitPercent: 24.',
    '   - SAFETY GUARD: Do NOT split single large retail bottles/jars/cans/packs (e.g. "50g jar" Nescafe at 95, "1.5L" Coke at 68, "1kg" Hotdog at 235, "1L" Oil at 145) whose price matches a full-size unit in the Reference Price List (for those keep packSize = 1).',
    '   - For single-piece items already bought per piece (not bundled), set packSize = 1 and quantity = receiptQty.',
    '5. AUTO PROFIT %: ONLY when the item is genuinely the same product/brand as an entry in the Reference Price List below (whether bundled or single piece), copy its Profit% column into suggestedProfitPercent (e.g. 22 for Nescafé 3-in-1 twin pack, 25 for Great Taste White, 24 for Kopiko Brown/Blanca, 19 for Lucky Me Pancit Canton). Do NOT force-match unrelated items or different product types (such as cigarettes like Marlboro/Camel/Fortune/Mighty, "RIM M/RED", etc.) — keep their real expanded name in suggestedName and set suggestedProfitPercent to null.',
    '6. Rice / Bigas: If written in sacks (e.g. "2 sacks Dinorado" or "2 sk"), set receiptQty = 2, packSize = 25, quantity = 50, unit = "kg", category = "Rice", and unitCostPrice = lineTotal / 50. Use unit "kg" ONLY for Rice; for non-rice items use "pc", "pack", "sachet", "bottle", or "can".',
    '7. Expand common Philippine abbreviations cleanly into suggestedName (e.g. "LM P-C KALAM" -> "Lucky Me Pancit Canton Kalamansi", "DP SOYSCE" -> "Datu Puti Soy Sauce", "BBRND" -> "Bear Brand", "ARG M-LOAF" -> "Argentina Meat Loaf", "SGUARD" -> "Safeguard", "PNTNE" -> "Pantene", "ENRG" -> "Energen").',
    '8. Verify quantity * unitCostPrice roughly equals lineTotal on every item. Never put lineTotal into unitCostPrice when quantity > 1. If no price is visible (handwritten quantity log), set unitCostPrice = 0 and lineTotal = 0.',
    '9. Also read receiptPrintedTotal (final Total / Total Amt Due printed on the receipt, or null) and receiptPrintedTotalQty (Total Qty / Item Purchased printed on the receipt, or null). Ignore store headers, address, TIN, date, subtotal, VAT breakdown, cash tendered, and change.',
    '10. If the image is NOT a receipt/stock log, is unreadable, or contains no items, return { "receiptPrintedTotal": null, "receiptPrintedTotalQty": null, "items": [] }.',
    '',
    'Reference Price List (Product|StdPack|RefUnitCost|Profit%):',
    REFERENCE_PRICE_LIST,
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
            computedReceiptQty: 0,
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
          ? round2(parsed.receiptPrintedTotal)
          : null;
      const printedQty =
        typeof parsed.receiptPrintedTotalQty === 'number' &&
        Number.isFinite(parsed.receiptPrintedTotalQty)
          ? round2(parsed.receiptPrintedTotalQty)
          : null;

      return {
        status: 200,
        body: {
          items: reconciled.items,
          computedTotalQty: reconciled.computedTotalQty,
          computedReceiptQty: reconciled.computedReceiptQty,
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
