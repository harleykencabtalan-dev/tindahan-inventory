import { useEffect, useState } from 'react';
import {
  Cookie,
  CupSoda,
  Droplets,
  Package,
  Sparkles,
  Utensils,
  Wheat,
} from 'lucide-react';
import type { StoreCategory } from '../types';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg';

interface ProductAvatarProps {
  imageUrl?: string;
  category: StoreCategory;
  name?: string;
  size?: AvatarSize;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, { box: string; icon: string }> = {
  xs: { box: 'w-7 h-7 rounded-lg', icon: 'w-3.5 h-3.5' },
  sm: { box: 'w-9 h-9 rounded-xl', icon: 'w-4 h-4' },
  md: { box: 'w-11 h-11 rounded-xl', icon: 'w-5 h-5' },
  lg: { box: 'w-14 h-14 rounded-2xl', icon: 'w-6 h-6' },
};

const CATEGORY_STYLE: Record<
  StoreCategory,
  { bg: string; icon: typeof Package }
> = {
  Rice: { bg: 'bg-amber-50 text-amber-700 border-amber-200/80', icon: Wheat },
  Drinks: { bg: 'bg-sky-50 text-sky-700 border-sky-200/80', icon: CupSoda },
  Snacks: { bg: 'bg-orange-50 text-orange-700 border-orange-200/80', icon: Cookie },
  'Canned & Noodles': {
    bg: 'bg-rose-50 text-rose-700 border-rose-200/80',
    icon: Utensils,
  },
  Condiments: {
    bg: 'bg-yellow-50 text-yellow-700 border-yellow-200/80',
    icon: Droplets,
  },
  Toiletries: {
    bg: 'bg-violet-50 text-violet-700 border-violet-200/80',
    icon: Sparkles,
  },
  'Sari-Sari': { bg: 'bg-teal-50 text-teal-700 border-teal-200/80', icon: Package },
};

export function ProductAvatar({
  imageUrl,
  category,
  name,
  size = 'md',
  className = '',
}: ProductAvatarProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  const dims = SIZE_CLASSES[size];
  const style = CATEGORY_STYLE[category] ?? CATEGORY_STYLE['Sari-Sari'];
  const Icon = style.icon;

  if (imageUrl && !imgError) {
    return (
      <div
        className={`${dims.box} bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center ${className}`}
      >
        <img
          src={imageUrl}
          alt={name ? `${name} photo` : 'Product photo'}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-contain p-0.5"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dims.box} border ${style.bg} shrink-0 flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <Icon className={dims.icon} />
    </div>
  );
}
