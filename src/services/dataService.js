import { SEED_MENU_ITEMS, SEED_ORDERS, SEED_RESTAURANTS } from '../data/seedData.js';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';

const KEYS = {
  restaurants: 'onebite_restaurants_v1',
  menuItems: 'onebite_menu_items_v1',
  orders: 'onebite_orders_v1',
};

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return structuredClone(fallback);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

function generateId(prefix) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function slugify(text) {
  return String(text || 'outlet')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getDataModeLabel() {
  return isSupabaseConfigured ? 'Supabase Cloud' : 'Demo Mode (LocalStorage)';
}

export async function fetchRestaurants() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        return data;
      }
    } catch {
      // Fall back smoothly to LocalStorage
    }
  }
  return readLocal(KEYS.restaurants, SEED_RESTAURANTS);
}

export async function fetchMenuItems(restaurantId = null) {
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('menu_items').select('*').order('created_at', { ascending: true });
      if (restaurantId) query = query.eq('restaurant_id', restaurantId);
      const { data, error } = await query;
      if (!error && Array.isArray(data) && data.length > 0) {
        return data;
      }
    } catch {
      // Fall back smoothly
    }
  }
  const allItems = readLocal(KEYS.menuItems, SEED_MENU_ITEMS);
  return restaurantId ? allItems.filter((item) => item.restaurant_id === restaurantId) : allItems;
}

export async function saveRestaurant(payload) {
  const cleanPayload = {
    name: payload.name.trim(),
    slug: payload.slug || `${slugify(payload.name)}-${Math.floor(100 + Math.random() * 899)}`,
    city: payload.city || (payload.area?.startsWith('Karachi') ? 'Karachi' : payload.area),
    area: payload.area,
    cuisine_summary: payload.cuisine_summary.trim(),
    delivery_time: payload.delivery_time || '25-35 mins',
    delivery_fee: Number(payload.delivery_fee ?? 99),
    rating: Number(payload.rating ?? 4.7),
    image_url:
      payload.image_url?.trim() ||
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1000&q=80',
    is_featured: Boolean(payload.is_featured),
    is_open: payload.is_open !== undefined ? Boolean(payload.is_open) : true,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      if (payload.id) {
        const { data, error } = await supabase
          .from('restaurants')
          .update(cleanPayload)
          .eq('id', payload.id)
          .select()
          .single();
        if (!error && data) return data;
      } else {
        const { data, error } = await supabase
          .from('restaurants')
          .insert(cleanPayload)
          .select()
          .single();
        if (!error && data) return data;
      }
    } catch {
      // Fallback below
    }
  }

  const list = readLocal(KEYS.restaurants, SEED_RESTAURANTS);
  if (payload.id) {
    const updated = list.map((r) => (r.id === payload.id ? { ...r, ...cleanPayload } : r));
    writeLocal(KEYS.restaurants, updated);
    return updated.find((r) => r.id === payload.id);
  }
  const created = { id: generateId('rest'), ...cleanPayload };
  writeLocal(KEYS.restaurants, [created, ...list]);
  return created;
}

export async function deleteRestaurant(restaurantId) {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('restaurants').delete().eq('id', restaurantId);
    } catch {
      // Fallback below
    }
  }
  const nextRestaurants = readLocal(KEYS.restaurants, SEED_RESTAURANTS).filter(
    (r) => r.id !== restaurantId
  );
  const nextItems = readLocal(KEYS.menuItems, SEED_MENU_ITEMS).filter(
    (i) => i.restaurant_id !== restaurantId
  );
  writeLocal(KEYS.restaurants, nextRestaurants);
  writeLocal(KEYS.menuItems, nextItems);
}

export async function saveMenuItem(payload) {
  const cleanItem = {
    restaurant_id: payload.restaurant_id,
    name: payload.name.trim(),
    description: payload.description.trim(),
    category: payload.category,
    price: Number(payload.price),
    is_drink: Boolean(payload.is_drink),
    large_upcharge: payload.is_drink ? Number(payload.large_upcharge ?? 100) : 0,
    image_url:
      payload.image_url?.trim() ||
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    is_available: payload.is_available !== undefined ? Boolean(payload.is_available) : true,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      if (payload.id) {
        const { data, error } = await supabase
          .from('menu_items')
          .update(cleanItem)
          .eq('id', payload.id)
          .select()
          .single();
        if (!error && data) return data;
      } else {
        const { data, error } = await supabase
          .from('menu_items')
          .insert(cleanItem)
          .select()
          .single();
        if (!error && data) return data;
      }
    } catch {
      // Fallback below
    }
  }

  const list = readLocal(KEYS.menuItems, SEED_MENU_ITEMS);
  if (payload.id) {
    const updated = list.map((m) => (m.id === payload.id ? { ...m, ...cleanItem } : m));
    writeLocal(KEYS.menuItems, updated);
    return updated.find((m) => m.id === payload.id);
  }
  const created = { id: generateId('item'), ...cleanItem };
  writeLocal(KEYS.menuItems, [...list, created]);
  return created;
}

export async function deleteMenuItem(itemId) {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('menu_items').delete().eq('id', itemId);
    } catch {
      // Fallback below
    }
  }
  const next = readLocal(KEYS.menuItems, SEED_MENU_ITEMS).filter((m) => m.id !== itemId);
  writeLocal(KEYS.menuItems, next);
}

export async function fetchOrders() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        return data.map((ord) => ({ ...ord, items: ord.order_items || [] }));
      }
    } catch {
      // Fallback below
    }
  }
  const orders = readLocal(KEYS.orders, SEED_ORDERS);
  return [...orders].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function fetchOrderById(orderId) {
  const orders = await fetchOrders();
  return orders.find((o) => o.id === orderId || o.order_number === orderId) || null;
}

export async function createOrder(orderPayload, cartItems) {
  const orderNumber = `1B-${Math.floor(1000 + Math.random() * 9000)}`;
  const orderRecord = {
    order_number: orderNumber,
    restaurant_id: orderPayload.restaurant_id,
    restaurant_name: orderPayload.restaurant_name,
    customer_name: orderPayload.customer_name.trim(),
    customer_phone: orderPayload.customer_phone.trim(),
    delivery_area: orderPayload.delivery_area,
    delivery_address: orderPayload.delivery_address.trim(),
    notes: orderPayload.notes?.trim() || '',
    promo_code: orderPayload.promo_code || null,
    subtotal: orderPayload.subtotal,
    discount_amount: orderPayload.discount_amount,
    gst_amount: orderPayload.gst_amount,
    delivery_fee: orderPayload.delivery_fee,
    total_amount: orderPayload.total_amount,
    status: 'Pending',
  };

  const formattedItems = cartItems.map((item) => ({
    id: generateId('oi'),
    menu_item_id: item.menuItemId,
    item_name: item.name,
    selected_size: item.selectedSize,
    unit_price: item.unitPrice,
    quantity: item.quantity,
    line_total: item.unitPrice * item.quantity,
  }));

  if (isSupabaseConfigured && supabase) {
    try {
      const { data: insertedOrder, error } = await supabase
        .from('orders')
        .insert(orderRecord)
        .select()
        .single();

      if (!error && insertedOrder) {
        const rows = formattedItems.map((it) => ({
          order_id: insertedOrder.id,
          menu_item_id: it.menu_item_id,
          item_name: it.item_name,
          selected_size: it.selected_size,
          unit_price: it.unit_price,
          quantity: it.quantity,
          line_total: it.line_total,
        }));
        await supabase.from('order_items').insert(rows);
        return { ...insertedOrder, items: formattedItems };
      }
    } catch {
      // Fall back to LocalStorage seamlessly
    }
  }

  const localOrder = {
    id: generateId('ord'),
    ...orderRecord,
    created_at: new Date().toISOString(),
    items: formattedItems,
  };
  const existing = readLocal(KEYS.orders, SEED_ORDERS);
  writeLocal(KEYS.orders, [localOrder, ...existing]);
  return localOrder;
}

export async function updateOrderStatus(orderId, nextStatus) {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('orders').update({ status: nextStatus }).eq('id', orderId);
    } catch {
      // Fallback below
    }
  }
  const orders = readLocal(KEYS.orders, SEED_ORDERS);
  const updated = orders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o));
  writeLocal(KEYS.orders, updated);
  return updated.find((o) => o.id === orderId) || null;
}

export function resetDemoData() {
  writeLocal(KEYS.restaurants, SEED_RESTAURANTS);
  writeLocal(KEYS.menuItems, SEED_MENU_ITEMS);
  writeLocal(KEYS.orders, SEED_ORDERS);
}
