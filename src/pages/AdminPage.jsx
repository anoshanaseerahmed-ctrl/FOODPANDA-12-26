import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  CupSoda,
  Database,
  Edit3,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Plus,
  RotateCcw,
  Store,
  Trash2,
  TrendingUp,
  UtensilsCrossed,
} from 'lucide-react';
import {
  DELIVERY_LOCATIONS,
  FOOD_CATEGORIES,
  ORDER_STATUSES,
} from '../constants/catalog.js';
import { useAuth } from '../context/AuthContext.jsx';
import { AdminAuthCard } from '../components/AdminAuthCard.jsx';
import {
  deleteMenuItem,
  deleteRestaurant,
  fetchMenuItems,
  fetchOrders,
  fetchRestaurants,
  getDataModeLabel,
  resetDemoData,
  saveMenuItem,
  saveRestaurant,
  seedSupabaseCatalog,
  updateOrderStatus,
} from '../services/dataService.js';
import { formatPKR } from '../utils/pricing.js';

const EMPTY_RESTAURANT = {
  id: null,
  name: '',
  area: 'Karachi - DHA',
  cuisine_summary: '',
  delivery_time: '25-35 mins',
  delivery_fee: 99,
  rating: 4.7,
  image_url: '',
  is_featured: false,
  is_open: true,
};

const EMPTY_ITEM = {
  id: null,
  restaurant_id: '',
  name: '',
  description: '',
  category: 'Smash Burgers',
  price: 550,
  is_drink: false,
  large_upcharge: 100,
  image_url: '',
  is_available: true,
};

export function AdminPage() {
  const { user, profile, isAdmin, authLoading, isSupabaseConfigured, signOut } =
    useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusNotice, setStatusNotice] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  // Restaurant form state
  const [restForm, setRestForm] = useState(EMPTY_RESTAURANT);
  const [showRestForm, setShowRestForm] = useState(false);

  // Menu Item form state
  const [itemForm, setItemForm] = useState(EMPTY_ITEM);
  const [showItemForm, setShowItemForm] = useState(false);
  const [filterRestaurantId, setFilterRestaurantId] = useState('all');

  async function loadAll() {
    setLoading(true);
    setErrorBanner('');
    try {
      const [rests, items, ords] = await Promise.all([
        fetchRestaurants(),
        fetchMenuItems(),
        fetchOrders(),
      ]);
      setRestaurants(rests);
      setMenuItems(items);
      setOrders(ords);
    } catch (err) {
      setErrorBanner(
        err?.message ||
          'Failed to load data from Supabase. Verify your tables and RLS policies in supabase/schema.sql.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user && isAdmin) {
      loadAll();
    }
  }, [user, isAdmin]);

  function flashNotice(msg) {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(''), 2800);
  }

  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce(
      (sum, o) => sum + Number(o.total_amount || 0),
      0
    );
    const pendingCount = orders.filter((o) => o.status === 'Pending').length;
    const activeRestaurants = restaurants.filter((r) => r.is_open).length;
    return {
      totalOrders: orders.length,
      totalRevenue,
      activeRestaurants,
      pendingCount,
    };
  }, [orders, restaurants]);

  const restaurantLookup = useMemo(() => {
    const map = {};
    restaurants.forEach((r) => {
      map[r.id] = r;
    });
    return map;
  }, [restaurants]);

  const filteredMenuItems = useMemo(() => {
    if (filterRestaurantId === 'all') return menuItems;
    return menuItems.filter((i) => i.restaurant_id === filterRestaurantId);
  }, [menuItems, filterRestaurantId]);

  if (authLoading) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <div className="h-80 animate-pulse rounded-3xl border border-amber-200 bg-white" />
      </main>
    );
  }

  // Strictly require authentication + admin role before rendering Dashboard
  if (!user || !isAdmin) {
    return <AdminAuthCard />;
  }

  // Restaurant CRUD Handlers
  async function handleSaveRestaurant(e) {
    e.preventDefault();
    if (!restForm.name.trim() || !restForm.cuisine_summary.trim()) return;
    setErrorBanner('');
    try {
      await saveRestaurant(restForm);
      setShowRestForm(false);
      setRestForm(EMPTY_RESTAURANT);
      await loadAll();
      flashNotice(restForm.id ? 'Restaurant updated!' : 'New restaurant added!');
    } catch (err) {
      setErrorBanner(err?.message || 'Could not save restaurant.');
    }
  }

  async function handleToggleRestaurantOpen(rest) {
    setErrorBanner('');
    try {
      await saveRestaurant({ ...rest, is_open: !rest.is_open });
      await loadAll();
      flashNotice(`${rest.name} marked ${!rest.is_open ? 'Open' : 'Closed'}`);
    } catch (err) {
      setErrorBanner(err?.message || 'Could not update restaurant status.');
    }
  }

  async function handleDeleteRestaurant(id, name) {
    if (!window.confirm(`Delete "${name}" and all of its menu items?`)) return;
    setErrorBanner('');
    try {
      await deleteRestaurant(id);
      await loadAll();
      flashNotice(`Deleted ${name}`);
    } catch (err) {
      setErrorBanner(err?.message || 'Could not delete restaurant.');
    }
  }

  // Menu Item CRUD Handlers
  function openNewItemModal() {
    setItemForm({
      ...EMPTY_ITEM,
      restaurant_id: restaurants[0]?.id || '',
    });
    setShowItemForm(true);
  }

  async function handleSaveMenuItem(e) {
    e.preventDefault();
    if (!itemForm.name.trim() || !itemForm.restaurant_id) return;
    setErrorBanner('');
    try {
      await saveMenuItem(itemForm);
      setShowItemForm(false);
      setItemForm(EMPTY_ITEM);
      await loadAll();
      flashNotice(itemForm.id ? 'Menu item updated!' : 'New menu item added!');
    } catch (err) {
      setErrorBanner(err?.message || 'Could not save menu item.');
    }
  }

  async function handleDeleteMenuItem(id, name) {
    if (!window.confirm(`Remove "${name}" from menu?`)) return;
    setErrorBanner('');
    try {
      await deleteMenuItem(id);
      await loadAll();
      flashNotice(`Removed ${name}`);
    } catch (err) {
      setErrorBanner(err?.message || 'Could not delete menu item.');
    }
  }

  // Order Status Handler
  async function handleOrderStatusChange(orderId, nextStatus) {
    setErrorBanner('');
    try {
      await updateOrderStatus(orderId, nextStatus);
      await loadAll();
      flashNotice(`Order status updated to "${nextStatus}"`);
    } catch (err) {
      setErrorBanner(err?.message || 'Could not update order status.');
    }
  }

  async function handleSeedCatalog() {
    setErrorBanner('');
    try {
      if (isSupabaseConfigured) {
        const res = await seedSupabaseCatalog();
        await loadAll();
        flashNotice(
          `Seeded ${res.restaurantsCount} restaurants & ${res.itemsCount} menu items to Supabase!`
        );
      } else {
        resetDemoData();
        await loadAll();
        flashNotice('Demo seed data restored!');
      }
    } catch (err) {
      setErrorBanner(err?.message || 'Could not seed restaurants to Supabase.');
    }
  }

  const areaOptions = DELIVERY_LOCATIONS.filter((l) => l !== 'All Areas');
  const categoryOptions = FOOD_CATEGORIES.filter((c) => c !== 'All');

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-amber-200 bg-white p-6 shadow-card">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#1C1917] px-3 py-1 text-xs font-extrabold text-white">
              Admin Control Center
            </span>
            <span className="rounded-full bg-[#059669]/15 px-3 py-1 text-xs font-bold text-[#059669]">
              {getDataModeLabel()}
            </span>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-[#1C1917]">
              {profile?.email || user.email}
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-black text-[#1C1917]">
            1Bite Marketplace Management
          </h1>
          <p className="text-sm text-stone-600">
            Manage partner restaurants, food &amp; drink menus, and live customer order statuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {statusNotice && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-3.5 py-1.5 text-xs font-bold text-white shadow">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {statusNotice}
            </span>
          )}

          {isSupabaseConfigured ? (
            <button
              type="button"
              onClick={handleSeedCatalog}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-[#FFFBEB] px-4 py-2 text-xs font-bold text-[#1C1917] hover:border-[#059669]"
            >
              <Database className="h-3.5 w-3.5 text-[#059669]" />
              Seed Sample Catalog
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSeedCatalog}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-[#FFFBEB] px-4 py-2 text-xs font-bold text-[#1C1917] hover:border-[#E11D48]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Seed Data
            </button>
          )}

          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-extrabold text-[#E11D48] hover:bg-rose-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {errorBanner && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-[#E11D48]">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'restaurants', label: `Restaurants (${restaurants.length})`, icon: Store },
          { id: 'menu', label: `Menu Items (${menuItems.length})`, icon: UtensilsCrossed },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ClipboardList },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-extrabold transition ${
                active
                  ? 'bg-[#E11D48] text-white shadow-pop'
                  : 'border border-amber-200 bg-white text-[#1C1917] hover:bg-amber-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-3xl border border-amber-100 bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-stone-500">
                  Total Orders
                </span>
                <ClipboardList className="h-5 w-5 text-[#E11D48]" />
              </div>
              <p className="mt-2 font-display text-3xl font-black text-[#1C1917] tabular-nums">
                {metrics.totalOrders}
              </p>
              <p className="mt-1 text-xs text-stone-500">All-time COD orders</p>
            </div>

            <div className="rounded-3xl border border-amber-100 bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-stone-500">
                  Gross Revenue
                </span>
                <TrendingUp className="h-5 w-5 text-[#059669]" />
              </div>
              <p className="mt-2 font-display text-3xl font-black text-[#059669] tabular-nums">
                {formatPKR(metrics.totalRevenue)}
              </p>
              <p className="mt-1 text-xs text-stone-500">Incl. 15% GST &amp; Delivery</p>
            </div>

            <div className="rounded-3xl border border-amber-100 bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-stone-500">
                  Active Restaurants
                </span>
                <Store className="h-5 w-5 text-[#F59E0B]" />
              </div>
              <p className="mt-2 font-display text-3xl font-black text-[#1C1917] tabular-nums">
                {metrics.activeRestaurants} / {restaurants.length}
              </p>
              <p className="mt-1 text-xs text-stone-500">Currently open outlets</p>
            </div>

            <div className="rounded-3xl border border-amber-100 bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-stone-500">
                  Pending Orders
                </span>
                <Clock className="h-5 w-5 text-[#E11D48]" />
              </div>
              <p className="mt-2 font-display text-3xl font-black text-[#E11D48] tabular-nums">
                {metrics.pendingCount}
              </p>
              <p className="mt-1 text-xs text-stone-500">Awaiting kitchen prep</p>
            </div>
          </div>

          <div className="rounded-3xl border border-amber-100 bg-white p-6 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-extrabold text-[#1C1917]">
                Recent Orders Quick View
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className="text-xs font-bold text-[#E11D48] hover:underline"
              >
                Manage All Orders →
              </button>
            </div>
            {orders.length === 0 ? (
              <p className="text-sm text-stone-500">No orders yet.</p>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 4).map((ord) => (
                  <div
                    key={ord.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFFBEB] p-3.5 border border-amber-100"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-[#1C1917]">
                        #{ord.order_number} • {ord.customer_name}
                      </p>
                      <p className="text-xs text-stone-600">
                        {ord.restaurant_name} ({ord.delivery_area}) •{' '}
                        {formatPKR(ord.total_amount)}
                      </p>
                    </div>
                    <select
                      value={ord.status}
                      onChange={(e) => handleOrderStatusChange(ord.id, e.target.value)}
                      className="rounded-full border border-amber-200 bg-white px-3 py-1.5 text-xs font-bold text-[#1C1917]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: RESTAURANTS CRUD */}
      {activeTab === 'restaurants' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-extrabold text-[#1C1917]">
              Partner Restaurants &amp; Drink Bars
            </h2>
            <button
              type="button"
              onClick={() => {
                setRestForm(EMPTY_RESTAURANT);
                setShowRestForm(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E11D48] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-pop hover:bg-rose-700"
            >
              <Plus className="h-4 w-4" />
              Add Restaurant
            </button>
          </div>

          {showRestForm && (
            <form
              onSubmit={handleSaveRestaurant}
              className="rounded-3xl border-2 border-[#E11D48]/30 bg-white p-6 shadow-card space-y-4"
            >
              <h3 className="font-display text-lg font-extrabold text-[#1C1917]">
                {restForm.id ? `Edit ${restForm.name}` : 'Create New Restaurant'}
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">
                    Restaurant Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={restForm.name}
                    onChange={(e) => setRestForm({ ...restForm, name: e.target.value })}
                    placeholder="e.g., Gulshan Burger Lab"
                    className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">
                    Delivery Zone *
                  </label>
                  <select
                    value={restForm.area}
                    onChange={(e) => setRestForm({ ...restForm, area: e.target.value })}
                    className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm font-semibold"
                  >
                    {areaOptions.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">
                    Cuisine Summary *
                  </label>
                  <input
                    required
                    type="text"
                    value={restForm.cuisine_summary}
                    onChange={(e) =>
                      setRestForm({ ...restForm, cuisine_summary: e.target.value })
                    }
                    placeholder="Smash Burgers • Chilled Shakes"
                    className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">
                    Delivery ETA
                  </label>
                  <input
                    type="text"
                    value={restForm.delivery_time}
                    onChange={(e) =>
                      setRestForm({ ...restForm, delivery_time: e.target.value })
                    }
                    className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">
                    Delivery Fee (PKR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={restForm.delivery_fee}
                    onChange={(e) =>
                      setRestForm({ ...restForm, delivery_fee: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">
                    Image URL (optional)
                  </label>
                  <input
                    type="url"
                    value={restForm.image_url}
                    onChange={(e) =>
                      setRestForm({ ...restForm, image_url: e.target.value })
                    }
                    placeholder="https://images.unsplash.com/..."
                    className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={restForm.is_open}
                    onChange={(e) =>
                      setRestForm({ ...restForm, is_open: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#059669]"
                  />
                  Open for Orders
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={restForm.is_featured}
                    onChange={(e) =>
                      setRestForm({ ...restForm, is_featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#F59E0B]"
                  />
                  Featured on Homepage
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="rounded-full bg-[#E11D48] px-6 py-2 text-sm font-extrabold text-white shadow-pop"
                >
                  Save Restaurant
                </button>
                <button
                  type="button"
                  onClick={() => setShowRestForm(false)}
                  className="rounded-full border border-stone-300 px-5 py-2 text-sm font-bold text-stone-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {restaurants.map((rest) => (
              <div
                key={rest.id}
                className="flex items-start justify-between gap-4 rounded-3xl border border-amber-100 bg-white p-5 shadow-card"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <img
                    src={rest.image_url}
                    alt={rest.name}
                    className="h-16 w-16 rounded-2xl object-cover shrink-0 bg-amber-50"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-extrabold text-[#1C1917] truncate">
                      {rest.name}
                    </h3>
                    <p className="text-xs font-bold text-[#E11D48]">{rest.area}</p>
                    <p className="text-xs text-stone-600 truncate mt-0.5">
                      {rest.cuisine_summary}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleRestaurantOpen(rest)}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          rest.is_open
                            ? 'bg-[#059669]/15 text-[#059669]'
                            : 'bg-stone-200 text-stone-700'
                        }`}
                      >
                        {rest.is_open ? 'Open (Click to Close)' : 'Closed (Click to Open)'}
                      </button>
                      <span className="text-[11px] font-semibold text-stone-500">
                        Fee {formatPKR(rest.delivery_fee)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setRestForm(rest);
                      setShowRestForm(true);
                    }}
                    aria-label={`Edit ${rest.name}`}
                    className="rounded-xl border border-amber-200 p-2 text-stone-700 hover:bg-amber-50"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRestaurant(rest.id, rest.name)}
                    aria-label={`Delete ${rest.name}`}
                    className="rounded-xl border border-rose-200 p-2 text-[#E11D48] hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: MENU ITEMS CRUD */}
      {activeTab === 'menu' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-xl font-extrabold text-[#1C1917]">
                Menu &amp; Drink Items
              </h2>
              <select
                value={filterRestaurantId}
                onChange={(e) => setFilterRestaurantId(e.target.value)}
                className="rounded-full border border-amber-200 bg-white px-4 py-2 text-xs font-bold text-[#1C1917]"
              >
                <option value="all">All Restaurants</option>
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={openNewItemModal}
              disabled={restaurants.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E11D48] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-pop hover:bg-rose-700 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Add Menu Item
            </button>
          </div>

          {showItemForm && (
            <form
              onSubmit={handleSaveMenuItem}
              className="rounded-3xl border-2 border-[#059669]/30 bg-white p-6 shadow-card space-y-4"
            >
              <h3 className="font-display text-lg font-extrabold text-[#1C1917]">
                {itemForm.id ? `Edit ${itemForm.name}` : 'Add Food or Drink Item'}
              </h3>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">
                    Restaurant *
                  </label>
                  <select
                    required
                    value={itemForm.restaurant_id}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, restaurant_id: e.target.value })
                    }
                    className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm font-semibold"
                  >
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">
                    Item Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={itemForm.name}
                    onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                    placeholder="e.g., Mint Lime Mojito"
                    className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">
                    Category *
                  </label>
                  <select
                    value={itemForm.category}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm font-semibold"
                  >
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">
                    Base / Regular Price (PKR) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={itemForm.price}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, price: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-600 mb-1">
                    Description *
                  </label>
                  <input
                    required
                    type="text"
                    value={itemForm.description}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, description: e.target.value })
                    }
                    placeholder="Short appetizing description..."
                    className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">
                    Image URL (optional)
                  </label>
                  <input
                    type="url"
                    value={itemForm.image_url}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, image_url: e.target.value })
                    }
                    placeholder="https://images.unsplash.com/..."
                    className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-5 sm:col-span-2 pt-2">
                  <label className="inline-flex items-center gap-2 text-sm font-bold text-[#059669]">
                    <input
                      type="checkbox"
                      checked={itemForm.is_drink}
                      onChange={(e) =>
                        setItemForm({ ...itemForm, is_drink: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#059669]"
                    />
                    Drink Item (Enable Regular / Large +Rs. 100 Toggle)
                  </label>

                  {itemForm.is_drink && (
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-stone-600">
                        Large Upcharge (Rs.):
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={itemForm.large_upcharge}
                        onChange={(e) =>
                          setItemForm({
                            ...itemForm,
                            large_upcharge: Number(e.target.value),
                          })
                        }
                        className="w-24 rounded-xl border border-amber-200 px-2.5 py-1 text-sm"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="rounded-full bg-[#059669] px-6 py-2 text-sm font-extrabold text-white shadow"
                >
                  Save Menu Item
                </button>
                <button
                  type="button"
                  onClick={() => setShowItemForm(false)}
                  className="rounded-full border border-stone-300 px-5 py-2 text-sm font-bold text-stone-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMenuItems.map((item) => {
              const parent = restaurantLookup[item.restaurant_id];
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-amber-100 bg-white p-4 shadow-card"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-16 w-16 rounded-xl object-cover shrink-0 bg-amber-50"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-bold text-[#E11D48]">
                        {parent?.name || 'Unknown Outlet'}
                      </span>
                      <h3 className="font-display text-base font-extrabold text-[#1C1917] leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">{item.category}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-amber-100 pt-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-[#1C1917] tabular-nums">
                        {formatPKR(item.price)}
                      </span>
                      {item.is_drink && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#059669]/10 px-2 py-0.5 text-[10px] font-bold text-[#059669]">
                          <CupSoda className="h-3 w-3" />
                          +Rs. {item.large_upcharge ?? 100} Large
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setItemForm(item);
                          setShowItemForm(true);
                        }}
                        aria-label={`Edit ${item.name}`}
                        className="rounded-lg border border-amber-200 p-1.5 text-stone-700 hover:bg-amber-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMenuItem(item.id, item.name)}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-lg border border-rose-200 p-1.5 text-[#E11D48] hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ORDERS MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-extrabold text-[#1C1917]">
            Customer Orders &amp; Status Dispatch
          </h2>

          {loading ? (
            <div className="h-40 animate-pulse rounded-3xl bg-white" />
          ) : orders.length === 0 ? (
            <div className="rounded-3xl border border-amber-100 bg-white p-10 text-center text-stone-500">
              No customer orders yet.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-3xl border border-amber-100 bg-white p-5 sm:p-6 shadow-card space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-100 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-xl font-black text-[#1C1917]">
                          #{order.order_number}
                        </span>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-[#1C1917]">
                          {order.restaurant_name}
                        </span>
                        <Link
                          to={`/order/${order.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#059669] hover:underline"
                        >
                          View Tracker <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-stone-700">
                        {order.customer_name} • {order.customer_phone}
                      </p>
                      <p className="text-xs text-stone-500">
                        {order.delivery_area} — {order.delivery_address}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="text-left md:text-right">
                        <p className="text-xs text-stone-500">
                          Total (incl. {formatPKR(order.gst_amount)} GST)
                        </p>
                        <p className="font-display text-xl font-black text-[#E11D48] tabular-nums">
                          {formatPKR(order.total_amount)}
                        </p>
                      </div>

                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleOrderStatusChange(order.id, e.target.value)
                        }
                        aria-label={`Update status for ${order.order_number}`}
                        className="rounded-full border-2 border-[#E11D48]/30 bg-[#FFFBEB] px-4 py-2 text-xs font-extrabold text-[#1C1917] focus:border-[#E11D48] focus:outline-none"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Line Items */}
                  <div className="flex flex-wrap gap-2">
                    {(order.items || []).map((it) => (
                      <span
                        key={it.id}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFFBEB] border border-amber-100 px-3 py-1.5 text-xs font-semibold text-[#1C1917]"
                      >
                        <strong>{it.quantity}x</strong> {it.item_name}
                        {it.selected_size && it.selected_size !== 'Standard' && (
                          <span className="text-[#059669] font-bold">
                            ({it.selected_size})
                          </span>
                        )}
                      </span>
                    ))}
                    {order.promo_code && (
                      <span className="inline-flex items-center rounded-xl bg-[#059669]/10 px-3 py-1.5 text-xs font-bold text-[#059669]">
                        Promo: {order.promo_code} (-{formatPKR(order.discount_amount)})
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
