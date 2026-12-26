import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bike,
  Clock,
  MapPin,
  ShoppingBag,
  Star,
  Plus,
  Minus,
} from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { fetchMenuItems, fetchRestaurants } from '../services/dataService.js';
import { formatPKR } from '../utils/pricing.js';
import { MenuItemCard } from '../components/MenuItemCard.jsx';

export function RestaurantPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    cartItems,
    activeRestaurant,
    totals,
    itemCount,
    updateQuantity,
    setIsCartOpen,
  } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const allRestaurants = await fetchRestaurants();
        const match = allRestaurants.find((r) => r.slug === slug || r.id === slug);
        if (!match) {
          if (mounted) setRestaurant(null);
          return;
        }
        const items = await fetchMenuItems(match.id);
        if (mounted) {
          setRestaurant(match);
          setMenuItems(items);
        }
      } catch {
        if (mounted) setRestaurant(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [slug]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(menuItems.map((i) => i.category)));
    return ['All', ...unique];
  }, [menuItems]);

  const visibleItems = useMemo(() => {
    if (selectedCategory === 'All') return menuItems;
    return menuItems.filter((item) => item.category === selectedCategory);
  }, [menuItems, selectedCategory]);

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10">
        <div className="h-64 animate-pulse rounded-3xl bg-white border border-amber-100" />
      </main>
    );
  }

  if (!restaurant) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold text-[#1C1917]">
          Restaurant not found
        </h1>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Marketplace
        </Link>
      </main>
    );
  }

  const cartBelongsHere = activeRestaurant?.id === restaurant.id;

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-10 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1C1917] hover:text-[#E11D48]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all restaurants
      </Link>

      {/* Restaurant Hero Banner */}
      <section className="overflow-hidden rounded-3xl border border-amber-100 bg-white shadow-card">
        <div className="relative h-52 sm:h-64 w-full">
          <img
            src={restaurant.image_url}
            alt={restaurant.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/80 via-[#1C1917]/30 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    restaurant.is_open ? 'bg-[#059669]' : 'bg-[#E11D48]'
                  }`}
                >
                  {restaurant.is_open ? 'Open for Delivery' : 'Currently Closed'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-extrabold text-[#1C1917]">
                  <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  {Number(restaurant.rating || 4.7).toFixed(1)}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-black">
                {restaurant.name}
              </h1>
              <p className="text-sm text-amber-100 mt-1">{restaurant.cuisine_summary}</p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 backdrop-blur-sm">
                <MapPin className="h-4 w-4 text-[#F59E0B]" />
                {restaurant.area}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 backdrop-blur-sm">
                <Clock className="h-4 w-4 text-[#F59E0B]" />
                {restaurant.delivery_time}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 backdrop-blur-sm">
                <Bike className="h-4 w-4 text-[#059669]" />
                Fee: {formatPKR(restaurant.delivery_fee)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Menu & Sticky Cart Split */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Category Filter Pills */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition ${
                  selectedCategory === cat
                    ? 'bg-[#E11D48] text-white shadow-pop'
                    : 'border border-amber-200 bg-white text-[#1C1917] hover:bg-amber-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {visibleItems.length === 0 ? (
            <div className="rounded-2xl border border-amber-100 bg-white p-8 text-center text-stone-600">
              No items in this category yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {visibleItems.map((item) => (
                <MenuItemCard key={item.id} item={item} restaurant={restaurant} />
              ))}
            </div>
          )}
        </div>

        {/* Desktop Persistent Side Cart */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-24 rounded-3xl border border-amber-200 bg-white p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b border-amber-100 pb-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#1C1917]">
                Your Order Basket
              </h2>
              <p className="text-xs text-stone-500">
                {activeRestaurant
                  ? `From ${activeRestaurant.name}`
                  : 'Add items to start your order'}
              </p>
            </div>
            <span className="rounded-full bg-[#F59E0B]/20 px-2.5 py-1 text-xs font-extrabold text-[#1C1917] tabular-nums">
              {itemCount} items
            </span>
          </div>

          {cartItems.length === 0 ? (
            <div className="py-8 text-center text-sm text-stone-500">
              Pick a smash burger or customize a Large drink to fill your cart!
            </div>
          ) : (
            <>
              {!cartBelongsHere && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-stone-700">
                  Your cart currently holds items from{' '}
                  <strong>{activeRestaurant?.name}</strong>. Adding an item here will prompt
                  to switch.
                </div>
              )}

              <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
                {cartItems.map((entry) => (
                  <div
                    key={entry.lineKey}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#FFFBEB] p-2.5 border border-amber-100"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#1C1917]">
                        {entry.name}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {entry.isDrink ? `${entry.selectedSize} • ` : ''}
                        {formatPKR(entry.unitPrice)}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1 rounded-full bg-white border border-amber-200 px-1 py-0.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(entry.lineKey, -1)}
                        className="p-1 text-[#1C1917] hover:text-[#E11D48]"
                        aria-label="Decrease"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[18px] text-center text-xs font-bold tabular-nums">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(entry.lineKey, 1)}
                        className="p-1 text-[#E11D48]"
                        aria-label="Increase"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 border-t border-amber-100 pt-3 text-xs">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#1C1917] tabular-nums">
                    {formatPKR(totals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Auto 15% GST</span>
                  <span className="font-bold text-[#1C1917] tabular-nums">
                    {formatPKR(totals.gstAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-[#1C1917] pt-1">
                  <span>Estimated Total</span>
                  <span className="text-[#E11D48] tabular-nums">
                    {formatPKR(totals.grandTotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full rounded-full bg-[#E11D48] py-3 text-sm font-extrabold text-white shadow-pop hover:bg-rose-700"
              >
                Review &amp; Checkout
              </button>
            </>
          )}
        </aside>
      </div>

      {/* Mobile Sticky Bottom Cart Bar */}
      {itemCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-amber-200 bg-white/95 p-3 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-full bg-[#E11D48] px-5 py-3 text-sm font-extrabold text-white shadow-pop"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              View Cart ({itemCount})
            </span>
            <span className="tabular-nums">{formatPKR(totals.grandTotal)}</span>
          </button>
        </div>
      )}
    </main>
  );
}
