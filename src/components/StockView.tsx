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
  formatPeso,
  formatQty,
  formatBulkLabel,
  hasValidBulkPricing,
  isCostGreaterThanSell,
  roundNum,
} from '../types';
import { saveProduct, deleteProduct, restockProductTransaction } from '../db';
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
  const [category, setCategory] = useState<Exclude<StoreCategory, 'Rice'>>('Sari-Sari');
  const [unit, setUnit] = useState<Exclude<UnitType, 'kg'>>('pc');
  const [price, setPrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [profitPercentInput, setProfitPercentInput] = useState('');
  const [stock, setStock] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [bulkEnabled, setBulkEnabled] = useState(false);
  const [bulkQtyInput, setBulkQtyInput] = useState('');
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
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (filter === 'Low' && p.stock > p.lowStockThreshold) return false;
        if (filter !== 'All' && filter !== 'Low' && p.category !== filter) return false;
        if (q && !p.name.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (filter === 'Low') return a.stock - b.stock;
        return a.name.localeCompare(b.name);
      });
  }, [products, search, filter]);

  const openAddForm = () => {
    setEditingProduct(null);
    setName('');
    setCategory('Sari-Sari');
    setUnit('pc');
    setPrice('');
    setCostPrice('');
    setProfitPercentInput('');
    setStock('');
    setLowStockThreshold('5');
    setBulkEnabled(false);
    setBulkQtyInput('');
    setBulkPriceInput('');
    setFormOpen(true);
  };

  const openEditForm = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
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

  const bulkPreview = useMemo(() => {
    if (!bulkEnabled) return null;
    const unitPrice = parseFloat(price);
    const bQty = parseFloat(bulkQtyInput);
    const bPrice = parseFloat(bulkPriceInput);
    if (!Number.isFinite(bQty) || bQty <= 0 || !Number.isFinite(bPrice) || bPrice < 0) {
      return null;
    }
    const regularTotal =
      Number.isFinite(unitPrice) && unitPrice > 0 ? roundNum(unitPrice * bQty, 2) : 0;
    const savings = regularTotal > 0 ? roundNum(regularTotal - bPrice, 2) : 0;
    const effectivePerUnit = roundNum(bPrice / bQty, 2);
    return {
      bQty: roundNum(bQty, 2),
      bPrice: roundNum(bPrice, 2),
      regularTotal,
      savings,
      effectivePerUnit,
    };
  }, [bulkEnabled, price, bulkQtyInput, bulkPriceInput]);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingRef.current) return;

    const cleanName = name.trim();
    const numPrice = parseFloat(price);
    const numCost = parseFloat(costPrice) || 0;
    const numStock = parseFloat(stock) || 0;
    const numLow = parseFloat(lowStockThreshold) || 5;

    if (!cleanName || isNaN(numPrice) || numPrice < 0) return;

    if (isCostGreaterThanSell(numCost, numPrice)) {
      window.alert('Cost price cannot be greater than selling price.');
      return;
    }

    let cleanBulkQty: number | undefined;
    let cleanBulkPrice: number | undefined;
    if (bulkEnabled && (bulkQtyInput.trim() !== '' || bulkPriceInput.trim() !== '')) {
      const bQty = parseFloat(bulkQtyInput);
      const bPrice = parseFloat(bulkPriceInput);
      if (!Number.isFinite(bQty) || bQty <= 0 || !Number.isFinite(bPrice) || bPrice < 0) {
        window.alert('Please enter a valid Bulk Qty (> 0) and Bulk Price (≥ 0), or turn off Bulk Price.');
        return;
      }
      const regularTotal = roundNum(numPrice * bQty, 2);
      if (bPrice >= regularTotal) {
        window.alert(
          `Bulk price (${formatPeso(bPrice)}) must be lower than the regular price for ${roundNum(bQty, 2)} ${unit} (${formatPeso(regularTotal)}).`
        );
        return;
      }
      cleanBulkQty = roundNum(bQty, 2);
      cleanBulkPrice = roundNum(bPrice, 2);
    }

    const payload: Omit<Product, 'id'> = {
      name: cleanName,
      category,
      unit,
      price: roundNum(numPrice),
      costPrice: roundNum(numCost),
      stock: Math.max(0, roundNum(numStock, 2)),
      lowStockThreshold: Math.max(0, roundNum(numLow, 2)),
      ...(cleanBulkQty !== undefined && cleanBulkPrice !== undefined
        ? { bulkQty: cleanBulkQty, bulkPrice: cleanBulkPrice }
        : {}),
      updatedAt: Date.now(),
    };

    savingRef.current = true;
    setIsSaving(true);
    try {
      await saveProduct(uid, payload, editingProduct?.id);
      setFormOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save item.';
      window.alert(
        msg.includes('permission') || msg.includes('PERMISSION_DENIED')
          ? 'Permission denied by Firestore. Make sure you published firestore.rules in Firebase Console!'
          : `Could not save item: ${msg}`
      );
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (savingRef.current || !editingProduct?.id) return;
    if (!window.confirm(`Delete "${editingProduct.name}" from inventory?`)) return;
    savingRef.current = true;
    setIsSaving(true);
    try {
      await deleteProduct(uid, editingProduct.id);
      setFormOpen(false);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to delete item.');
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
      window.alert(err instanceof Error ? err.message : 'Failed to restock item.');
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
          <div className="text-[11px] font-medium text-slate-500">Sari-Sari Items</div>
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
            <AlertTriangle className="w-3 h-3" /> Low / Out
          </div>
          <div className="text-lg font-extrabold text-amber-900 mt-0.5">
            {stats.lowCount + stats.outCount}
          </div>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-3 text-left shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500">Stock Value</div>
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
              placeholder="Search sari-sari stock..."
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
            title="Scan receipt or paper log"
            className="px-3 py-2.5 bg-teal-50 hover:bg-teal-100 border border-teal-200 active:scale-95 text-teal-800 rounded-xl text-xs font-bold flex items-center gap-1 shadow-2xs shrink-0"
          >
            <Camera className="w-4 h-4" />
            Scan
          </button>

          <button
            onClick={openAddForm}
            className="px-3 py-2.5 bg-teal-700 hover:bg-teal-800 active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add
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
            All
          </button>
          <button
            onClick={() => setFilter('Low')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
              filter === 'Low'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}
          >
            Low Stock ({stats.lowCount + stats.outCount})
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
            No matching sari-sari items in stock.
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
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-400 font-medium">
                      {p.category}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm mt-0.5 leading-snug">
                      {p.name}
                    </h3>
                    <div className="text-xs text-slate-500 mt-1">
                      Sell: <strong className="text-teal-800">{formatPeso(p.price)}</strong>/{p.unit}
                      {p.costPrice > 0 && (
                        <span className="ml-2 text-slate-400">
                          (Cost: {formatPeso(p.costPrice)})
                        </span>
                      )}
                    </div>
                    {hasValidBulkPricing(p) && (
                      <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200/80 text-[11px] font-bold text-emerald-800">
                        <Tag className="w-3 h-3 shrink-0" />
                        <span>
                          Bulk: {formatBulkLabel(p.bulkQty!, p.unit)} = {formatPeso(p.bulkPrice!)}
                        </span>
                      </div>
                    )}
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
                      {isOut ? 'Out of Stock' : formatQty(p.stock, p.unit)}
                    </span>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Alert ≤ {p.lowStockThreshold} {p.unit}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-3 pt-2.5 border-t border-slate-100">
                  <button
                    onClick={() => openRestock(p)}
                    className="flex-1 py-2 px-3 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <PackagePlus className="w-3.5 h-3.5" />
                    Restock (+)
                  </button>
                  <button
                    onClick={() => openEditForm(p)}
                    className="py-2 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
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
            <div className="flex items-start justify-between mb-3">
              <div>
                <span className="text-[11px] font-bold uppercase text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                  Add Stock (Restock)
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  {restockProduct.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Current Stock:{' '}
                  <strong className="text-slate-800">
                    {formatQty(restockProduct.stock, restockProduct.unit)}
                  </strong>
                </p>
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
                { label: '+12\n(1 Doz)', val: 12 },
                { label: '+24\n(1 Case)', val: 24 },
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
                Custom quantity to add ({restockProduct.unit}):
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
                  {isRestocking ? 'Adding...' : 'Add Stock'}
                </button>
              </div>
              {parseFloat(restockAmount) > 0 && (
                <p className="text-xs text-slate-500 mt-2">
                  New stock will be:{' '}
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
                {editingProduct ? 'Edit Sari-Sari Item' : 'Add Sari-Sari Item'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Product Name *
              </label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Coke Mismo, Lucky Me Canton"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Category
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
                  Unit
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
                  Cost Price (₱ / {unit})
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  inputMode="decimal"
                  value={costPrice}
                  onChange={(e) => handleCostPriceChange(e.target.value)}
                  placeholder="Optional"
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 ${
                    isCostAboveSell
                      ? 'border-red-400 bg-red-50/40 focus:ring-red-500'
                      : 'border-slate-300 focus:ring-teal-500'
                  }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Selling Price (₱ / {unit}) *
                </label>
                <input
                  required
                  type="number"
                  step="0.25"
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
                Cost price cannot be greater than selling price.
              </p>
            )}

            {/* Profit % Selector */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Percent className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                  <span>Profit Markup (%)</span>
                </div>
                {(() => {
                  const numCost = parseFloat(costPrice);
                  const numSell = parseFloat(price);
                  if (Number.isFinite(numCost) && numCost > 0 && Number.isFinite(numSell) && numSell >= numCost) {
                    const diff = roundNum(numSell - numCost, 2);
                    const pct = calculateProfitPercent(numCost, numSell);
                    return (
                      <span className="text-[11px] font-bold text-emerald-700">
                        Profit: +{formatPeso(diff)}/{unit} (+{pct}%)
                      </span>
                    );
                  }
                  return (
                    <span className="text-[11px] text-slate-400">
                      Enter Cost Price to auto-compute
                    </span>
                  );
                })()}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {PROFIT_PERCENT_PRESETS.map((pct) => {
                  const isActive =
                    profitPercentInput.trim() !== '' && parseFloat(profitPercentInput) === pct;
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => handleProfitPercentChange(String(pct))}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        isActive
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-teal-50'
                      }`}
                    >
                      +{pct}%
                    </button>
                  );
                })}
                <div className="flex items-center gap-1 ml-auto">
                  <input
                    type="number"
                    step="1"
                    min="0"
                    inputMode="decimal"
                    value={profitPercentInput}
                    onChange={(e) => handleProfitPercentChange(e.target.value)}
                    placeholder="Custom"
                    aria-label="Custom profit percent"
                    className="w-20 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-right focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <span className="text-xs font-bold text-slate-500">%</span>
                </div>
              </div>
            </div>

            {/* Optional Bulk / Wholesale Price */}
            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-3 space-y-2.5">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      Bulk / Wholesale Price (Optional)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Lower price when buying a tray, dozen, or pack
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
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        Bulk Qty ({unit})
                      </label>
                      <input
                        type="number"
                        step="1"
                        min="2"
                        inputMode="numeric"
                        value={bulkQtyInput}
                        onChange={(e) => setBulkQtyInput(e.target.value)}
                        placeholder="e.g. 12 or 30"
                        className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        Bulk Total Price (₱)
                      </label>
                      <input
                        type="number"
                        step="0.25"
                        min="0"
                        inputMode="decimal"
                        value={bulkPriceInput}
                        onChange={(e) => setBulkPriceInput(e.target.value)}
                        placeholder="e.g. 240"
                        className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  {bulkPreview && bulkPreview.regularTotal > 0 && (
                    <div
                      className={`text-[11px] font-semibold ${
                        bulkPreview.savings > 0 ? 'text-emerald-800' : 'text-amber-700'
                      }`}
                    >
                      {bulkPreview.savings > 0
                        ? `${formatPeso(bulkPreview.effectivePerUnit)}/${unit} • Saves ${formatPeso(bulkPreview.savings)} vs ${bulkPreview.bQty} ${unit} retail (${formatPeso(bulkPreview.regularTotal)})`
                        : `Bulk price must be lower than ${formatPeso(bulkPreview.regularTotal)} (${bulkPreview.bQty} × ${formatPeso(parseFloat(price) || 0)})`}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Current Stock ({unit}) *
                </label>
                <input
                  required
                  type="number"
                  step="1"
                  min="0"
                  inputMode="numeric"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="e.g. 12"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Low Stock Alert ({unit})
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
                  Delete
                </button>
              )}
              <button
                type="submit"
                disabled={isSaving || isCostAboveSell}
                className="flex-1 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm shadow-sm"
              >
                {isSaving
                  ? 'Saving...'
                  : editingProduct
                    ? 'Save Changes'
                    : 'Add to Inventory'}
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
