import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Star, Bike } from 'lucide-react';
import { formatPKR } from '../utils/pricing.js';

const FALLBACK_REST_IMG =
  'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1000&q=80';

export function RestaurantCard({ restaurant }) {
  const [imgSrc, setImgSrc] = useState(restaurant.image_url || FALLBACK_REST_IMG);

  return (
    <Link
      to={`/restaurant/${restaurant.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-amber-100 bg-white shadow-card transition duration-200 hover:-translate-y-1 hover:border-amber-300"
    >
      <div className="relative h-48 w-full overflow-hidden bg-amber-50">
        <img
          src={imgSrc}
          alt={restaurant.name}
          onError={() => setImgSrc(FALLBACK_REST_IMG)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/65 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold shadow-sm ${
              restaurant.is_open
                ? 'bg-[#059669] text-white'
                : 'bg-[#1C1917]/85 text-white'
            }`}
          >
            {restaurant.is_open ? 'Open Now' : 'Closed'}
          </span>
          {restaurant.is_featured && (
            <span className="rounded-full bg-[#F59E0B] px-2.5 py-1 text-[11px] font-extrabold text-[#1C1917] shadow-sm">
              Featured
            </span>
          )}
        </div>

        {/* Rating Badge */}
        <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-extrabold text-[#1C1917] shadow">
          <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
          <span className="tabular-nums">{Number(restaurant.rating || 4.7).toFixed(1)}</span>
        </div>

        {/* Area Tag */}
        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#1C1917] shadow">
          <MapPin className="h-3.5 w-3.5 text-[#E11D48]" />
          <span>{restaurant.area}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="font-display text-xl font-extrabold text-[#1C1917] group-hover:text-[#E11D48] transition">
            {restaurant.name}
          </h3>
          <p className="mt-1 text-sm text-stone-600 line-clamp-2">
            {restaurant.cuisine_summary}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-amber-100 pt-3 text-xs font-semibold text-stone-600">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-[#F59E0B]" />
            {restaurant.delivery_time}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#059669] font-bold">
            <Bike className="h-4 w-4" />
            Delivery {formatPKR(restaurant.delivery_fee)}
          </span>
        </div>
      </div>
    </Link>
  );
}
