import { useRef, useState } from 'react';
import { Camera, Globe, Loader2, X } from 'lucide-react';
import type { StoreCategory } from '../types';
import { compressProductThumbnail } from '../utils/productImage';
import {
  type OpenFoodFactsProductResult,
  searchOpenFoodFactsPH,
} from '../utils/productCatalog';
import { ProductAvatar } from './ProductAvatar';

interface ProductImagePickerProps {
  imageUrl: string;
  category: StoreCategory;
  productName: string;
  onChange: (nextUrl: string) => void;
}

export function ProductImagePicker({
  imageUrl,
  category,
  productName,
  onChange,
}: ProductImagePickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [compressing, setCompressing] = useState(false);
  const [searchingOnline, setSearchingOnline] = useState(false);
  const [onlineChoices, setOnlineChoices] = useState<OpenFoodFactsProductResult[]>([]);
  const [pickerMessage, setPickerMessage] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPickerMessage(null);
    setCompressing(true);
    try {
      const dataUrl = await compressProductThumbnail(file);
      onChange(dataUrl);
      setOnlineChoices([]);
    } catch (err) {
      setPickerMessage(
        err instanceof Error ? err.message : 'Hindi ma-proseso ang napiling litrato.'
      );
    } finally {
      setCompressing(false);
    }
  };

  const handleFindPhotoOnline = async () => {
    const q = productName.trim();
    if (q.length < 2) {
      setPickerMessage('Mag-type muna ng pangalan ng paninda para makahanap ng litrato.');
      return;
    }
    if (!navigator.onLine) {
      setPickerMessage('Walang internet. Kumuha o mag-upload na lang ng litrato.');
      return;
    }
    setPickerMessage(null);
    setSearchingOnline(true);
    try {
      const hits = await searchOpenFoodFactsPH(q);
      const withPhotos = hits.filter((h) => Boolean(h.imageUrl));
      setOnlineChoices(withPhotos);
      if (withPhotos.length === 0) {
        setPickerMessage('Walang nahanap na litrato online para sa pangalang iyan.');
      }
    } catch {
      setPickerMessage('Hindi nakapaghanap ng litrato online. Subukang kumuha ng litrato.');
    } finally {
      setSearchingOnline(false);
    }
  };

  const isCustomUpload = imageUrl.startsWith('data:image/');

  return (
    <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3 space-y-2.5">
      <div className="flex items-center gap-3">
        <ProductAvatar
          imageUrl={imageUrl || undefined}
          category={category}
          name={productName}
          size="lg"
        />

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700">
              Litrato ng Paninda (Opsyonal)
            </span>
            {imageUrl && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOnlineChoices([]);
                }}
                className="text-[11px] font-semibold text-red-600 hover:text-red-700 flex items-center gap-0.5"
              >
                <X className="w-3 h-3" />
                Alisin
              </button>
            )}
          </div>

          <div className="text-[11px] text-slate-500">
            {imageUrl
              ? isCustomUpload
                ? 'Handa na ang litratong kinuha'
                : 'May nakakabit na litrato (pindutin ang Alisin para palitan)'
              : 'Icon ng kategorya ang gagamitin kung walang litrato'}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={compressing}
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-[11px] font-bold flex items-center gap-1 active:scale-95 disabled:opacity-50"
            >
              {compressing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5 text-teal-700" />
              )}
              <span>{compressing ? 'Inaayos...' : 'Litrato / Kamera'}</span>
            </button>

            <button
              type="button"
              disabled={searchingOnline}
              onClick={handleFindPhotoOnline}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-teal-50 text-[11px] font-bold flex items-center gap-1 active:scale-95 disabled:opacity-50"
            >
              {searchingOnline ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-700" />
              ) : (
                <Globe className="w-3.5 h-3.5 text-teal-700" />
              )}
              <span>{searchingOnline ? 'Naghahanap...' : 'Maghanap Online'}</span>
            </button>
          </div>
        </div>
      </div>

      {pickerMessage && (
        <p className="text-[11px] font-medium text-amber-700">{pickerMessage}</p>
      )}

      {onlineChoices.length > 0 && (
        <div className="pt-1 border-t border-slate-200/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-600">
              Pindutin ang litrato para gamitin:
            </span>
            <button
              type="button"
              onClick={() => setOnlineChoices([])}
              className="text-[11px] text-slate-400 hover:text-slate-600"
            >
              Itago
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {onlineChoices.map((choice) => (
              <button
                key={choice.code + (choice.imageUrl || '')}
                type="button"
                onClick={() => {
                  if (choice.imageUrl) {
                    onChange(choice.imageUrl);
                    setOnlineChoices([]);
                  }
                }}
                className={`w-20 shrink-0 rounded-xl border p-1.5 bg-white text-center hover:border-teal-500 active:scale-95 ${
                  imageUrl === choice.imageUrl
                    ? 'border-teal-600 ring-2 ring-teal-500/30'
                    : 'border-slate-200'
                }`}
              >
                <img
                  src={choice.imageUrl}
                  alt={choice.name}
                  className="w-full h-12 object-contain mx-auto"
                />
                <div className="text-[10px] font-medium text-slate-700 truncate mt-1">
                  {choice.name}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
