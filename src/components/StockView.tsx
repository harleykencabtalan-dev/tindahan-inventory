import { useState, useMemo, useRef } from 'react';
import {
  Search,
  Plus,
  Edit3,
  PackagePlus,
  AlertTriangle,
  X,
  Trash2,
  Camera,
  CheckCircle2,
  Tag,
  Percent,
  Globe,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  type Product,
  type StoreCategory,
  type UnitType,
  SARI_SARI_CATEGORIES,
  SARI_SARI_UNITS,
  PROFIT_PERCENT_PRESETS,
  calculateProfitPercent,
  calculateSellPriceFromProfitPercent,
  findDuplicateProduct,
  formatPeso,
  formatProductDisplayName,
  formatQty,
  formatBulkLabel,
  getCategoryLabel,
  getSuggestedSizeChips,
  hasValidBulkPricing,
  isCostGreaterThanSell,
  normalizeTextKey,
  roundNum,
} from '../types';
import { saveProduct, deleteProduct, restockProductTransaction } from '../db';
import {
  type OpenFoodFactsProductResult,
  searchInventoryAndCatalog,
  searchOpenFoodFactsPH,
} from '../utils/productCatalog';
import { type CatalogProduct } from '../data/sariSariCatalog';
import { ProductAvatar } from './ProductAvatar';
import { ProductImagePicker } from './ProductImagePicker';
import { ReceiptRestockModal } from './ReceiptRestockModal';

interface StockViewProps {
  uid: string;
  products: Product[];
  allProducts: Product[];
}

type StockFilter = 'All' | 'Low' | Exclude<StoreCategory, 'Rice'>;

export function StockView({ uid, products, allProducts }: StockViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StockFilter>('All');
  const [scanOpen, setScanOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // Restock modal state
  const [restockProduct, setRestockProduct] = useState<Product | null>(null);
  const [restockAmount, setRestockAmount] = useState('');
  const [isRestocking, setIsRestocking] = useState(false);
  const restockingRef = useRef(false);

  // Add/Edit product modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [name, setName] = useState('');
  const [sizeInput, setSizeInput] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [nameDropdownOpen, setNameDropdownOpen] = useState(false);
  const [catalogBadge, setCatalogBadge] = useState<string | null>(null);
  const [onlineResults, setOnlineResults] = useState<OpenFoodFactsProductResult[]>([]);
  const [onlineSearching, setOnlineSearching] = useState(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [category, setCategory] = useState<Exclude<StoreCategory, 'Rice'>>('Sari-Sari');
  const [unit, setUnit] = useState<Exclude<UnitType, 'kg'>>('pc');
  const [price, setPrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [profitPercentInput, setProfitPercentInput] = useState('');
  const [stock, setStock] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [bulkEnabled, setBulkEnabled] = useState(false);
  const [bulkQtyInput, setBulkQtyInput] = useState('');
  const [bulkCostInput, setBulkCostInput] = useState('');
  const [bulkPriceInput, setBulkPriceInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);

  const stats = useMemo(() => {
    let lowCount = 0;
    let outCount = 0;
    let totalValue = 0;
    for (const p of products) {
      if (p.stock <= 0) outCount++;
      else if (p.stock <= p.lowStockThreshold) lowCount++;
      totalValue += p.stock * p.price;
    }
    return { lowCount, outCount, totalValue: roundNum(totalValue) };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = normalizeTextKey(search);
    return products
      .filter((p) => {
        if (filter === 'Low' && p.stock > p.lowStockThreshold) return false;
        if (filter !== 'All' && filter !== 'Low' && p.category !== filter) return false;
        if (q && !normalizeTextKey(formatProductDisplayName(p)).includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (filter === 'Low') return a.stock - b.stock;
        return a.name.localeCompare(b.name);
      });
  }, [products, search, filter]);

  const availableCatalogMatches = useMemo(() => {
    if (editingProduct) return [];
    return searchInventoryAndCatalog(name, products).catalogMatches.filter(
      (m) => !m.alreadyInStock
    );
  }, [editingProduct, name, products]);

  const suggestedSizeChips = useMemo(
    () => getSuggestedSizeChips(name, category, unit),
    [name, category, unit]
  );

  const duplicateProduct = useMemo(
    () => findDuplicateProduct(products, name, sizeInput, editingProduct?.id),
    [products, name, sizeInput, editingProduct?.id]
  );

  const openAddForm = () => {
    setEditingProduct(null);
    setName('');
    setSizeInput('');
    setImageUrlInput('');
    setNameDropdownOpen(false);
    setCatalogBadge(null);
    setOnlineResults([]);
    setOnlineError(null);
    setCategory('Sari-Sari');
    setUnit('pc');
    setPrice('');
    setCostPrice('');
    setProfitPercentInput('');
    setStock('');
    setLowStockThreshold('5');
    setBulkEnabled(false);
    setBulkQtyInput('');
    setBulkCostInput('');
    setBulkPriceInput('');
    setFormOpen(true);
  };

  const openEditForm = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setSizeInput(p.size ?? '');
    setImageUrlInput(p.imageUrl ?? '');
    setNameDropdownOpen(false);
    setCatalogBadge(null);
    setOnlineResults([]);
    setOnlineError(null);
    setCategory(p.category === 'Rice' ? 'Sari-Sari' : p.category);
    setUnit(p.unit === 'kg' ? 'pc' : p.unit);
    setPrice(String(p.price));
    setCostPrice(p.costPrice ? String(p.costPrice) : '');
    const initialPct =
      p.costPrice > 0 && p.price >= p.costPrice
        ? calculateProfitPercent(p.costPrice, p.price)
        : null;
    setProfitPercentInput(initialPct !== null ? String(initialPct) : '');
    setStock(String(p.stock));
    setLowStockThreshold(String(p.lowStockThreshold));
    const hasBulk =
      typeof p.bulkQty === 'number' &&
      p.bulkQty > 0 &&
      typeof p.bulkPrice === 'number' &&
      p.bulkPrice >= 0;
    setBulkEnabled(hasBulk);
    setBulkQtyInput(hasBulk ? String(p.bulkQty) : '');
    setBulkCostInput(
      hasBulk && typeof p.bulkCostPrice === 'number' && p.bulkCostPrice >= 0
        ? String(p.bulkCostPrice)
        : ''
    );
    setBulkPriceInput(hasBulk ? String(p.bulkPrice) : '');
    setFormOpen(true);
  };

  const handleSelectCatalogSuggestion = (
    item: CatalogProduct,
    alreadyInStock: Product | null
  ) => {
    if (alreadyInStock) return;
    setName(item.name);
    setSizeInput(item.size ?? '');
    setCategory(item.category);
    setUnit(item.unit);
    setCostPrice(item.costPrice > 0 ? String(item.costPrice) : '');
    setPrice(String(item.srp));
    const pct =
      item.costPrice > 0 && item.srp >= item.costPrice
        ? calculateProfitPercent(item.costPrice, item.srp)
        : null;
    setProfitPercentInput(pct !== null ? String(pct) : '');
    setImageUrlInput(item.imageUrl ?? '');
    setCatalogBadge('Nalagay na ang halimbawang Puhunan at SRP — pwede pang baguhin');
    setOnlineResults([]);
    setOnlineError(null);
    setNameDropdownOpen(false);
  };

  const handleSearchOnlineCatalog = async () => {
    const q = name.trim();
    if (q.length < 2) return;
    if (!navigator.onLine) {
      setOnlineError('Walang internet. Kailangan ng koneksyon para maghanap online.');
      return;
    }
    setOnlineSearching(true);
    setOnlineError(null);
    try {
      const results = await searchOpenFoodFactsPH(q);
      setOnlineResults(results);
      if (results.length === 0) {
        setOnlineError('Walang nahanap na katugmang paninda sa Open Food Facts.');
      }
    } catch {
      setOnlineError('Hindi maabot ang Open Food Facts ngayon.');
    } finally {
      setOnlineSearching(false);
    }
  };

  const handleSelectOnlineResult = (hit: OpenFoodFactsProductResult) => {
    setName(hit.name);
    if (hit.size) setSizeInput(hit.size);
    if (hit.imageUrl) setImageUrlInput(hit.imageUrl);
    setCatalogBadge('Galing sa Open Food Facts — ilagay ang iyong Puhunan at Benta');
    setOnlineResults([]);
    setOnlineError(null);
    setNameDropdownOpen(false);
  };

  const handleCostPriceChange = (val: string) => {
    setCostPrice(val);
    const numCost = parseFloat(val);
    const numPct = parseFloat(profitPercentInput);
    if (
      profitPercentInput.trim() !== '' &&
      Number.isFinite(numCost) &&
      numCost > 0 &&
      Number.isFinite(numPct) &&
      numPct >= 0
    ) {
      setPrice(String(calculateSellPriceFromProfitPercent(numCost, numPct)));
    }
  };

  const handleSellPriceChange = (val: string) => {
    setPrice(val);
    const numCost = parseFloat(costPrice);
    const numSell = parseFloat(val);
    if (
      Number.isFinite(numCost) &&
      numCost > 0 &&
      Number.isFinite(numSell) &&
      numSell >= numCost
    ) {
      const pct = calculateProfitPercent(numCost, numSell);
      setProfitPercentInput(pct !== null ? String(pct) : '');
    } else {
      setProfitPercentInput('');
    }
  };

  const handleProfitPercentChange = (val: string) => {
    setProfitPercentInput(val);
    const numCost = parseFloat(costPrice);
    const numPct = parseFloat(val);
    if (
      val.trim() !== '' &&
      Number.isFinite(numCost) &&
      numCost > 0 &&
      Number.isFinite(numPct) &&
      numPct >= 0
    ) {
      setPrice(String(calculateSellPriceFromProfitPercent(numCost, numPct)));
    }
  };

  const isCostAboveSell =
    price.trim() !== '' &&
    costPrice.trim() !== '' &&
    isCostGreaterThanSell(parseFloat(costPrice), parseFloat(price));

  const isBulkCostAboveSell =
    bulkEnabled &&
    bulkCostInput.trim() !== '' &&
    bulkPriceInput.trim() !== '' &&
    isCostGreaterThanSell(parseFloat(bulkCostInput), parseFloat(bulkPriceInput));

  const bulkPreview = useMemo(() => {
    if (!bulkEnabled) return null;
    const unitPrice = parseFloat(price);
    const unitCost = parseFloat(costPrice);
    const bQty = parseFloat(bulkQtyInput);
    const bPrice = parseFloat(bulkPriceInput);
    const bCostRaw = bulkCostInput.trim() !== '' ? parseFloat(bulkCostInput) : NaN;
    if (!Number.isFinite(bQty) || bQty <= 0 || !Number.isFinite(bPrice) || bPrice < 0) {
      return null;
    }
    const regularTotal =
      Number.isFinite(unitPrice) && unitPrice > 0 ? roundNum(unitPrice * bQty, 2) : 0;
    const savings = regularTotal > 0 ? roundNum(regularTotal - bPrice, 2) : 0;
    const effectivePerUnit = roundNum(bPrice / bQty, 2);

    const hasExplicitBulkCost = Number.isFinite(bCostRaw) && bCostRaw >= 0;
    const effectiveBulkCost = hasExplicitBulkCost
      ? roundNum(bCostRaw, 2)
      : Number.isFinite(unitCost) && unitCost > 0
        ? roundNum(unitCost * bQty, 2)
        : null;
    const bulkProfit =
      effectiveBulkCost !== null ? roundNum(bPrice - effectiveBulkCost, 2) : null;
    const bulkProfitPct =
      effectiveBulkCost !== null && effectiveBulkCost > 0
        ? calculateProfitPercent(effectiveBulkCost, bPrice)
        : null;
    const costPerUnit = hasExplicitBulkCost ? roundNum(bCostRaw / bQty, 2) : null;

    return {
      bQty: roundNum(bQty, 2),
      bPrice: roundNum(bPrice, 2),
      regularTotal,
      savings,
      effectivePerUnit,
      hasExplicitBulkCost,
      effectiveBulkCost,
      bulkProfit,
      bulkProfitPct,
      costPerUnit,
    };
  }, [bulkEnabled, price, costPrice, bulkQtyInput, bulkCostInput, bulkPriceInput]);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingRef.current) return;

    const cleanName = name.trim();
    const numPrice = parseFloat(price);
    const numCost = parseFloat(costPrice) || 0;
    const numStock = parseFloat(stock) || 0;
    const numLow = parseFloat(lowStockThreshold) || 5;

    if (!cleanName || isNaN(numPrice) || numPrice < 0) return;

    const existingDuplicate = findDuplicateProduct(
      products,
      cleanName,
      sizeInput,
      editingProduct?.id
    );
    if (existingDuplicate) {
      window.alert(
        `Nasa stock na ang "${formatProductDisplayName(existingDuplicate)}". I-update na lang ito sa listahan ng stock o maglagay ng ibang Size.`
      );
      return;
    }

    if (isCostGreaterThanSell(numCost, numPrice)) {
      window.alert('Hindi pwedeng mas mataas ang puhunan kaysa sa benta.');
      return;
    }

    let cleanBulkQty: number | undefined;
    let cleanBulkPrice: number | undefined;
    let cleanBulkCostPrice: number | undefined;
    if (
      bulkEnabled &&
      (bulkQtyInput.trim() !== '' ||
        bulkPriceInput.trim() !== '' ||
        bulkCostInput.trim() !== '')
    ) {
      const bQty = parseFloat(bulkQtyInput);
      const bPrice = parseFloat(bulkPriceInput);
      if (!Number.isFinite(bQty) || bQty <= 0 || !Number.isFinite(bPrice) || bPrice < 0) {
        window.alert(
          'Maglagay ng tamang Dami (> 0) at Benta sa Pakyawan (≥ 0), o i-off ang Pakyawan.'
        );
        return;
      }
      if (bulkCostInput.trim() !== '') {
        const bCost = parseFloat(bulkCostInput);
        if (!Number.isFinite(bCost) || bCost < 0) {
          window.alert('Maglagay ng tamang Puhunan sa Pakyawan (≥ 0).');
          return;
        }
        if (isCostGreaterThanSell(bCost, bPrice)) {
          window.alert('Hindi pwedeng mas mataas ang puhunan sa benta ng pakyawan.');
          return;
        }
        cleanBulkCostPrice = roundNum(bCost, 2);
      }
      const regularTotal = roundNum(numPrice * bQty, 2);
      if (bPrice >= regularTotal) {
        window.alert(
          `Ang benta sa pakyawan (${formatPeso(bPrice)}) ay dapat mas mababa sa regular na presyo ng ${roundNum(bQty, 2)} ${unit} (${formatPeso(regularTotal)}).`
        );
        return;
      }
      cleanBulkQty = roundNum(bQty, 2);
      cleanBulkPrice = roundNum(bPrice, 2);
    }

    const cleanSize = sizeInput.trim().slice(0, 40);
    const cleanImageUrl = imageUrlInput.trim();

    const payload: Omit<Product, 'id'> = {
      name: cleanName,
      ...(cleanSize ? { size: cleanSize } : {}),
      ...(cleanImageUrl ? { imageUrl: cleanImageUrl } : {}),
      category,
      unit,
      price: roundNum(numPrice),
      costPrice: roundNum(numCost),
      stock: Math.max(0, roundNum(numStock, 2)),
      lowStockThreshold: Math.max(0, roundNum(numLow, 2)),
      ...(cleanBulkQty !== undefined && cleanBulkPrice !== undefined
        ? {
            bulkQty: cleanBulkQty,
            bulkPrice: cleanBulkPrice,
            ...(cleanBulkCostPrice !== undefined ? { bulkCostPrice: cleanBulkCostPrice } : {}),
          }
        : {}),
      updatedAt: Date.now(),
    };

    savingRef.current = true;
    setIsSaving(true);
    try {
      await saveProduct(uid, payload, editingProduct?.id);
      setFormOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Hindi na-save ang paninda.';
      window.alert(
        msg.includes('permission') || msg.includes('PERMISSION_DENIED')
          ? 'Walang pahintulot sa Firestore. Siguraduhing na-publish ang firestore.rules sa Firebase Console!'
          : `Hindi ma-save ang paninda: ${msg}`
      );
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (savingRef.current || !editingProduct?.id) return;
    if (!window.confirm(`Burahin ang "${editingProduct.name}" sa listahan ng stock?`)) return;
    savingRef.current = true;
    setIsSaving(true);
    try {
      await deleteProduct(uid, editingProduct.id);
      setFormOpen(false);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Hindi nabura ang paninda.');
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const openRestock = (p: Product) => {
    setRestockProduct(p);
    setRestockAmount('12');
  };

  const handleConfirmRestock = async (addQty: number) => {
    if (restockingRef.current || !restockProduct || isNaN(addQty) || addQty <= 0) return;
    restockingRef.current = true;
    setIsRestocking(true);
    try {
      await restockProductTransaction(uid, restockProduct, addQty);
      setRestockProduct(null);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Hindi nadagdagan ang stock.');
    } finally {
      restockingRef.current = false;
      setIsRestocking(false);
    }
  };

  return (
    <div className="flex flex-col pb-24">
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Summary KPI Strip */}
      <div className="px-4 pt-3 grid grid-cols-3 gap-2">
        <button
          onClick={() => setFilter('All')}
          className="bg-white border border-slate-200 rounded-2xl p-3 text-left shadow-2xs"
        >
          <div className="text-[11px] font-medium text-slate-500">Mga Paninda</div>
          <div className="text-lg font-extrabold text-slate-900 mt-0.5">{products.length}</div>
        </button>

        <button
          onClick={() => setFilter('Low')}
          className={`border rounded-2xl p-3 text-left shadow-2xs ${
            stats.lowCount + stats.outCount > 0
              ? 'bg-amber-50 border-amber-200'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="text-[11px] font-medium text-amber-800 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Paubos / Ubos
          </div>
          <div className="text-lg font-extrabold text-amber-900 mt-0.5">
            {stats.lowCount + stats.outCount}
          </div>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-3 text-left shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500">Halaga ng Stock</div>
          <div className="text-sm font-extrabold text-teal-800 mt-1 truncate">
            {formatPeso(stats.totalValue)}
          </div>
        </div>
      </div>

      {/* Search + Add Button + Filter Pills */}
      <div className="sticky top-14 z-20 bg-slate-50/95 backdrop-blur-sm pt-3 pb-2 px-4 border-b border-slate-200/80">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Maghanap ng paninda..."
              className="w-full pl-10 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            onClick={() => setScanOpen(true)}
            title="I-scan ang resibo o listahan"
            className="px-3 py-2.5 bg-teal-50 hover:bg-teal-100 border border-teal-200 active:scale-95 text-teal-800 rounded-xl text-xs font-bold flex items-center gap-1 shadow-2xs shrink-0"
          >
            <Camera className="w-4 h-4" />
            I-scan
          </button>

          <button
            onClick={openAddForm}
            className="px-3 py-2.5 bg-teal-700 hover:bg-teal-800 active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs shrink-0"
          >
            <Plus className="w-4 h-4" />
            Dagdag
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pt-2.5 pb-1">
          <button
            onClick={() => setFilter('All')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
              filter === 'All'
                ? 'bg-teal-700 text-white'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            Lahat
          </button>
          <button
            onClick={() => setFilter('Low')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
              filter === 'Low'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}
          >
            Paubos na ({stats.lowCount + stats.outCount})
          </button>
          {SARI_SARI_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                filter === cat.id
                  ? 'bg-teal-700 text-white'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stock List */}
      <div className="px-4 pt-3 space-y-2.5">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-sm">
            Walang katugmang paninda sa stock.
          </div>
        ) : (
          filteredProducts.map((p) => {
            const isOut = p.stock <= 0;
            const isLow = !isOut && p.stock <= p.lowStockThreshold;

            return (
              <div
                key={p.id}
                className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3 min-w-0">
                    <ProductAvatar
                      imageUrl={p.imageUrl}
                      category={p.category}
                      name={p.name}
                      size="md"
                      className="mt-0.5"
                    />
                    <div className="min-w-0">
                      <span className="text-[11px] text-slate-400 font-medium">
                        {getCategoryLabel(p.category)}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                        <h3 className="font-bold text-slate-900 text-sm leading-snug">
                          {p.name}
                        </h3>
                        {p.size && (
                          <span className="px-1.5 py-0.5 rounded-md bg-slate-100 border border-slate-200/80 text-slate-600 text-[10px] font-semibold">
                            {p.size}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Benta: <strong className="text-teal-800">{formatPeso(p.price)}</strong>/{p.unit}
                        {p.costPrice > 0 && (
                          <span className="ml-2 text-slate-400">
                            (Puhunan: {formatPeso(p.costPrice)})
                          </span>
                        )}
                      </div>
                      {hasValidBulkPricing(p) && (
                        <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200/80 text-[11px] font-bold text-emerald-800">
                          <Tag className="w-3 h-3 shrink-0" />
                          <span>
                            Pakyawan: {formatBulkLabel(p.bulkQty!, p.unit)} • Benta{' '}
                            {formatPeso(p.bulkPrice!)}
                            {typeof p.bulkCostPrice === 'number' && p.bulkCostPrice > 0
                              ? ` (Puhunan: ${formatPeso(p.bulkCostPrice)})`
                              : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-xl text-xs font-bold ${
                        isOut
                          ? 'bg-red-100 text-red-700'
                          : isLow
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {isOut ? 'Ubos na' : formatQty(p.stock, p.unit)}
                    </span>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Babala ≤ {p.lowStockThreshold} {p.unit}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-3 pt-2.5 border-t border-slate-100">
                  <button
                    onClick={() => openRestock(p)}
                    className="flex-1 py-2 px-3 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <PackagePlus className="w-3.5 h-3.5" />
                    Dagdagan (+)
                  </button>
                  <button
                    onClick={() => openEditForm(p)}
                    className="py-2 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    I-edit
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Quick Restock Modal */}
      {restockProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-end justify-center">
          <div className="bg-white w-full max-w-md rounded-t-3xl p-5 pb-7 shadow-2xl">
            <div className="flex items-start justify-between mb-3 gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <ProductAvatar
                  imageUrl={restockProduct.imageUrl}
                  category={restockProduct.category}
                  name={restockProduct.name}
                  size="lg"
                />
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                    Dagdag Stock (Restock)
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1 leading-snug">
                    {formatProductDisplayName(restockProduct)}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Kasalukuyang Stock:{' '}
                    <strong className="text-slate-800">
                      {formatQty(restockProduct.stock, restockProduct.unit)}
                    </strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setRestockProduct(null)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 my-3.5">
              {[
                { label: '+6', val: 6 },
                { label: '+10', val: 10 },
                { label: '+12\n(1 Dosena)', val: 12 },
                { label: '+24\n(1 Kahon)', val: 24 },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  disabled={isRestocking}
                  onClick={() => handleConfirmRestock(opt.val)}
                  className="py-2.5 px-1.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 font-bold text-xs whitespace-pre-line active:scale-95 disabled:opacity-50"
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-3.5">
              <label className="text-xs font-semibold text-slate-600 block mb-1.5">
                O ilagay ang dami ng idadagdag ({restockProduct.unit}):
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={restockAmount}
                  onChange={(e) => setRestockAmount(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 border border-slate-300 rounded-xl text-base font-bold focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <button
                  type="button"
                  disabled={isRestocking || !(parseFloat(restockAmount) > 0)}
                  onClick={() => handleConfirmRestock(parseFloat(restockAmount))}
                  className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-xl text-sm"
                >
                  {isRestocking ? 'Nagdadagdag...' : 'Idagdag'}
                </button>
              </div>
              {parseFloat(restockAmount) > 0 && (
                <p className="text-xs text-slate-500 mt-2">
                  Magiging bagong stock:{' '}
                  <strong className="text-teal-800">
                    {formatQty(
                      roundNum(restockProduct.stock + parseFloat(restockAmount), 2),
                      restockProduct.unit
                    )}
                  </strong>
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-end justify-center">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white w-full max-w-md rounded-t-3xl max-h-[92vh] overflow-y-auto p-5 pb-7 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingProduct ? 'I-edit ang Paninda' : 'Magdagdag ng Bagong Paninda'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative">
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Pangalan ng Paninda *
              </label>
              <div className="relative">
                <input
                  required
                  type="text"
                  value={name}
                  onFocus={() => {
                    if (!editingProduct) setNameDropdownOpen(true);
                  }}
                  onBlur={() => setTimeout(() => setNameDropdownOpen(false), 160)}
                  onChange={(e) => {
                    setName(e.target.value);
                    setCatalogBadge(null);
                    setOnlineResults([]);
                    setOnlineError(null);
                    if (!editingProduct) setNameDropdownOpen(true);
                  }}
                  placeholder="Mag-type ng paninda (hal. kape blanca, toyo)..."
                  className="w-full px-3.5 py-2.5 pr-9 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                {name && !editingProduct && (
                  <button
                    type="button"
                    onClick={() => {
                      setName('');
                      setCatalogBadge(null);
                      setOnlineResults([]);
                      setOnlineError(null);
                      setNameDropdownOpen(true);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Smart Dropdown: Bundled PH Catalog (only items not yet in stock) + Online Search */}
              {!editingProduct &&
                nameDropdownOpen &&
                (availableCatalogMatches.length > 0 || name.trim().length >= 3) && (
                  <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl z-40 max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {availableCatalogMatches.length > 0 && (
                      <div>
                        <div className="px-3.5 py-1.5 bg-teal-50/80 text-[10px] font-extrabold uppercase tracking-wider text-teal-900">
                          Listahan ng Sari-Sari (2026 SRP)
                        </div>
                        <div className="divide-y divide-slate-100">
                          {availableCatalogMatches.map(({ item }) => (
                            <button
                              key={item.id}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleSelectCatalogSuggestion(item, null);
                              }}
                              className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 hover:bg-teal-50/50 active:bg-teal-100/60"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <ProductAvatar
                                  imageUrl={item.imageUrl}
                                  category={item.category}
                                  name={item.name}
                                  size="sm"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-bold text-xs text-slate-900">
                                      {item.name}
                                    </span>
                                    {item.size && (
                                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                        {item.size}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-500">
                                    Puhunan {formatPeso(item.costPrice)} • SRP{' '}
                                    <strong className="text-teal-800">{formatPeso(item.srp)}</strong>/{item.unit}
                                  </div>
                                </div>
                              </div>
                              <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold shrink-0">
                                Gamitin
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {name.trim().length >= 3 && (
                      <div className="p-2.5 bg-slate-50/80 space-y-2">
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            void handleSearchOnlineCatalog();
                          }}
                          disabled={onlineSearching}
                          className="w-full py-2 px-3 rounded-xl bg-white border border-slate-200 hover:border-teal-400 text-teal-800 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          {onlineSearching ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Globe className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {onlineSearching
                              ? 'Naghahanap sa Open Food Facts...'
                              : `Maghanap sa Open Food Facts ng "${name.trim()}"`}
                          </span>
                        </button>

                        {onlineError && (
                          <p className="text-[11px] text-amber-700 text-center font-medium">
                            {onlineError}
                          </p>
                        )}

                        {onlineResults.length > 0 && (
                          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white overflow-hidden">
                            {onlineResults.map((hit) => (
                              <button
                                key={hit.code + hit.name}
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  handleSelectOnlineResult(hit);
                                }}
                                className="w-full px-3 py-2 text-left flex items-center gap-2.5 hover:bg-teal-50/50"
                              >
                                <ProductAvatar
                                  imageUrl={hit.imageUrl}
                                  category={category}
                                  name={hit.name}
                                  size="sm"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-bold text-slate-900 truncate">
                                    {hit.name}
                                  </div>
                                  {hit.size && (
                                    <div className="text-[10px] text-slate-500">{hit.size}</div>
                                  )}
                                </div>
                                <span className="text-[10px] font-bold text-teal-700 shrink-0">
                                  Gamitin
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
            </div>

            {catalogBadge && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200/80 text-[11px] font-semibold text-teal-800">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{catalogBadge}</span>
              </div>
            )}

            {/* Optional Size / Variant */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-600">
                  Sukat / Laki / Klase (Opsyonal)
                </label>
                {sizeInput && (
                  <button
                    type="button"
                    onClick={() => setSizeInput('')}
                    className="text-[11px] font-semibold text-slate-400 hover:text-slate-600"
                  >
                    Burahin
                  </button>
                )}
              </div>
              <input
                type="text"
                maxLength={40}
                value={sizeInput}
                onChange={(e) => setSizeInput(e.target.value)}
                placeholder={`Iwanang blangko kung isa lang, o hal. ${suggestedSizeChips.slice(0, 3).join(', ')}`}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pt-1.5">
                {suggestedSizeChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setSizeInput((prev) => (prev === chip ? '' : chip))}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap border transition-colors ${
                      sizeInput.toLowerCase() === chip.toLowerCase()
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Duplicate Guard Alert (No Restock inside Add modal) */}
            {duplicateProduct && (
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-950">
                    Nasa stock na ang{' '}
                    <span className="font-bold">
                      &ldquo;{formatProductDisplayName(duplicateProduct)}&rdquo;
                    </span>{' '}
                    ({formatQty(duplicateProduct.stock, duplicateProduct.unit)}). Para hindi
                    ma-doble, i-update na lang ito sa listahan ng stock o maglagay ng ibang Sukat/Size.
                  </div>
                </div>
              </div>
            )}

            <ProductImagePicker
              imageUrl={imageUrlInput}
              category={category}
              productName={name}
              onChange={setImageUrlInput}
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Kategorya
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as Exclude<StoreCategory, 'Rice'>)
                  }
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {SARI_SARI_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Yunit
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as Exclude<UnitType, 'kg'>)}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {SARI_SARI_UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Puhunan (₱ / {unit})
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  inputMode="decimal"
                  value={costPrice}
                  onChange={(e) => handleCostPriceChange(e.target.value)}
                  placeholder="Opsyonal"
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 ${
                    isCostAboveSell
                      ? 'border-red-400 bg-red-50/40 focus:ring-red-500'
                      : 'border-slate-300 focus:ring-teal-500'
                  }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Benta (₱ / {unit}) *
                </label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  inputMode="decimal"
                  value={price}
                  onChange={(e) => handleSellPriceChange(e.target.value)}
                  placeholder="0.00"
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm font-bold focus:outline-none focus:ring-2 ${
                    isCostAboveSell
                      ? 'border-red-400 bg-red-50/40 focus:ring-red-500'
                      : 'border-slate-300 focus:ring-teal-500'
                  }`}
                />
              </div>
            </div>

            {isCostAboveSell && (
              <p className="text-xs font-semibold text-red-600 -mt-1">
                Hindi pwedeng mas mataas ang puhunan kaysa sa benta.
              </p>
            )}

            {/* Profit % Selector */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Percent className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                  <span>Tubo (%) • Round Up</span>
                </div>
                {(() => {
                  const numCost = parseFloat(costPrice);
                  const numSell = parseFloat(price);
                  if (Number.isFinite(numCost) && numCost > 0 && Number.isFinite(numSell) && numSell >= numCost) {
                    const diff = roundNum(numSell - numCost, 2);
                    const pct = calculateProfitPercent(numCost, numSell);
                    return (
                      <span className="text-[11px] font-bold text-emerald-700">
                        Tubo: +{formatPeso(diff)}/{unit} (+{pct}%)
                      </span>
                    );
                  }
                  return (
                    <span className="text-[11px] text-slate-400">
                      Ilagay ang Puhunan para ma-compute
                    </span>
                  );
                })()}
              </div>

              <div className="flex items-center gap-1.5">
                {PROFIT_PERCENT_PRESETS.map((pct) => {
                  const isActive =
                    profitPercentInput.trim() !== '' && parseFloat(profitPercentInput) === pct;
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => handleProfitPercentChange(String(pct))}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors shrink-0 ${
                        isActive
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-teal-50'
                      }`}
                    >
                      +{pct}%
                    </button>
                  );
                })}
                <div className="flex items-center gap-1 ml-auto min-w-0">
                  <input
                    type="number"
                    step="1"
                    min="0"
                    inputMode="decimal"
                    value={profitPercentInput}
                    onChange={(e) => handleProfitPercentChange(e.target.value)}
                    placeholder="Iba pa"
                    aria-label="Custom tubo percent"
                    className="w-16 px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-right focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <span className="text-xs font-bold text-slate-500 shrink-0">%</span>
                </div>
              </div>
            </div>

            {/* Optional Bulk / Pakyawan (Puhunan + Benta) */}
            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-3 space-y-2.5">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      Pakyawan / Bultuhan (Opsyonal)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Presyong pakyawan kapag bumili ng tray, dosena, o kahon
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={bulkEnabled}
                  onChange={(e) => setBulkEnabled(e.target.checked)}
                  className="w-5 h-5 accent-emerald-600 rounded shrink-0"
                />
              </label>

              {bulkEnabled && (
                <div className="space-y-2 pt-1">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Dami bawat Pakyawan ({unit}) *
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="2"
                      inputMode="numeric"
                      value={bulkQtyInput}
                      onChange={(e) => setBulkQtyInput(e.target.value)}
                      placeholder="hal. 12 o 30"
                      className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        Puhunan sa Pakyawan (₱)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        inputMode="decimal"
                        value={bulkCostInput}
                        onChange={(e) => setBulkCostInput(e.target.value)}
                        placeholder={
                          parseFloat(costPrice) > 0 && parseFloat(bulkQtyInput) > 0
                            ? `hal. ${roundNum(parseFloat(costPrice) * parseFloat(bulkQtyInput), 2)}`
                            : 'Opsyonal'
                        }
                        className={`w-full px-3 py-2 bg-white border rounded-xl text-sm font-bold focus:outline-none focus:ring-2 ${
                          isBulkCostAboveSell
                            ? 'border-red-400 bg-red-50/40 focus:ring-red-500'
                            : 'border-emerald-300 focus:ring-emerald-500'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        Benta sa Pakyawan (₱) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        inputMode="decimal"
                        value={bulkPriceInput}
                        onChange={(e) => setBulkPriceInput(e.target.value)}
                        placeholder="hal. 240"
                        className={`w-full px-3 py-2 bg-white border rounded-xl text-sm font-bold focus:outline-none focus:ring-2 ${
                          isBulkCostAboveSell
                            ? 'border-red-400 bg-red-50/40 focus:ring-red-500'
                            : 'border-emerald-300 focus:ring-emerald-500'
                        }`}
                      />
                    </div>
                  </div>

                  {isBulkCostAboveSell && (
                    <p className="text-[11px] font-semibold text-red-600">
                      Hindi pwedeng mas mataas ang puhunan sa benta ng pakyawan.
                    </p>
                  )}

                  {bulkPreview && (
                    <div className="space-y-0.5">
                      {bulkPreview.regularTotal > 0 && (
                        <div
                          className={`text-[11px] font-semibold ${
                            bulkPreview.savings > 0 ? 'text-emerald-800' : 'text-amber-700'
                          }`}
                        >
                          {bulkPreview.savings > 0
                            ? `${formatPeso(bulkPreview.effectivePerUnit)}/${unit} • Tipid ng ${formatPeso(bulkPreview.savings)} kumpara sa ${bulkPreview.bQty} ${unit} na tingi (${formatPeso(bulkPreview.regularTotal)})`
                            : `Dapat mas mababa ang benta sa pakyawan kaysa sa ${formatPeso(bulkPreview.regularTotal)} (${bulkPreview.bQty} × ${formatPeso(parseFloat(price) || 0)})`}
                        </div>
                      )}
                      {bulkPreview.bulkProfit !== null && (
                        <div
                          className={`text-[11px] font-semibold ${
                            bulkPreview.bulkProfit >= 0 ? 'text-teal-800' : 'text-red-600'
                          }`}
                        >
                          Tubo sa pakyawan:{' '}
                          {bulkPreview.bulkProfit >= 0 ? '+' : '-'}
                          {formatPeso(Math.abs(bulkPreview.bulkProfit))}
                          {bulkPreview.bulkProfitPct !== null
                            ? ` (+${bulkPreview.bulkProfitPct}%)`
                            : ''}
                          {bulkPreview.costPerUnit !== null
                            ? ` • Puhunan ${formatPeso(bulkPreview.costPerUnit)}/${unit}`
                            : ' (gamit ang tinging puhunan)'}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Kasalukuyang Stock ({unit}) *
                </label>
                <input
                  required
                  type="number"
                  step="1"
                  min="0"
                  inputMode="numeric"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="hal. 12"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Babala Kapag Paubos ({unit})
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  inputMode="numeric"
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              {editingProduct && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleDeleteProduct}
                  className="px-4 py-3 rounded-xl bg-red-50 text-red-600 font-bold text-sm flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  Burahin
                </button>
              )}
              <button
                type="submit"
                disabled={isSaving || isCostAboveSell || isBulkCostAboveSell || duplicateProduct !== null}
                className="flex-1 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm shadow-sm"
              >
                {isSaving
                  ? 'Sine-save...'
                  : editingProduct
                    ? 'I-save ang Pagbabago'
                    : 'Idagdag sa Stock'}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Receipt / Log Scanner Modal */}
      {scanOpen && (
        <ReceiptRestockModal
          uid={uid}
          allProducts={allProducts}
          defaultBusiness="sari-sari"
          onClose={() => setScanOpen(false)}
          onSuccess={showToast}
        />
      )}
    </div>
  );
}
