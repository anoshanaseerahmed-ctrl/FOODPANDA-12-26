import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  Flame,
  MapPin,
  Sparkles,
  Store,
  CupSoda,
} from 'lucide-react';
import { FOOD_CATEGORIES, DELIVERY_LOCATIONS } from '../constants/catalog.js';
import { useCart } from '../context/CartContext.jsx';
import { fetchMenuItems, fetchRestaurants } from '../services/dataService.js';
import { RestaurantCard } from '../components/RestaurantCard.jsx';
import { MenuItemCard } from '../components/MenuItemCard.jsx';

export function HomePage() {
  const { selectedArea, setSelectedArea, searchQuery, setSearchQuery } = useCart();
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [copiedPromo, setCopiedPromo] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const [restData, itemData] = await Promise.all([
          fetchRestaurants(),
          fetchMenuItems(),
        ]);
        if (mounted) {
          setRestaurants(restData);
          setMenuItems(itemData);
        }
      } catch {
        if (mounted) {
          setRestaurants([]);
          setMenuItems([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  function handleCopyPromo() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('1BITE20').catch(() => {});
    }
    setCopiedPromo(true);
    setTimeout(() => setCopiedPromo(false), 2000);
  }

  const restaurantMap = useMemo(() => {
    const map = {};
    restaurants.forEach((r) => {
      map[r.id] = r;
    });
    return map;
  }, [restaurants]);

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return restaurants.filter((rest) => {
      const areaMatches =
        selectedArea === 'All Areas' ||
        rest.area === selectedArea ||
        rest.city === selectedArea;
      if (!areaMatches) return false;

      const restItems = menuItems.filter((item) => item.restaurant_id === rest.id);
      const categoryMatches =
        activeCategory === 'All' ||
        restItems.some((item) => item.category === activeCategory);
      if (!categoryMatches) return false;

      if (!q) return true;
      const nameMatch =
        rest.name.toLowerCase().includes(q) ||
        rest.cuisine_summary.toLowerCase().includes(q) ||
        rest.area.toLowerCase().includes(q);
      const dishMatch = restItems.some(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      );
      return nameMatch || dishMatch;
    });
  }, [restaurants, menuItems, selectedArea, activeCategory, searchQuery]);

  const matchingDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const shouldShowDishes = activeCategory !== 'All' || q.length > 0;
    if (!shouldShowDishes) return [];

    return menuItems
      .filter((item) => {
        const parent = restaurantMap[item.restaurant_id];
        if (!parent) return false;
        const areaMatches =
          selectedArea === 'All Areas' ||
          parent.area === selectedArea ||
          parent.city === selectedArea;
        if (!areaMatches) return false;

        const categoryMatches =
          activeCategory === 'All' || item.category === activeCategory;
        if (!categoryMatches) return false;

        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          parent.name.toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [menuItems, restaurantMap, selectedArea, activeCategory, searchQuery]);

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 space-y-10">
      {/* Appetizing Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1C1917] via-[#292524] to-[#E11D48] p-6 sm:p-10 text-white shadow-xl">
        <div className="absolute -right-14 -top-14 h-56 w-56 rounded-full bg-[#F59E0B]/20 blur-2xl" />
        <div className="absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-[#059669]/25 blur-2xl" />

        <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] px-3 py-1 text-xs font-extrabold text-[#1C1917]">
                <Flame className="h-3.5 w-3.5" />
                Karachi • Lahore • Islamabad
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-3 py-1 text-xs font-extrabold text-white">
                <CupSoda className="h-3.5 w-3.5" />
                Large Drinks +Rs. 100
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-[1.1]">
              One Bite of Melted Cheddar.{' '}
              <span className="text-[#F59E0B]">Ice-Cold Fizz</span> on the Side.
            </h1>

            <p className="max-w-2xl text-sm sm:text-base text-amber-50/90 leading-relaxed">
              Explore curated smash burgers, spicy desi feasts, crispy broast deals, and chilled
              mojitos across Korangi, DHA, Clifton, Gulshan-e-Iqbal, Lahore &amp; Islamabad.
            </p>

            {/* Quick Promo Code Pill */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleCopyPromo}
                className="inline-flex items-center gap-2.5 rounded-2xl border-2 border-dashed border-[#F59E0B] bg-white/10 px-4 py-2.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <Sparkles className="h-4 w-4 text-[#F59E0B]" />
                <span>
                  Promo Code: <strong className="text-[#F59E0B]">1BITE20</strong> (20% OFF)
                </span>
                {copiedPromo ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-2 py-0.5 text-[11px]">
                    <Check className="h-3 w-3" /> Copied
                  </span>
                ) : (
                  <Copy className="h-4 w-4 text-amber-200" />
                )}
              </button>

              <a
                href="#restaurants-grid"
                className="inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-6 py-3 text-sm font-extrabold text-white shadow-pop transition hover:bg-rose-600"
              >
                Order Now
              </a>
            </div>
          </div>

          {/* Zone Quick Pills Card */}
          <div className="lg:col-span-4 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#F59E0B]">
              <MapPin className="h-4 w-4" />
              Select Delivery Zone
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {DELIVERY_LOCATIONS.map((zone) => (
                <button
                  key={zone}
                  type="button"
                  onClick={() => setSelectedArea(zone)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    selectedArea === zone
                      ? 'bg-[#F59E0B] text-[#1C1917] shadow'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {zone.replace('Karachi - ', '')}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-amber-100/80">
              Transparent 15% GST &amp; Cash on Delivery across every zone.
            </p>
          </div>
        </div>
      </section>

      {/* Food & Drink Category Filter Pills */}
      <section aria-label="Food and drink categories" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1C1917]">
            Craving Something Specific?
          </h2>
          {(activeCategory !== 'All' || selectedArea !== 'All Areas' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setSelectedArea('All Areas');
                setSearchQuery('');
              }}
              className="text-xs font-bold text-[#E11D48] hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-1">
          {FOOD_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            const isDrinkCat =
              category.includes('Sodas') || category.includes('Shakes');
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 rounded-full px-4 py-2.5 text-xs sm:text-sm font-bold transition ${
                  isActive
                    ? isDrinkCat
                      ? 'bg-[#059669] text-white shadow-md'
                      : 'bg-[#E11D48] text-white shadow-pop'
                    : 'border border-amber-200 bg-white text-[#1C1917] hover:border-[#F59E0B] hover:bg-amber-50'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Matching Dishes (shown when searching or filtering by category) */}
      {matchingDishes.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1C1917]">
              Quick Picks in{' '}
              <span className="text-[#E11D48]">
                {activeCategory !== 'All' ? activeCategory : `"${searchQuery}"`}
              </span>
            </h2>
            <span className="text-xs font-semibold text-stone-500">
              Customize drinks &amp; add directly
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchingDishes.map((item) => {
              const parent = restaurantMap[item.restaurant_id];
              return (
                <div key={item.id} className="space-y-1.5">
                  <Link
                    to={`/restaurant/${parent.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] hover:underline px-1"
                  >
                    <Store className="h-3.5 w-3.5" />
                    {parent.name} ({parent.area})
                  </Link>
                  <MenuItemCard item={item} restaurant={parent} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Partner Restaurants & Drink Bars Grid */}
      <section id="restaurants-grid" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#1C1917]">
              Partner Restaurants &amp; Drink Bars
            </h2>
            <p className="text-sm text-stone-600">
              Showing {filteredRestaurants.length} outlet
              {filteredRestaurants.length === 1 ? '' : 's'}
              {selectedArea !== 'All Areas' ? ` in ${selectedArea}` : ' across all zones'}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 animate-pulse rounded-3xl bg-white border border-amber-100"
              />
            ))}
          </div>
        ) : filteredRestaurants.length === 0 ? (
          <div className="rounded-3xl border border-amber-200 bg-white p-10 text-center shadow-card">
            <h3 className="font-display text-xl font-extrabold text-[#1C1917]">
              No matching outlets found
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Try clearing your search or switching back to &ldquo;All Areas&rdquo;.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedArea('All Areas');
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="rounded-full bg-[#E11D48] px-6 py-2.5 text-sm font-bold text-white shadow-pop hover:bg-rose-700"
              >
                Show All Restaurants
              </button>
              {restaurants.length === 0 && (
                <Link
                  to="/admin"
                  className="rounded-full border border-amber-200 bg-[#FFFBEB] px-6 py-2.5 text-sm font-bold text-[#1C1917] hover:border-[#059669]"
                >
                  Open Admin to Seed Catalog
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
