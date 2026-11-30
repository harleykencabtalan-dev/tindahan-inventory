import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  X,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  RotateCw,
  FileText,
  Eye,
  EyeOff,
  Percent,
} from 'lucide-react';
import { auth } from '../firebase';
import { applyReceiptRestockBatch } from '../db';
import {
  type Product,
  type StoreCategory,
  type UnitType,
  KG_PER_SACK,
  PROFIT_PERCENT_PRESETS,
  SARI_SARI_CATEGORIES,
  SARI_SARI_UNITS,
  calculateProfitPercent,
  calculateSellPriceFromProfitPercent,
  findDuplicateProduct,
  formatPeso,
  formatProductDisplayName,
  formatRiceStock,
  getProductIdentityKey,
  isCostGreaterThanSell,
  roundNum,
} from '../types';
import { ProductAvatar } from './ProductAvatar';
import {
  type ReviewReceiptItem,
  type ConfirmedReceiptItem,
  type RotationDegrees,
  computeReviewTotals,
  scanReceiptWithAI,
} from '../utils/receiptScanner';

interface ReceiptRestockModalProps {
  uid: string;
  allProducts: Product[];
  defaultBusiness?: 'sari-sari' | 'rice';
  onClose: () => void;
  onSuccess: (message: string) => void;
}

const ALL_CATEGORIES: { id: StoreCategory; label: string }[] = [
  { id: 'Rice', label: 'Bigas' },
  ...SARI_SARI_CATEGORIES,
];

const ALL_UNITS: { id: UnitType; label: string }[] = [
  { id: 'kg', label: 'kg (kilo — Bigas)' },
  ...SARI_SARI_UNITS,
];

export function ReceiptRestockModal({
  uid,
  allProducts,
  defaultBusiness = 'sari-sari',
  onClose,
  onSuccess,
}: ReceiptRestockModalProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const applyingRef = useRef(false);

  const [step, setStep] = useState<'upload' | 'preview' | 'review'>('upload');
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewFileName, setPreviewFileName] = useState<string | null>(null);
  const [isLandscape, setIsLandscape] = useState(false);
  const [rotation, setRotation] = useState<RotationDegrees>(0);
  const [showPhotoInReview, setShowPhotoInReview] = useState(false);
  const [items, setItems] = useState<ReviewReceiptItem[]>([]);
  const [profitPctById, setProfitPctById] = useState<Record<string, string>>({});
  const [globalProfitPctInput, setGlobalProfitPctInput] = useState('');
  const [receiptPrintedTotal, setReceiptPrintedTotal] = useState<number | null>(null);
  const [receiptPrintedTotalQty, setReceiptPrintedTotalQty] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const runScan = async (file: File, rot: RotationDegrees) => {
    setError(null);
    if (!navigator.onLine) {
      setError('Walang internet. Kailangan ng koneksyon para mag-scan ng resibo.');
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      setError('Mag-sign in muna bago mag-scan ng resibo.');
      return;
    }

    setScanning(true);
    try {
      const idToken = await user.getIdToken();
      const result = await scanReceiptWithAI(file, allProducts, idToken, rot);
      if (result.items.length === 0) {
        setError(
          'Walang nahanap na paninda sa litrato. Kung nakatagilid ang resibo, i-rotate ito at subukan ulit.'
        );
        return;
      }
      const initialPctMap: Record<string, string> = {};
      for (const item of result.items) {
        if (item.mode === 'new' && typeof item.suggestedProfitPercent === 'number') {
          initialPctMap[item.localId] = String(item.suggestedProfitPercent);
        }
      }
      setItems(result.items);
      setProfitPctById(initialPctMap);
      setGlobalProfitPctInput('');
      setReceiptPrintedTotal(result.receiptPrintedTotal);
      setReceiptPrintedTotalQty(result.receiptPrintedTotalQty);
      setShowPhotoInReview(false);
      setStep('review');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Hindi mabasa ang resibo.');
    } finally {
      setScanning(false);
    }
  };

  const handleFileChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    setSelectedFile(file);
    setPreviewFileName(file.name);
    setRotation(0);
    setIsLandscape(false);

    if (file.type.startsWith('image/')) {
      const objUrl = URL.createObjectURL(file);
      setPreviewUrl(objUrl);

      const probe = new Image();
      probe.onload = () => {
        setIsLandscape((probe.naturalWidth || 0) > (probe.naturalHeight || 0));
      };
      probe.src = objUrl;

      setStep('preview');
      return;
    }

    setPreviewUrl(null);
    await runScan(file, 0);
  };

  const handleRotate90 = () => {
    setRotation((prev) => ((prev + 90) % 360) as RotationDegrees);
  };

  const updateItem = (localId: string, patch: Partial<ReviewReceiptItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.localId === localId ? { ...item, ...patch } : item))
    );
  };

  const handleMatchChange = (localId: string, value: string) => {
    if (value === '__new__') {
      updateItem(localId, {
        mode: 'new',
        matchedProductId: null,
        sellingPrice: '',
      });
      return;
    }

    const matched = allProducts.find((p) => p.id === value);
    if (!matched) return;

    const current = items.find((i) => i.localId === localId);
    const existingCost = current?.costPrice.trim()
      ? current.costPrice
      : matched.costPrice > 0
        ? String(matched.costPrice)
        : '';

    updateItem(localId, {
      mode: 'restock',
      matchedProductId: matched.id!,
      name: matched.name,
      size: matched.size,
      imageUrl: matched.imageUrl,
      category: matched.category,
      unit: matched.unit,
      sellingPrice: String(matched.price),
      costPrice: existingCost,
    });
  };

  const handleCategoryChange = (localId: string, nextCat: StoreCategory) => {
    const current = items.find((i) => i.localId === localId);
    if (!current) return;
    let nextUnit = current.unit;
    if (nextCat === 'Rice') nextUnit = 'kg';
    else if (nextUnit === 'kg') nextUnit = 'pc';
    updateItem(localId, { category: nextCat, unit: nextUnit });
  };

  const handleRemoveItem = (localId: string) => {
    setItems((prev) => prev.filter((item) => item.localId !== localId));
  };

  const applyProfitPercentToAllNew = (pctText: string) => {
    setGlobalProfitPctInput(pctText);
    const numPct = parseFloat(pctText);
    if (pctText.trim() === '' || !Number.isFinite(numPct) || numPct < 0) return;

    const updatedPctMap: Record<string, string> = {};
    setItems((prev) =>
      prev.map((item) => {
        if (item.mode !== 'new') return item;
        const costNum = parseFloat(item.costPrice) || 0;
        if (costNum <= 0) return item;
        updatedPctMap[item.localId] = pctText;
        return {
          ...item,
          sellingPrice: String(calculateSellPriceFromProfitPercent(costNum, numPct)),
        };
      })
    );
    setProfitPctById((prev) => ({ ...prev, ...updatedPctMap }));
  };

  const handleAddBlankItem = () => {
    const isRice = defaultBusiness === 'rice';
    setItems((prev) => [
      ...prev,
      {
        localId: `manual-${Date.now()}-${prev.length}`,
        selected: true,
        mode: 'new',
        matchedProductId: null,
        rawName: 'Manual Item',
        name: '',
        category: isRice ? 'Rice' : 'Sari-Sari',
        unit: isRice ? 'kg' : 'pc',
        quantity: isRice ? '25' : '1',
        costPrice: '',
        sellingPrice: '',
        updateCostPrice: true,
      },
    ]);
  };

  const selectedItems = items.filter((i) => i.selected);
  const restockCount = selectedItems.filter((i) => i.mode === 'restock').length;
  const newCount = selectedItems.filter((i) => i.mode === 'new').length;
  const { totalQty, totalReceiptQty, totalAmount } = useMemo(
    () => computeReviewTotals(items),
    [items]
  );
  const hasUnpackedBundles = selectedItems.some((i) => (i.packSize ?? 1) > 1);

  const handleKeepAsBundle = (item: ReviewReceiptItem) => {
    const rQty = item.receiptQty || 1;
    const pSize = item.packSize || 1;
    const currentUnitCost = parseFloat(item.costPrice) || 0;
    const bundleUnitCost = currentUnitCost > 0 ? roundNum(currentUnitCost * pSize, 2) : 0;
    const pctText = profitPctById[item.localId] ?? '';
    const pctNum = parseFloat(pctText);
    const nextSell =
      item.mode === 'new' &&
      bundleUnitCost > 0 &&
      pctText.trim() !== '' &&
      Number.isFinite(pctNum) &&
      pctNum >= 0
        ? String(calculateSellPriceFromProfitPercent(bundleUnitCost, pctNum))
        : item.sellingPrice;

    updateItem(item.localId, {
      packSize: 1,
      quantity: String(rQty),
      costPrice: bundleUnitCost > 0 ? String(bundleUnitCost) : '',
      sellingPrice: nextSell,
    });
  };

  const productById = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of allProducts) {
      if (p.id) map.set(p.id, p);
    }
    return map;
  }, [allProducts]);

  const hasMissingFields = selectedItems.some((item) => {
    const qty = parseFloat(item.quantity);
    if (isNaN(qty) || qty <= 0) return true;
    if (item.mode === 'restock') return !item.matchedProductId;
    const sell = parseFloat(item.sellingPrice);
    return !item.name.trim() || isNaN(sell) || sell < 0;
  });

  const hasCostAboveSell = selectedItems.some((item) => {
    const costNum = parseFloat(item.costPrice) || 0;
    if (costNum <= 0) return false;
    if (item.mode === 'new') {
      if (!item.sellingPrice.trim()) return false;
      const sellNum = parseFloat(item.sellingPrice);
      return isCostGreaterThanSell(costNum, sellNum);
    }
    if (!item.updateCostPrice || !item.matchedProductId) return false;
    const matched = productById.get(item.matchedProductId);
    return matched ? isCostGreaterThanSell(costNum, matched.price) : false;
  });

  const duplicateNewByLocalId = useMemo(() => {
    const map = new Map<
      string,
      { existingProduct: Product | null; duplicateInReceipt: boolean }
    >();
    const seenNewKeys = new Set<string>();
    for (const item of selectedItems) {
      if (item.mode !== 'new') continue;
      const key = getProductIdentityKey(item.name, item.size);
      const existingProduct = findDuplicateProduct(allProducts, item.name, item.size);
      const duplicateInReceipt = Boolean(key && seenNewKeys.has(key));
      if (key) seenNewKeys.add(key);
      if (existingProduct || duplicateInReceipt) {
        map.set(item.localId, { existingProduct, duplicateInReceipt });
      }
    }
    return map;
  }, [selectedItems, allProducts]);

  const hasDuplicateNew = duplicateNewByLocalId.size > 0;
  const hasValidationIssue = hasMissingFields || hasCostAboveSell || hasDuplicateNew;

  const handleApply = async () => {
    if (applyingRef.current || selectedItems.length === 0 || hasValidationIssue || saving) return;
    applyingRef.current = true;
    setError(null);
    setSaving(true);

    try {
      const confirmed: ConfirmedReceiptItem[] = selectedItems.map((item) => ({
        mode: item.mode,
        productId: item.matchedProductId ?? undefined,
        name: item.name.trim(),
        ...(item.size?.trim() ? { size: item.size.trim().slice(0, 40) } : {}),
        ...(item.imageUrl?.trim() ? { imageUrl: item.imageUrl.trim() } : {}),
        category: item.category,
        unit: item.unit,
        quantity: roundNum(parseFloat(item.quantity) || 0, 2),
        costPrice: Math.max(0, roundNum(parseFloat(item.costPrice) || 0, 2)),
        sellingPrice: Math.max(0, roundNum(parseFloat(item.sellingPrice) || 0, 2)),
        updateCostPrice: item.updateCostPrice && item.costPrice.trim() !== '',
      }));

      const result = await applyReceiptRestockBatch(uid, confirmed);
      const parts: string[] = [];
      if (result.restockedCount > 0) parts.push(`${result.restockedCount} nadagdagan`);
      if (result.addedCount > 0) parts.push(`${result.addedCount} bagong paninda`);
      onSuccess(
        parts.length > 0 ? `Na-update ang stock: ${parts.join(', ')}!` : 'Na-update ang stock!'
      );
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Hindi nailapat ang dagdag stock.';
      setError(
        msg.includes('permission') || msg.includes('PERMISSION_DENIED')
          ? 'Walang pahintulot sa Firestore. Siguraduhing na-publish ang firestore.rules.'
          : msg
      );
    } finally {
      applyingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-end justify-center">
      <div className="bg-white w-full max-w-md rounded-t-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              I-scan ang Resibo o Listahan
            </h3>
            <p className="text-[11px] text-slate-500">
              Mag-upload ng resibo mula sa supplier o sulat-kamay na listahan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-100 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-4 py-4 space-y-3.5">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {step === 'upload' && (
            <div className="space-y-4">
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChosen}
                className="hidden"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileChosen}
                className="hidden"
              />

              {scanning ? (
                <div className="py-10 px-4 text-center space-y-3 bg-slate-50 rounded-2xl border border-slate-200">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Litrato ng resibo"
                      className="w-28 h-36 object-cover rounded-xl mx-auto border border-slate-200 shadow-xs"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center mx-auto">
                      <FileText className="w-8 h-8" />
                    </div>
                  )}
                  <div className="flex items-center justify-center gap-2 text-sm font-bold text-slate-800">
                    <Loader2 className="w-4 h-4 animate-spin text-teal-700" />
                    <span>Binabasa ng AI ang resibo...</span>
                  </div>
                  {previewFileName && (
                    <p className="text-[11px] text-slate-400 truncate">{previewFileName}</p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full py-5 px-4 rounded-2xl bg-teal-700 hover:bg-teal-800 active:scale-[0.99] text-white font-bold text-sm flex flex-col items-center gap-2 shadow-sm"
                  >
                    <Camera className="w-7 h-7" />
                    <span>Kumuha ng Litrato ng Resibo / Listahan</span>
                    <span className="text-[11px] font-normal text-teal-100">
                      Direktang magbubukas ng kamera ng cellphone
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-4 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-[0.99] text-slate-800 font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <Upload className="w-5 h-5 text-teal-700" />
                    <span>Mag-upload ng Litrato o PDF</span>
                  </button>

                  <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 text-xs text-slate-600 space-y-1">
                    <div className="font-bold text-slate-800">Gabay para malinaw ang basa:</div>
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                      <li>Gumagana sa nakaimprentang resibo at sulat-kamay na listahan.</li>
                      <li>Awtomatikong kino-convert ang sako ng bigas (1 sako = 25 kg).</li>
                      <li>Pwedeng suriin at i-edit ang bawat paninda bago i-save sa stock.</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 'preview' && selectedFile && (
            <div className="space-y-3.5">
              {scanning ? (
                <div className="py-10 px-4 text-center space-y-3 bg-slate-50 rounded-2xl border border-slate-200">
                  {previewUrl && (
                    <div className="w-36 h-44 mx-auto rounded-xl overflow-hidden border border-slate-200 bg-white flex items-center justify-center">
                      <img
                        src={previewUrl}
                        alt="Litrato ng resibo"
                        style={{ transform: `rotate(${rotation}deg)` }}
                        className="max-w-full max-h-full object-contain transition-transform"
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-center gap-2 text-sm font-bold text-slate-800">
                    <Loader2 className="w-4 h-4 animate-spin text-teal-700" />
                    <span>Binabasa ng AI ang resibo...</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Ang mahabang resibo ay tumatagal ng 5–15 segundo
                  </p>
                </div>
              ) : (
                <>
                  {isLandscape && rotation % 180 === 0 && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold text-center">
                      Tip: Mukhang nakatagilid ang resibo — pindutin ang <strong>I-rotate 90°</strong> para tuwid ang sulat.
                    </div>
                  )}

                  {previewUrl && (
                    <div className="w-full h-72 rounded-2xl border border-slate-200 bg-slate-900/5 overflow-hidden flex items-center justify-center p-2">
                      <img
                        src={previewUrl}
                        alt="Litrato ng resibo"
                        style={{
                          transform: `rotate(${rotation}deg)`,
                          maxHeight: rotation % 180 === 0 ? '16.5rem' : '15rem',
                          maxWidth: rotation % 180 === 0 ? '100%' : '16.5rem',
                        }}
                        className="object-contain rounded-lg transition-transform"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleRotate90}
                      className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <RotateCw className="w-4 h-4" />
                      I-rotate 90° ({rotation}°)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStep('upload');
                        setError(null);
                      }}
                      className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Pumili ng Ibang Litrato
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => runScan(selectedFile, rotation)}
                    className="w-full py-3.5 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-sm shadow-sm active:scale-[0.99]"
                  >
                    I-scan ang Resibo
                  </button>
                </>
              )}
            </div>
          )}

          {step === 'review' && (
            <div className="space-y-3">
              {/* Summary Bar */}
              <div className="flex items-center justify-between bg-teal-50 border border-teal-200 rounded-2xl px-3.5 py-2.5">
                <div className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>
                    {restockCount} dagdag stock • {newCount} bago
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {previewUrl && (
                    <button
                      type="button"
                      onClick={() => setShowPhotoInReview((v) => !v)}
                      className="text-xs font-bold text-slate-700 flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-slate-200"
                    >
                      {showPhotoInReview ? (
                        <EyeOff className="w-3 h-3" />
                      ) : (
                        <Eye className="w-3 h-3" />
                      )}
                      {showPhotoInReview ? 'Itago ang Litrato' : 'Tingnan ang Litrato'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setStep(selectedFile && selectedFile.type.startsWith('image/') ? 'preview' : 'upload');
                      setError(null);
                    }}
                    className="text-xs font-bold text-teal-800 flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-teal-200"
                  >
                    <RotateCcw className="w-3 h-3" />
                    I-scan Ulit
                  </button>
                </div>
              </div>

              {/* Collapsible Receipt Photo Reference */}
              {showPhotoInReview && previewUrl && (
                <div className="w-full h-64 rounded-2xl border border-slate-200 bg-slate-900/5 overflow-auto flex items-center justify-center p-2">
                  <img
                    src={previewUrl}
                    alt="Litrato ng resibo"
                    style={{
                      transform: `rotate(${rotation}deg)`,
                      maxHeight: rotation % 180 === 0 ? '15rem' : '13.5rem',
                      maxWidth: rotation % 180 === 0 ? '100%' : '15rem',
                    }}
                    className="object-contain rounded-lg"
                  />
                </div>
              )}

              {/* Listed Items Computed Totals Summary Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-white rounded-xl px-3 py-2 border border-slate-200/80">
                    <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      Kabuuang Dami (mula sa listahan)
                    </div>
                    <div className="text-base font-extrabold text-slate-900 mt-0.5">
                      {totalQty}
                    </div>
                    {hasUnpackedBundles && (
                      <div className="text-[10px] font-semibold text-indigo-700 mt-0.5">
                        ({totalReceiptQty} sa resibo pinagpiraso)
                      </div>
                    )}
                  </div>
                  <div className="bg-white rounded-xl px-3 py-2 border border-slate-200/80">
                    <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      Kabuuang Puhunan (mula sa listahan)
                    </div>
                    <div className="text-base font-extrabold text-teal-800 mt-0.5">
                      {formatPeso(totalAmount)}
                    </div>
                  </div>
                </div>

                {(receiptPrintedTotal !== null || receiptPrintedTotalQty !== null) && (() => {
                  const comparedQty = hasUnpackedBundles ? totalReceiptQty : totalQty;
                  const totalMatches =
                    receiptPrintedTotal === null ||
                    Math.abs(totalAmount - receiptPrintedTotal) <= 0.5;
                  const qtyMatches =
                    receiptPrintedTotalQty === null ||
                    Math.abs(comparedQty - receiptPrintedTotalQty) <= 0.01;
                  const allMatched = totalMatches && qtyMatches;

                  if (allMatched) {
                    return (
                      <div className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Tugma sa kabuuang nakasulat sa resibo</span>
                      </div>
                    );
                  }

                  const printedParts: string[] = [];
                  if (receiptPrintedTotal !== null) {
                    printedParts.push(formatPeso(receiptPrintedTotal));
                  }
                  if (receiptPrintedTotalQty !== null) {
                    printedParts.push(`${receiptPrintedTotalQty} dami`);
                  }
                  const diffParts: string[] = [];
                  if (receiptPrintedTotal !== null && !totalMatches) {
                    const d = roundNum(totalAmount - receiptPrintedTotal, 2);
                    diffParts.push(`${d > 0 ? '+' : '-'}${formatPeso(Math.abs(d))}`);
                  }
                  if (receiptPrintedTotalQty !== null && !qtyMatches) {
                    const dq = roundNum(comparedQty - receiptPrintedTotalQty, 2);
                    diffParts.push(`${dq > 0 ? '+' : ''}${dq} dami`);
                  }

                  return (
                    <div className="text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5">
                      Nakasulat sa resibo: <strong>{printedParts.join(' • ')}</strong> — Pagkakaiba:{' '}
                      <strong>{diffParts.join(', ')}</strong> (tingnan kung may kulang o nabago)
                    </div>
                  );
                })()}
              </div>

              {/* Apply Profit % to All New Items */}
              {items.some(
                (i) => i.selected && i.mode === 'new' && (parseFloat(i.costPrice) || 0) > 0
              ) && (
                <div className="bg-teal-50/60 border border-teal-200/80 rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-teal-900">
                      <Percent className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                      <span>Itakda ang Tubo % sa Lahat ng Bago</span>
                    </div>
                    <span className="text-[10px] text-teal-700 font-semibold">
                      Round up • pwede pa baguhin bawat isa
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {PROFIT_PERCENT_PRESETS.map((pct) => {
                      const active =
                        globalProfitPctInput.trim() !== '' &&
                        parseFloat(globalProfitPctInput) === pct;
                      return (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => applyProfitPercentToAllNew(String(pct))}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors shrink-0 ${
                            active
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
                        value={globalProfitPctInput}
                        onChange={(e) => applyProfitPercentToAllNew(e.target.value)}
                        placeholder="Iba pa"
                        aria-label="Global custom tubo percent"
                        className="w-16 px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-right focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                      <span className="text-xs font-bold text-slate-500 shrink-0">%</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Extracted Items */}
              {items.map((item) => {
                const isRice = item.category === 'Rice' || item.unit === 'kg';
                const qtyNum = parseFloat(item.quantity) || 0;
                const costNum = parseFloat(item.costPrice) || 0;
                const sellNum = parseFloat(item.sellingPrice);
                const matchedProduct =
                  item.mode === 'restock' && item.matchedProductId
                    ? productById.get(item.matchedProductId)
                    : undefined;
                const missingSelling =
                  item.selected &&
                  item.mode === 'new' &&
                  (!item.sellingPrice.trim() || isNaN(sellNum));
                const newCostAboveSell =
                  item.selected &&
                  item.mode === 'new' &&
                  item.sellingPrice.trim() !== '' &&
                  isCostGreaterThanSell(costNum, sellNum);
                const restockCostAboveSell =
                  item.selected &&
                  item.mode === 'restock' &&
                  item.updateCostPrice &&
                  item.costPrice.trim() !== '' &&
                  Boolean(matchedProduct && isCostGreaterThanSell(costNum, matchedProduct.price));
                const dupInfo = item.selected ? duplicateNewByLocalId.get(item.localId) : undefined;
                const cardHasCostError = newCostAboveSell || restockCostAboveSell;
                const avatarImageUrl =
                  item.mode === 'restock' ? matchedProduct?.imageUrl : item.imageUrl;

                return (
                  <div
                    key={item.localId}
                    className={`rounded-2xl border p-3.5 space-y-2.5 transition-opacity ${
                      item.selected
                        ? cardHasCostError
                          ? 'bg-red-50/40 border-red-300'
                          : missingSelling || dupInfo
                            ? 'bg-amber-50/40 border-amber-300'
                            : 'bg-white border-slate-200 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 opacity-55'
                    }`}
                  >
                    {/* Top Row: Checkbox + Avatar + Raw Text + Delete */}
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex items-center gap-2 min-w-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.selected}
                          onChange={(e) =>
                            updateItem(item.localId, { selected: e.target.checked })
                          }
                          className="w-4 h-4 accent-teal-700 rounded shrink-0"
                        />
                        <ProductAvatar
                          imageUrl={avatarImageUrl}
                          category={item.category}
                          name={item.name}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-slate-400 truncate">
                            Nasa resibo: &ldquo;{item.rawName}&rdquo;
                          </div>
                        </div>
                      </label>

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.localId)}
                        className="text-red-500 p-1 -mt-1 -mr-1"
                        aria-label="Alisin ang item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Unpacked Bundle Pill */}
                    {typeof item.packSize === 'number' &&
                      item.packSize > 1 &&
                      typeof item.receiptQty === 'number' && (
                        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-[11px]">
                          <span className="font-semibold text-indigo-900">
                            Pinagpiraso mula sa pakete: {item.receiptQty} × {item.packSize} →{' '}
                            <strong>
                              {item.quantity} {item.unit}
                            </strong>
                            {costNum > 0 ? ` @ ${formatPeso(costNum)}` : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleKeepAsBundle(item)}
                            className="px-2 py-0.5 rounded-md bg-white border border-indigo-300 text-indigo-800 font-bold shrink-0 hover:bg-indigo-100"
                          >
                            Panatilihing {item.receiptQty}
                          </button>
                        </div>
                      )}

                    {/* Action / Match Picker */}
                    <div>
                      <select
                        value={item.mode === 'restock' && item.matchedProductId ? item.matchedProductId : '__new__'}
                        onChange={(e) => handleMatchChange(item.localId, e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                          item.mode === 'restock'
                            ? 'bg-teal-50 border-teal-200 text-teal-900'
                            : 'bg-amber-50 border-amber-300 text-amber-900'
                        }`}
                      >
                        <option value="__new__">+ Idagdag bilang Bagong Paninda</option>
                        {allProducts.map((p) => (
                          <option key={p.id} value={p.id}>
                            Dagdagan: {formatProductDisplayName(p)} ({roundNum(p.stock, 2)} {p.unit})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* New Item Name / Size / Category / Unit */}
                    {item.mode === 'new' && (
                      <div className="space-y-2 pt-0.5">
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) =>
                              updateItem(item.localId, { name: e.target.value })
                            }
                            placeholder="Pangalan ng paninda *"
                            className="col-span-2 px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-teal-500"
                          />
                          <input
                            type="text"
                            maxLength={40}
                            value={item.size ?? ''}
                            onChange={(e) =>
                              updateItem(item.localId, { size: e.target.value })
                            }
                            placeholder="Sukat (ops)"
                            className="px-2.5 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500"
                          />
                        </div>

                        {dupInfo && (
                          <div className="bg-amber-50 border border-amber-300 rounded-xl px-2.5 py-2 flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-amber-900">
                              {dupInfo.existingProduct
                                ? `Nasa stock na ang "${formatProductDisplayName(dupInfo.existingProduct)}".`
                                : 'May kaparehong paninda sa resibong ito.'}
                            </span>
                            {dupInfo.existingProduct?.id && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleMatchChange(item.localId, dupInfo.existingProduct!.id!)
                                }
                                className="px-2 py-1 rounded-lg bg-teal-700 text-white text-[10px] font-bold shrink-0"
                              >
                                Dagdagan ang Nasa Stock
                              </button>
                            )}
                          </div>
                        )}
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={item.category}
                            onChange={(e) =>
                              handleCategoryChange(
                                item.localId,
                                e.target.value as StoreCategory
                              )
                            }
                            className="px-2.5 py-2 border border-slate-300 rounded-xl text-xs bg-white font-semibold"
                          >
                            {ALL_CATEGORIES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                          <select
                            value={item.unit}
                            onChange={(e) =>
                              updateItem(item.localId, {
                                unit: e.target.value as UnitType,
                                category:
                                  e.target.value === 'kg' ? 'Rice' : item.category,
                              })
                            }
                            className="px-2.5 py-2 border border-slate-300 rounded-xl text-xs bg-white font-semibold"
                          >
                            {ALL_UNITS.map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    {/* Quantity + Cost Price (+ Selling Price for New Items) */}
                    <div
                      className={`grid gap-2 ${
                        item.mode === 'new' ? 'grid-cols-3' : 'grid-cols-2'
                      }`}
                    >
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                          +Dami ({item.unit})
                        </label>
                        <input
                          type="number"
                          step={isRice ? '0.25' : '1'}
                          min="0.01"
                          inputMode="decimal"
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(item.localId, { quantity: e.target.value })
                          }
                          className="w-full px-2.5 py-2 border border-slate-300 rounded-xl text-xs font-extrabold focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                        {isRice && qtyNum >= KG_PER_SACK && (
                          <div className="text-[10px] text-amber-800 font-semibold mt-0.5">
                            {formatRiceStock(qtyNum)}
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                          Puhunan (₱/{item.unit})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          inputMode="decimal"
                          value={item.costPrice}
                          onChange={(e) => {
                            const val = e.target.value;
                            const nextCost = parseFloat(val);
                            const pctText = profitPctById[item.localId] ?? '';
                            const pctVal = parseFloat(pctText);
                            if (
                              item.mode === 'new' &&
                              pctText.trim() !== '' &&
                              Number.isFinite(nextCost) &&
                              nextCost > 0 &&
                              Number.isFinite(pctVal) &&
                              pctVal >= 0
                            ) {
                              updateItem(item.localId, {
                                costPrice: val,
                                updateCostPrice: true,
                                sellingPrice: String(
                                  calculateSellPriceFromProfitPercent(nextCost, pctVal)
                                ),
                              });
                            } else {
                              updateItem(item.localId, {
                                costPrice: val,
                                updateCostPrice: true,
                              });
                            }
                          }}
                          placeholder="0"
                          className={`w-full px-2.5 py-2 border rounded-xl text-xs font-bold focus:outline-none focus:ring-2 ${
                            cardHasCostError
                              ? 'border-red-400 bg-red-50/50 focus:ring-red-500'
                              : 'border-slate-300 focus:ring-teal-500'
                          }`}
                        />
                      </div>

                      {item.mode === 'new' && (
                        <div>
                          <label className="text-[10px] font-bold text-amber-800 block mb-0.5">
                            Benta *
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            inputMode="decimal"
                            value={item.sellingPrice}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateItem(item.localId, { sellingPrice: val });
                              const nextSell = parseFloat(val);
                              if (
                                costNum > 0 &&
                                Number.isFinite(nextSell) &&
                                nextSell >= costNum
                              ) {
                                const pct = calculateProfitPercent(costNum, nextSell);
                                setProfitPctById((prev) => ({
                                  ...prev,
                                  [item.localId]: pct !== null ? String(pct) : '',
                                }));
                              } else {
                                setProfitPctById((prev) => ({ ...prev, [item.localId]: '' }));
                              }
                            }}
                            placeholder="₱?"
                            className={`w-full px-2.5 py-2 border rounded-xl text-xs font-extrabold focus:outline-none focus:ring-2 ${
                              newCostAboveSell
                                ? 'border-red-400 bg-red-50/50 focus:ring-red-500'
                                : missingSelling
                                  ? 'border-amber-400 bg-amber-50 focus:ring-amber-500'
                                  : 'border-slate-300 bg-white focus:ring-amber-500'
                            }`}
                          />
                        </div>
                      )}
                    </div>

                    {/* Restock option & Cost > Sell warning */}
                    {item.mode === 'restock' && item.costPrice.trim() !== '' && matchedProduct && (
                      <div className="space-y-1">
                        <label className="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.updateCostPrice}
                            onChange={(e) =>
                              updateItem(item.localId, { updateCostPrice: e.target.checked })
                            }
                            className="w-3.5 h-3.5 accent-teal-700 rounded"
                          />
                          <span>
                            I-update ang naka-save na puhunan (Benta: {formatPeso(matchedProduct.price)})
                          </span>
                        </label>
                        {restockCostAboveSell && (
                          <p className="text-[11px] font-semibold text-red-600">
                            Mas mataas ang puhunan ({formatPeso(costNum)}) kaysa sa benta (
                            {formatPeso(matchedProduct.price)}). Babaan ang puhunan o i-uncheck ang &ldquo;I-update ang naka-save na puhunan&rdquo;.
                          </p>
                        )}
                      </div>
                    )}

                    {/* Per-Item Profit % Selector for New Items */}
                    {item.mode === 'new' && costNum > 0 && (
                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="font-bold text-slate-600 flex items-center gap-1">
                            <Percent className="w-3 h-3 text-teal-700" />
                            Tubo % (Round Up)
                          </span>
                          {!newCostAboveSell && Number.isFinite(sellNum) && sellNum >= costNum ? (
                            <span className="font-bold text-emerald-700">
                              Tubo: +{formatPeso(roundNum(sellNum - costNum, 2))} (+
                              {calculateProfitPercent(costNum, sellNum)}%)
                            </span>
                          ) : newCostAboveSell ? (
                            <span className="font-bold text-red-600">
                              Hindi pwedeng mas mababa ang benta kaysa puhunan.
                            </span>
                          ) : null}
                        </div>

                        <div className="flex items-center gap-1">
                          {PROFIT_PERCENT_PRESETS.map((pct) => {
                            const active =
                              (profitPctById[item.localId] ?? '').trim() !== '' &&
                              parseFloat(profitPctById[item.localId]) === pct;
                            return (
                              <button
                                key={pct}
                                type="button"
                                onClick={() => {
                                  const nextSell = calculateSellPriceFromProfitPercent(
                                    costNum,
                                    pct
                                  );
                                  setProfitPctById((prev) => ({
                                    ...prev,
                                    [item.localId]: String(pct),
                                  }));
                                  updateItem(item.localId, { sellingPrice: String(nextSell) });
                                }}
                                className={`px-2 py-1 rounded-md text-[10px] font-bold border shrink-0 ${
                                  active
                                    ? 'bg-teal-700 text-white border-teal-700'
                                    : 'bg-white text-slate-700 border-slate-200'
                                }`}
                              >
                                +{pct}%
                              </button>
                            );
                          })}
                          <div className="flex items-center gap-0.5 ml-auto min-w-0">
                            <input
                              type="number"
                              step="1"
                              min="0"
                              inputMode="decimal"
                              value={profitPctById[item.localId] ?? ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setProfitPctById((prev) => ({ ...prev, [item.localId]: val }));
                                const numPct = parseFloat(val);
                                if (val.trim() !== '' && Number.isFinite(numPct) && numPct >= 0) {
                                  updateItem(item.localId, {
                                    sellingPrice: String(
                                      calculateSellPriceFromProfitPercent(costNum, numPct)
                                    ),
                                  });
                                }
                              }}
                              placeholder="Iba pa"
                              aria-label="Custom tubo percent"
                              className="w-14 px-1.5 py-1 bg-white border border-slate-300 rounded-md text-[10px] font-bold text-right focus:outline-none focus:ring-1 focus:ring-teal-500"
                            />
                            <span className="text-[10px] font-bold text-slate-500 shrink-0">%</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {newCostAboveSell && costNum <= 0 && (
                      <p className="text-[11px] font-semibold text-red-600">
                        Hindi pwedeng mas mababa ang benta kaysa puhunan.
                      </p>
                    )}

                    {qtyNum > 0 && costNum > 0 && (
                      <div className="text-[11px] font-semibold text-slate-500 text-right">
                        Kabuuang halaga:{' '}
                        <span className="font-bold text-slate-800">
                          {formatPeso(roundNum(qtyNum * costNum, 2))}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={handleAddBlankItem}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Magdagdag ng Nawawalang Paninda
              </button>
            </div>
          )}
        </div>

        {/* Footer Apply Button */}
        {step === 'review' && (
          <div className="border-t border-slate-200 p-4 bg-slate-50 space-y-1.5">
            {hasValidationIssue && selectedItems.length > 0 && (
              <p
                className={`text-[11px] font-semibold text-center ${
                  hasCostAboveSell ? 'text-red-600' : 'text-amber-800'
                }`}
              >
                {hasCostAboveSell
                  ? 'Hindi pwedeng mas mataas ang puhunan kaysa sa benta.'
                  : hasDuplicateNew
                    ? 'Ilipat sa Dagdagan ang mga dobleng paninda (o maglagay ng ibang Sukat).'
                    : 'Ilagay ang Pangalan at Benta para sa lahat ng bagong paninda.'}
              </p>
            )}
            <button
              type="button"
              disabled={selectedItems.length === 0 || hasValidationIssue || saving}
              onClick={handleApply}
              className="w-full py-3.5 rounded-2xl bg-teal-700 hover:bg-teal-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold text-sm shadow-sm active:scale-[0.99]"
            >
              {saving
                ? 'Sine-save sa Stock...'
                : `Ilapat sa Stock (${selectedItems.length} item)`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
