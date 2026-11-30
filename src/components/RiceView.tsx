import { useState, useMemo, useRef } from 'react';
import {
  Wheat,
  Search,
  Plus,
  Trash2,
  X,
  CheckCircle2,
  PackagePlus,
  Edit3,
  AlertTriangle,
  Camera,
  Tag,
  Percent,
} from 'lucide-react';
import {
  type Product,
  KG_PER_SACK,
  PROFIT_PERCENT_PRESETS,
  calculateProfitPercent,
  calculateSellPriceFromProfitPercent,
  findDuplicateProduct,
  getProductIdentityKey,
  normalizeTextKey,
  splitRiceKg,
  formatRiceStock,
  formatBulkLabel,
  formatPeso,
  hasValidBulkPricing,
  isCostGreaterThanSell,
  roundNum,
} from '../types';
import {
  saveProduct,
  deleteProduct,
  restockProductTransaction,
} from '../db';
import {
  RICE_CATALOG_SUGGESTIONS,
  type RiceCatalogSuggestion,
} from '../data/sariSariCatalog';
import { ProductAvatar } from './ProductAvatar';
import { ProductImagePicker } from './ProductImagePicker';
import { ReceiptRestockModal } from './ReceiptRestockModal';

interface RiceViewProps {
  uid: string;
  riceProducts: Product[];
  allProducts: Product[];
}

export function RiceView({ uid, riceProducts, allProducts }: RiceViewProps) {
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [scanOpen, setScanOpen] = useState(false);

  // Restock modal state (Sacks + Extra kg together)
  const [restockProduct, setRestockProduct] = useState<Product | null>(null);
  const [restockSacksInput, setRestockSacksInput] = useState('0');
  const [restockExtraKgInput, setRestockExtraKgInput] = useState('0');
  const [isRestocking, setIsRestocking] = useState(false);
  const restockingRef = useRef(false);

  // Add / Edit Rice modal state (Sacks + Extra kg together, Low alert in sacks)
  const [formOpen, setFormOpen] = useState(false);
  const [editingRice, setEditingRice] = useState<Product | null>(null);
  const [name, setName] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [nameDropdownOpen, setNameDropdownOpen] = useState(false);
  const [price, setPrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [profitPercentInput, setProfitPercentInput] = useState('');
  const [stockSacksInput, setStockSacksInput] = useState('1');
  const [stockExtraKgInput, setStockExtraKgInput] = useState('0');
  const [lowAlertSacksInput, setLowAlertSacksInput] = useState('2');
  const [bulkEnabled, setBulkEnabled] = useState(false);
  const [bulkQtyInput, setBulkQtyInput] = useState(String(KG_PER_SACK));
  const [bulkCostInput, setBulkCostInput] = useState('');
  const [bulkPriceInput, setBulkPriceInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filteredRice = useMemo(() => {
    const q = normalizeTextKey(search);
    return riceProducts.filter((p) => !q || normalizeTextKey(p.name).includes(q));
  }, [riceProducts, search]);

  const riceSuggestions = useMemo(() => {
    if (editingRice) return { existing: [] as Product[], catalog: [] as RiceCatalogSuggestion[] };
    const q = normalizeTextKey(name);
    const existing = riceProducts.filter(
      (p) => !q || normalizeTextKey(p.name).includes(q)
    );
    const existingKeys = new Set(
      riceProducts.map((p) => getProductIdentityKey(p.name, p.size))
    );
    const catalog = RICE_CATALOG_SUGGESTIONS.filter((item) => {
      if (existingKeys.has(getProductIdentityKey(item.name))) return false;
      if (!q) return true;
      return (
        normalizeTextKey(item.name).includes(q) ||
        item.aliases.some((a) => normalizeTextKey(a).includes(q))
      );
    }).slice(0, 6);
    return { existing: existing.slice(0, 5), catalog };
  }, [editingRice, name, riceProducts]);

  const duplicateRice = useMemo(
    () => findDuplicateProduct(riceProducts, name, editingRice?.size, editingRice?.id),
    [riceProducts, name, editingRice?.size, editingRice?.id]
  );

  const stats = useMemo(() => {
    let totalKg = 0;
    let lowOrOut = 0;
    let totalValue = 0;
    for (const p of riceProducts) {
      totalKg += p.stock;
      if (p.stock <= p.lowStockThreshold) lowOrOut++;
      totalValue += p.stock * p.price;
    }
    return {
      totalKg: roundNum(totalKg, 2),
      lowOrOut,
      totalValue: roundNum(totalValue),
    };
  }, [riceProducts]);

  const openAddRice = () => {
    setEditingRice(null);
    setName('');
    setImageUrlInput('');
    setNameDropdownOpen(false);
    setPrice('');
    setCostPrice('');
    setProfitPercentInput('');
    setStockSacksInput('1');
    setStockExtraKgInput('0');
    setLowAlertSacksInput('2');
    setBulkEnabled(false);
    setBulkQtyInput(String(KG_PER_SACK));
    setBulkCostInput('');
    setBulkPriceInput('');
    setFormOpen(true);
  };

  const openEditRice = (p: Product) => {
    setEditingRice(p);
    setName(p.name);
    setImageUrlInput(p.imageUrl ?? '');
    setNameDropdownOpen(false);
    setPrice(String(p.price));
    setCostPrice(p.costPrice ? String(p.costPrice) : '');
    const initialPct =
      p.costPrice > 0 && p.price >= p.costPrice
        ? calculateProfitPercent(p.costPrice, p.price)
        : null;
    setProfitPercentInput(initialPct !== null ? String(initialPct) : '');
    const { sacks, extraKg } = splitRiceKg(p.stock);
    setStockSacksInput(String(sacks));
    setStockExtraKgInput(String(extraKg));
    setLowAlertSacksInput(String(roundNum(p.lowStockThreshold / KG_PER_SACK, 2)));
    const hasBulk =
      typeof p.bulkQty === 'number' &&
      p.bulkQty > 0 &&
      typeof p.bulkPrice === 'number' &&
      p.bulkPrice >= 0;
    setBulkEnabled(hasBulk);
    setBulkQtyInput(hasBulk ? String(p.bulkQty) : String(KG_PER_SACK));
    setBulkCostInput(
      hasBulk && typeof p.bulkCostPrice === 'number' && p.bulkCostPrice >= 0
        ? String(p.bulkCostPrice)
        : ''
    );
    setBulkPriceInput(hasBulk ? String(p.bulkPrice) : '');
    setFormOpen(true);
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

  const computedFormKg = roundNum(
    Math.max(0, parseFloat(stockSacksInput) || 0) * KG_PER_SACK +
      Math.max(0, parseFloat(stockExtraKgInput) || 0),
    2
  );

  const computedLowAlertKg = roundNum(
    Math.max(0, parseFloat(lowAlertSacksInput) || 0) * KG_PER_SACK,
    2
  );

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
    const effectivePerKg = roundNum(bPrice / bQty, 2);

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
    const costPerKg = hasExplicitBulkCost ? roundNum(bCostRaw / bQty, 2) : null;

    return {
      bQty: roundNum(bQty, 2),
      bPrice: roundNum(bPrice, 2),
      regularTotal,
      savings,
      effectivePerKg,
      effectiveBulkCost,
      bulkProfit,
      bulkProfitPct,
      costPerKg,
    };
  }, [bulkEnabled, price, costPrice, bulkQtyInput, bulkCostInput, bulkPriceInput]);

  const handleSaveRice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingRef.current) return;

    const cleanName = name.trim();
    const numPrice = parseFloat(price);
    const numCost = parseFloat(costPrice) || 0;

    if (!cleanName || isNaN(numPrice) || numPrice < 0) return;

    const existingDup = findDuplicateProduct(
      riceProducts,
      cleanName,
      editingRice?.size,
      editingRice?.id
    );
    if (existingDup) {
      window.alert(
        `Nasa stock na ang "${existingDup.name}". I-update na lang ito sa listahan ng bigas.`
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
          'Maglagay ng tamang Dami (kg > 0) at Benta sa Sako (≥ 0), o i-off ang Presyong Sako.'
        );
        return;
      }
      if (bulkCostInput.trim() !== '') {
        const bCost = parseFloat(bulkCostInput);
        if (!Number.isFinite(bCost) || bCost < 0) {
          window.alert('Maglagay ng tamang Puhunan sa Sako (≥ 0).');
          return;
        }
        if (isCostGreaterThanSell(bCost, bPrice)) {
          window.alert('Hindi pwedeng mas mataas ang puhunan sa benta ng sako.');
          return;
        }
        cleanBulkCostPrice = roundNum(bCost, 2);
      }
      const regularTotal = roundNum(numPrice * bQty, 2);
      if (bPrice >= regularTotal) {
        window.alert(
          `Ang presyo sa sako (${formatPeso(bPrice)}) ay dapat mas mababa sa regular na presyo ng ${roundNum(bQty, 2)} kg (${formatPeso(regularTotal)}).`
        );
        return;
      }
      cleanBulkQty = roundNum(bQty, 2);
      cleanBulkPrice = roundNum(bPrice, 2);
    }

    const cleanImageUrl = imageUrlInput.trim();
    const payload: Omit<Product, 'id'> = {
      name: cleanName,
      ...(editingRice?.size ? { size: editingRice.size } : {}),
      ...(cleanImageUrl ? { imageUrl: cleanImageUrl } : {}),
      category: 'Rice',
      unit: 'kg',
      price: roundNum(numPrice),
      costPrice: roundNum(numCost),
      stock: computedFormKg,
      lowStockThreshold: computedLowAlertKg,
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
      await saveProduct(uid, payload, editingRice?.id);
      setFormOpen(false);
      showToast(editingRice ? 'Na-update na ang klase ng bigas!' : 'Naidagdag na ang bagong bigas!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Hindi na-save ang bigas.';
      window.alert(
        msg.includes('permission') || msg.includes('PERMISSION_DENIED')
          ? 'Walang pahintulot sa Firestore. Siguraduhing na-publish ang firestore.rules sa Firebase Console!'
          : `Hindi ma-save ang bigas: ${msg}`
      );
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const handleDeleteRice = async () => {
    if (savingRef.current || !editingRice?.id) return;
    if (!window.confirm(`Burahin ang "${editingRice.name}" sa stock ng bigas?`)) return;
    savingRef.current = true;
    setIsSaving(true);
    try {
      await deleteProduct(uid, editingRice.id);
      setFormOpen(false);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Hindi nabura ang bigas.');
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const openRestock = (rice: Product) => {
    setRestockProduct(rice);
    setRestockSacksInput('0');
    setRestockExtraKgInput('0');
  };

  const computedRestockKg = roundNum(
    Math.max(0, parseFloat(restockSacksInput) || 0) * KG_PER_SACK +
      Math.max(0, parseFloat(restockExtraKgInput) || 0),
    2
  );

  const handleConfirmRestock = async (addKg: number) => {
    if (restockingRef.current || !restockProduct || isNaN(addKg) || addKg <= 0) return;
    restockingRef.current = true;
    setIsRestocking(true);
    try {
      await restockProductTransaction(uid, restockProduct, addKg);
      showToast(`Nadagdagan ng +${formatRiceStock(addKg)} ang ${restockProduct.name}`);
      setRestockProduct(null);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Hindi nadagdagan ang stock ng bigas.');
    } finally {
      restockingRef.current = false;
      setIsRestocking(false);
    }
  };

  return (
    <div className="flex flex-col pb-24">
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Search + Add Rice Sticky Bar */}
      <div className="sticky top-14 z-20 bg-amber-50/95 backdrop-blur-sm px-4 py-3 border-b border-amber-200/80">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-amber-600/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Maghanap ng bigas (hal. Dinorado)..."
              className="w-full pl-10 pr-8 py-2.5 bg-white border border-amber-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600"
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
            className="px-3 py-2.5 bg-white hover:bg-amber-100 border border-amber-300 active:scale-95 text-amber-900 rounded-xl text-xs font-bold flex items-center gap-1 shadow-2xs shrink-0"
          >
            <Camera className="w-4 h-4" />
            I-scan
          </button>
          <button
            onClick={openAddRice}
            className="px-3 py-2.5 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs shrink-0"
          >
            <Plus className="w-4 h-4" />
            Dagdag Bigas
          </button>
        </div>
      </div>

      {/* RICE STOCK BODY */}
      <div className="px-4 pt-3 space-y-3">
        {/* KPI Strip */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white border border-amber-200/80 rounded-2xl p-3">
            <div className="text-[11px] font-medium text-slate-500">Kabuuang Bigas</div>
            <div className="text-sm font-extrabold text-amber-900 mt-0.5 leading-snug">
              {formatRiceStock(stats.totalKg)}
            </div>
            <div className="text-[10px] text-amber-700 font-semibold mt-0.5">
              {stats.totalKg} kg lahat
            </div>
          </div>

          <div
            className={`border rounded-2xl p-3 ${
              stats.lowOrOut > 0
                ? 'bg-orange-50 border-orange-200'
                : 'bg-white border-amber-200/80'
            }`}
          >
            <div className="text-[11px] font-medium text-orange-800 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Paubos / Ubos
            </div>
            <div className="text-lg font-extrabold text-orange-900 mt-0.5">
              {stats.lowOrOut}
            </div>
          </div>

          <div className="bg-white border border-amber-200/80 rounded-2xl p-3">
            <div className="text-[11px] font-medium text-slate-500">Halaga ng Stock</div>
            <div className="text-sm font-extrabold text-amber-800 mt-1 truncate">
              {formatPeso(stats.totalValue)}
            </div>
          </div>
        </div>

        {/* Rice Stock List */}
        {filteredRice.length === 0 ? (
          <div className="text-center py-14 text-slate-500">
            <Wheat className="w-10 h-10 mx-auto mb-2 text-amber-300" />
            <p className="text-sm font-medium">Walang nahanap na klase ng bigas</p>
            <button
              onClick={openAddRice}
              className="mt-3 px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold"
            >
              + Magdagdag ng Bigas
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredRice.map((rice) => {
              const isOut = rice.stock <= 0;
              const isLow = !isOut && rice.stock <= rice.lowStockThreshold;
              const alertSacks = roundNum(rice.lowStockThreshold / KG_PER_SACK, 2);

              return (
                <div
                  key={rice.id}
                  className="bg-white border border-amber-200/80 rounded-2xl p-3.5 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                      <ProductAvatar
                        imageUrl={rice.imageUrl}
                        category="Rice"
                        name={rice.name}
                        size="md"
                        className="mt-0.5"
                      />
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-900 text-sm">{rice.name}</h3>
                        <div className="text-xs text-slate-500 mt-1">
                          Benta: <strong className="text-amber-800">{formatPeso(rice.price)}</strong>/kg
                          {rice.costPrice > 0 && (
                            <span className="ml-2 text-slate-400">
                              (Puhunan: {formatPeso(rice.costPrice)})
                            </span>
                          )}
                        </div>
                        {hasValidBulkPricing(rice) && (
                          <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200/80 text-[11px] font-bold text-emerald-800">
                            <Tag className="w-3 h-3 shrink-0" />
                            <span>
                              Pakyawan: {formatBulkLabel(rice.bulkQty!, 'kg')} • Benta{' '}
                              {formatPeso(rice.bulkPrice!)}
                              {typeof rice.bulkCostPrice === 'number' && rice.bulkCostPrice > 0
                                ? ` (Puhunan: ${formatPeso(rice.bulkCostPrice)})`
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
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {isOut ? 'Ubos na' : formatRiceStock(rice.stock)}
                      </span>
                      <div className="text-[10px] text-slate-400 mt-1">
                        Babala ≤ {alertSacks} sako
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-3 pt-2.5 border-t border-slate-100">
                    <button
                      onClick={() => openRestock(rice)}
                      className="flex-1 py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <PackagePlus className="w-3.5 h-3.5" />
                      Dagdagan (+)
                    </button>
                    <button
                      onClick={() => openEditRice(rice)}
                      className="py-2 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      I-edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Rice Restock Modal (Sacks + Extra kg at the same time) */}
      {restockProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-end justify-center">
          <div className="bg-white w-full max-w-md rounded-t-3xl p-5 pb-7 shadow-2xl space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <ProductAvatar
                  imageUrl={restockProduct.imageUrl}
                  category="Rice"
                  name={restockProduct.name}
                  size="lg"
                />
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                    Dagdag Stock ng Bigas
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1 leading-snug">
                    {restockProduct.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Kasalukuyang Stock:{' '}
                    <strong className="text-slate-800">
                      {formatRiceStock(restockProduct.stock)}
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

            {/* Quick Tap Sack Buttons */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: '+1 Sako\n(25 kg)', kg: 25 },
                { label: '+2 Sako\n(50 kg)', kg: 50 },
                { label: '+3 Sako\n(75 kg)', kg: 75 },
                { label: '+5 Sako\n(125 kg)', kg: 125 },
              ].map((opt) => (
                <button
                  key={opt.kg}
                  type="button"
                  disabled={isRestocking}
                  onClick={() => handleConfirmRestock(opt.kg)}
                  className="py-2.5 px-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 font-bold text-xs whitespace-pre-line active:scale-95 disabled:opacity-50"
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Combined Sacks + Extra kg inputs */}
            <div className="border-t border-slate-100 pt-3.5 space-y-2.5">
              <div className="text-xs font-semibold text-slate-600">
                O ilagay ang sako + dagdag na kilo:
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                    Dagdag na Sako (25 kg)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    inputMode="numeric"
                    value={restockSacksInput}
                    onChange={(e) => setRestockSacksInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-base font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                    + Dagdag na kg
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    min="0"
                    inputMode="decimal"
                    value={restockExtraKgInput}
                    onChange={(e) => setRestockExtraKgInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-base font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {computedRestockKg > 0 && (
                <p className="text-xs text-slate-500">
                  Magdadagdag ng <strong className="text-amber-800">+{formatRiceStock(computedRestockKg)}</strong>{' '}
                  → Bagong stock:{' '}
                  <strong className="text-slate-900">
                    {formatRiceStock(roundNum(restockProduct.stock + computedRestockKg, 2))}
                  </strong>
                </p>
              )}

              <button
                type="button"
                disabled={computedRestockKg <= 0 || isRestocking}
                onClick={() => handleConfirmRestock(computedRestockKg)}
                className="w-full py-3 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-xl text-sm"
              >
                {isRestocking ? 'Nagdadagdag...' : 'Idagdag sa Stock'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Rice Modal (Sacks + Extra kg together, Low alert in Sacks) */}
      {formOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-end justify-center">
          <form
            onSubmit={handleSaveRice}
            className="bg-white w-full max-w-md rounded-t-3xl max-h-[92vh] overflow-y-auto p-5 pb-7 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingRice ? 'I-edit ang Klase ng Bigas' : 'Magdagdag ng Klase ng Bigas'}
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
                Pangalan ng Bigas *
              </label>
              <input
                required
                type="text"
                value={name}
                onFocus={() => {
                  if (!editingRice) setNameDropdownOpen(true);
                }}
                onBlur={() => setTimeout(() => setNameDropdownOpen(false), 160)}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editingRice) setNameDropdownOpen(true);
                }}
                placeholder="hal. Dinorado, Sinandomeng, Ganador"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />

              {!editingRice &&
                nameDropdownOpen &&
                riceSuggestions.catalog.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl z-40 max-h-64 overflow-y-auto divide-y divide-slate-100">
                    <div>
                      <div className="px-3.5 py-1.5 bg-slate-50 text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
                        Karaniwang Klase ng Bigas (Halimbawang Presyo)
                      </div>
                      <div className="divide-y divide-slate-100">
                        {riceSuggestions.catalog.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setName(item.name);
                              setCostPrice(String(item.costPrice));
                              setPrice(String(item.srp));
                              const pct = calculateProfitPercent(item.costPrice, item.srp);
                              setProfitPercentInput(pct !== null ? String(pct) : '');
                              setNameDropdownOpen(false);
                            }}
                            className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 hover:bg-amber-50/50"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 truncate">
                                {item.name}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                Puhunan {formatPeso(item.costPrice)}/kg • SRP{' '}
                                <strong className="text-amber-800">{formatPeso(item.srp)}</strong>/kg
                              </div>
                            </div>
                            <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold shrink-0">
                              Gamitin
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
            </div>

            {duplicateRice && (
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-950">
                    Nasa stock na ang <span className="font-bold">&ldquo;{duplicateRice.name}&rdquo;</span>{' '}
                    ({formatRiceStock(duplicateRice.stock)}). Para hindi ma-doble, i-update na lang
                    ito sa listahan ng bigas.
                  </div>
                </div>
              </div>
            )}

            <ProductImagePicker
              imageUrl={imageUrlInput}
              category="Rice"
              productName={name}
              onChange={setImageUrlInput}
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Puhunan (₱ / kg)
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
                      : 'border-slate-300 focus:ring-amber-500'
                  }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Benta (₱ / kg) *
                </label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  inputMode="decimal"
                  value={price}
                  onChange={(e) => handleSellPriceChange(e.target.value)}
                  placeholder="hal. 58"
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm font-bold focus:outline-none focus:ring-2 ${
                    isCostAboveSell
                      ? 'border-red-400 bg-red-50/40 focus:ring-red-500'
                      : 'border-slate-300 focus:ring-amber-500'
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
                  <Percent className="w-3.5 h-3.5 text-amber-700 shrink-0" />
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
                        Tubo: +{formatPeso(diff)}/kg (+{pct}%)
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
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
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
                    className="w-16 px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-right focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <span className="text-xs font-bold text-slate-500 shrink-0">%</span>
                </div>
              </div>
            </div>

            {/* Optional Bulk / Sack Price (Puhunan + Benta) */}
            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-3 space-y-2.5">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      Pakyawan / Presyong Sako (Opsyonal)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Mas murang benta kapag isang sako (25 kg) ang binili
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={bulkEnabled}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setBulkEnabled(checked);
                    if (checked && !bulkQtyInput) {
                      setBulkQtyInput(String(KG_PER_SACK));
                    }
                  }}
                  className="w-5 h-5 accent-emerald-600 rounded shrink-0"
                />
              </label>

              {bulkEnabled && (
                <div className="space-y-2 pt-1">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Dami bawat Pakyawan (kg) *
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      inputMode="decimal"
                      value={bulkQtyInput}
                      onChange={(e) => setBulkQtyInput(e.target.value)}
                      placeholder={String(KG_PER_SACK)}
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
                        placeholder="hal. 1450"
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
                      Hindi pwedeng mas mataas ang puhunan sa benta ng sako.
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
                            ? `${formatPeso(bulkPreview.effectivePerKg)}/kg • Tipid ng ${formatPeso(bulkPreview.savings)} kumpara sa ${bulkPreview.bQty} kg na tingi (${formatPeso(bulkPreview.regularTotal)})`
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
                          {bulkPreview.costPerKg !== null
                            ? ` • Puhunan ${formatPeso(bulkPreview.costPerKg)}/kg`
                            : ' (gamit ang tinging puhunan)'}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Combined Sacks + Extra kg Current Stock */}
            <div className="space-y-2 bg-amber-50/60 p-3 rounded-2xl border border-amber-200/70">
              <div className="text-xs font-semibold text-slate-700">
                Kasalukuyang Stock (Sako + Dagdag na kg) *
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                    Bilang ng Sako (25 kg)
                  </label>
                  <input
                    required
                    type="number"
                    step="1"
                    min="0"
                    inputMode="numeric"
                    value={stockSacksInput}
                    onChange={(e) => setStockSacksInput(e.target.value)}
                    placeholder="hal. 2"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                    + Dagdag na kg
                  </label>
                  <input
                    required
                    type="number"
                    step="0.25"
                    min="0"
                    inputMode="decimal"
                    value={stockExtraKgInput}
                    onChange={(e) => setStockExtraKgInput(e.target.value)}
                    placeholder="hal. 21"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="text-[11px] text-amber-800 font-semibold">
                Kabuuang stock: {computedFormKg} kg
              </div>
            </div>

            {/* Low Stock Alert in Sacks */}
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Babala Kapag Paubos (sako)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  inputMode="decimal"
                  value={lowAlertSacksInput}
                  onChange={(e) => setLowAlertSacksInput(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <span className="text-xs font-semibold text-slate-500 shrink-0">
                  = {computedLowAlertKg} kg
                </span>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              {editingRice && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleDeleteRice}
                  className="px-4 py-3 rounded-xl bg-red-50 text-red-600 font-bold text-sm flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  Burahin
                </button>
              )}
              <button
                type="submit"
                disabled={isSaving || isCostAboveSell || isBulkCostAboveSell || duplicateRice !== null}
                className="flex-1 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm shadow-sm"
              >
                {isSaving
                  ? 'Sine-save...'
                  : editingRice
                    ? 'I-save ang Pagbabago'
                    : 'Idagdag ang Bigas'}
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
          defaultBusiness="rice"
          onClose={() => setScanOpen(false)}
          onSuccess={showToast}
        />
      )}
    </div>
  );
}
