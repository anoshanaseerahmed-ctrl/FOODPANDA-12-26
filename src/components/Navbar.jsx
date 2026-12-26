import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  MapPin,
  Search,
  ShoppingBag,
  ClipboardList,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DELIVERY_LOCATIONS } from '../constants/catalog.js';
import { useCart } from '../context/CartContext.jsx';
import { formatPKR } from '../utils/pricing.js';
import { OneBiteLogo } from './OneBiteLogo.jsx';

export function Navbar() {
  const location = useLocation();
  const {
    itemCount,
    totals,
    selectedArea,
    setSelectedArea,
    searchQuery,
    setSearchQuery,
    setIsCartOpen,
  } = useCart();

  const isHome = location.pathname === '/';

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/80 bg-[#FFFBEB]/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 sm:h-20 items-center justify-between gap-3">
          {/* Brand Logo */}
          <Link to="/" className="shrink-0 focus:outline-none">
            <OneBiteLogo size="md" showTagline />
          </Link>

          {/* Interactive Location Selector (Desktop/Tablet) */}
          <div className="hidden md:flex items-center gap-2 rounded-full border border-amber-200 bg-white px-3.5 py-2 shadow-sm">
            <MapPin className="h-4 w-4 text-[#E11D48] shrink-0" />
            <label htmlFor="nav-area-select" className="sr-only">
              Select Delivery Location
            </label>
            <select
              id="nav-area-select"
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="bg-transparent text-sm font-semibold text-[#1C1917] focus:outline-none cursor-pointer pr-1"
            >
              {DELIVERY_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Instant Search Bar (Desktop) */}
          <div className="hidden lg:flex flex-1 max-w-md relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isHome
                  ? 'Search smash burgers, biryani, mojitos...'
                  : 'Search restaurants or drinks...'
              }
              className="w-full rounded-full border border-amber-200 bg-white py-2.5 pl-10 pr-9 text-sm text-[#1C1917] placeholder:text-stone-400 shadow-sm focus:border-[#E11D48] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#E11D48]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Navigation Links + Cart CTA */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/orders"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition ${
                location.pathname.startsWith('/order')
                  ? 'bg-[#E11D48]/10 text-[#E11D48]'
                  : 'text-[#1C1917] hover:bg-amber-100/80'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              <span className="hidden sm:inline">Orders</span>
            </Link>

            <Link
              to="/admin"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition ${
                location.pathname.startsWith('/admin')
                  ? 'bg-[#1C1917] text-white'
                  : 'text-[#1C1917] hover:bg-amber-100/80'
              }`}
            >
              <ShieldCheck className="h-4 w-4 text-[#059669]" />
              <span className="hidden sm:inline">Admin</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-3.5 sm:px-4 py-2 sm:py-2.5 text-sm font-bold text-white shadow-pop transition hover:bg-rose-700 active:scale-[0.98]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#F59E0B] px-1.5 text-xs font-extrabold text-[#1C1917] tabular-nums">
                {itemCount}
              </span>
              {itemCount > 0 && (
                <span className="hidden xl:inline text-xs font-semibold text-rose-100 tabular-nums">
                  • {formatPKR(totals.subtotal)}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Location + Search Bar Row */}
        <div className="flex md:hidden items-center gap-2 pb-3">
          <div className="flex items-center gap-1.5 rounded-full border border-amber-200 bg-white px-3 py-2 shadow-sm max-w-[46%]">
            <MapPin className="h-3.5 w-3.5 text-[#E11D48] shrink-0" />
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              aria-label="Mobile delivery area"
              className="w-full truncate bg-transparent text-xs font-semibold text-[#1C1917] focus:outline-none"
            >
              {DELIVERY_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search food or drinks..."
              className="w-full rounded-full border border-amber-200 bg-white py-2 pl-8 pr-3 text-xs text-[#1C1917] placeholder:text-stone-400 focus:border-[#E11D48] focus:outline-none"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
