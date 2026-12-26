import React, { useState } from 'react';
import { CupSoda, Plus, Utensils } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatPKR, getUnitPrice } from '../utils/pricing.js';

const FALLBACK_FOOD_IMG =
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80';

export function MenuItemCard({ item, restaurant }) {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState('Regular');
  const [imgSrc, setImgSrc] = useState(item.image_url || FALLBACK_FOOD_IMG);

  const unitPrice = getUnitPrice(item, selectedSize);
  const upcharge = Number(item.large_upcharge ?? 100);
  const disabled = !restaurant?.is_open || item.is_available === false;

  function handleAdd() {
    if (disabled) return;
    addToCart(restaurant, item, item.is_drink ? selectedSize : 'Standard');
  }

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-amber-100 bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-amber-300">
      <div className="flex gap-4">
        <div className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-2xl bg-amber-50">
          <img
            src={imgSrc}
            alt={item.name}
            onError={() => setImgSrc(FALLBACK_FOOD_IMG)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          {item.is_drink && (
            <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-[#059669] px-2 py-0.5 text-[10px] font-bold text-white shadow">
              <CupSoda className="h-3 w-3" />
              Drink
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-stone-700">
              <Utensils className="h-3 w-3 text-[#F59E0B]" />
              {item.category}
            </span>
            {item.is_available === false && (
              <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-500">
                Sold Out
              </span>
            )}
          </div>

          <h3 className="mt-1.5 font-display text-base sm:text-lg font-extrabold text-[#1C1917] leading-snug">
            {item.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs sm:text-sm text-stone-600 leading-relaxed">
            {item.description}
          </p>
        </div>
      </div>

      {/* Drink Size Customization Toggle + Price / Add CTA */}
      <div className="mt-4 pt-3 border-t border-amber-100/80 space-y-3">
        {item.is_drink && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFFBEB] p-2 border border-amber-200/70">
            <span className="text-xs font-bold text-[#1C1917]">Choose Size:</span>
            <div className="inline-flex rounded-full bg-white p-0.5 border border-amber-200">
              <button
                type="button"
                onClick={() => setSelectedSize('Regular')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  selectedSize === 'Regular'
                    ? 'bg-[#059669] text-white shadow-sm'
                    : 'text-stone-600 hover:text-[#1C1917]'
                }`}
              >
                Regular
              </button>
              <button
                type="button"
                onClick={() => setSelectedSize('Large')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  selectedSize === 'Large'
                    ? 'bg-[#F59E0B] text-[#1C1917] shadow-sm'
                    : 'text-stone-600 hover:text-[#1C1917]'
                }`}
              >
                Large (+Rs. {upcharge})
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-lg font-black text-[#1C1917] tabular-nums">
              {formatPKR(unitPrice)}
            </span>
            {item.is_drink && selectedSize === 'Large' && (
              <span className="ml-2 text-xs font-semibold text-[#059669]">
                Large Cup
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-extrabold transition ${
              disabled
                ? 'cursor-not-allowed bg-stone-200 text-stone-500'
                : 'bg-[#E11D48] text-white shadow-pop hover:bg-rose-700 active:scale-[0.97]'
            }`}
          >
            <Plus className="h-4 w-4" />
            <span>{disabled ? 'Unavailable' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
