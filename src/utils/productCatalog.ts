import {
  type Product,
  getProductIdentityKey,
  normalizeTextKey,
} from '../types';
import {
  SARI_SARI_CATALOG,
  type CatalogProduct,
} from '../data/sariSariCatalog';

export interface CatalogSearchMatch {
  item: CatalogProduct;
  alreadyInStock: Product | null;
}

export interface InventoryAndCatalogResults {
  existingMatches: Product[];
  catalogMatches: CatalogSearchMatch[];
}

export interface OpenFoodFactsProductResult {
  code: string;
  name: string;
  size?: string;
  imageUrl?: string;
}

function scoreTextMatch(queryKey: string, candidateText: string): number {
  if (!queryKey) return 0;
  const target = normalizeTextKey(candidateText);
  if (!target) return 0;
  if (target === queryKey) return 120;
  if (target.startsWith(queryKey)) return 95;

  const queryTokens = queryKey.split(' ').filter(Boolean);
  const targetTokens = target.split(' ').filter(Boolean);

  if (target.includes(queryKey)) return 75;

  let tokenHits = 0;
  let prefixHits = 0;
  for (const qt of queryTokens) {
    if (targetTokens.some((tt) => tt === qt)) {
      tokenHits += 1;
    } else if (targetTokens.some((tt) => tt.startsWith(qt) || tt.includes(qt))) {
      prefixHits += 1;
    }
  }

  if (tokenHits + prefixHits === queryTokens.length) {
    return 45 + tokenHits * 10 + prefixHits * 4;
  }
  return 0;
}

/**
 * Searches both live user inventory (Section 1) and bundled PH sari-sari catalog (Section 2).
 */
export function searchInventoryAndCatalog(
  queryText: string,
  existingProducts: Product[],
  catalog: CatalogProduct[] = SARI_SARI_CATALOG
): InventoryAndCatalogResults {
  const q = normalizeTextKey(queryText);

  const existingByIdentity = new Map<string, Product>();
  for (const p of existingProducts) {
    const key = getProductIdentityKey(p.name, p.size);
    if (key && !existingByIdentity.has(key)) {
      existingByIdentity.set(key, p);
    }
  }

  let existingMatches: Product[];
  if (!q) {
    existingMatches = [...existingProducts]
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 5);
  } else {
    existingMatches = existingProducts
      .map((p) => {
        const combined = p.size ? `${p.name} ${p.size}` : p.name;
        const score = Math.max(
          scoreTextMatch(q, p.name),
          scoreTextMatch(q, combined)
        );
        return { p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.p.name.localeCompare(b.p.name))
      .slice(0, 6)
      .map((x) => x.p);
  }

  let catalogScored: Array<{ item: CatalogProduct; score: number }>;
  if (!q) {
    catalogScored = catalog
      .filter((item) => item.fastMoving)
      .slice(0, 8)
      .map((item) => ({ item, score: item.imageUrl ? 10 : 5 }));
  } else {
    catalogScored = catalog
      .map((item) => {
        const combined = item.size ? `${item.name} ${item.size}` : item.name;
        let best = Math.max(
          scoreTextMatch(q, item.name),
          scoreTextMatch(q, combined)
        );
        if (item.aliases) {
          for (const alias of item.aliases) {
            best = Math.max(best, scoreTextMatch(q, alias) - 5);
          }
        }
        if (best > 0) {
          if (item.fastMoving) best += 8;
          if (item.imageUrl) best += 3;
        }
        return { item, score: best };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
      .slice(0, 8);
  }

  const catalogMatches: CatalogSearchMatch[] = catalogScored.map(({ item }) => {
    const idKey = getProductIdentityKey(item.name, item.size);
    return {
      item,
      alreadyInStock: idKey ? existingByIdentity.get(idKey) ?? null : null,
    };
  });

  return { existingMatches, catalogMatches };
}

/**
 * Finds the best matching bundled catalog entry for a product name (e.g. from receipt scan).
 */
export function findBestCatalogMatch(
  name: string,
  size?: string,
  catalog: CatalogProduct[] = SARI_SARI_CATALOG
): CatalogProduct | null {
  const targetKey = getProductIdentityKey(name, size);
  if (!targetKey) return null;

  for (const item of catalog) {
    if (getProductIdentityKey(item.name, item.size) === targetKey) {
      return item;
    }
  }

  let best: CatalogProduct | null = null;
  let bestScore = 0;
  for (const item of catalog) {
    const combined = item.size ? `${item.name} ${item.size}` : item.name;
    let score = Math.max(
      scoreTextMatch(targetKey, item.name),
      scoreTextMatch(targetKey, combined)
    );
    if (item.aliases) {
      for (const alias of item.aliases) {
        if (normalizeTextKey(alias) === targetKey) {
          score = Math.max(score, 90);
        }
      }
    }
    if (score >= 75 && score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return best;
}

/**
 * Live fallback query to Open Food Facts Search-a-Licious (free, zero API key).
 */
export async function searchOpenFoodFactsPH(
  queryText: string,
  signal?: AbortSignal
): Promise<OpenFoodFactsProductResult[]> {
  const clean = queryText.trim();
  if (clean.length < 2) return [];

  const params = new URLSearchParams({
    q: clean,
    page_size: '8',
    fields: 'code,product_name,brands,quantity,image_front_small_url',
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });

  try {
    const res = await fetch(`https://search.openfoodfacts.org/search?${params.toString()}`, {
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`Open Food Facts returned status ${res.status}`);
    }
    const data = (await res.json()) as {
      hits?: Array<{
        code?: unknown;
        product_name?: unknown;
        brands?: unknown;
        quantity?: unknown;
        image_front_small_url?: unknown;
      }>;
    };

    const hits = Array.isArray(data.hits) ? data.hits : [];
    const results: OpenFoodFactsProductResult[] = [];
    const seen = new Set<string>();

    for (const hit of hits) {
      const rawName = typeof hit.product_name === 'string' ? hit.product_name.trim() : '';
      if (!rawName) continue;
      const rawSize = typeof hit.quantity === 'string' ? hit.quantity.trim().slice(0, 40) : undefined;
      const rawImg =
        typeof hit.image_front_small_url === 'string' &&
        hit.image_front_small_url.startsWith('https://')
          ? hit.image_front_small_url
          : undefined;
      const key = `${rawName.toLowerCase()}|${(rawSize || '').toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);

      results.push({
        code: typeof hit.code === 'string' ? hit.code : rawName,
        name: rawName.slice(0, 120),
        ...(rawSize ? { size: rawSize } : {}),
        ...(rawImg ? { imageUrl: rawImg } : {}),
      });
      if (results.length >= 6) break;
    }

    return results;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', onAbort);
  }
}
