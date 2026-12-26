import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_DELIVERY_FEE } from '../constants/catalog.js';
import {
  addOrIncrementCartItem,
  canAddToCart,
  updateCartItemQuantity,
} from '../utils/cartRules.js';
import { calculateOrderTotals, validatePromoCode } from '../utils/pricing.js';

const CartContext = createContext(null);

const STORAGE_CART_KEY = 'onebite_cart_v1';
const STORAGE_PROMO_KEY = 'onebite_promo_v1';
const STORAGE_AREA_KEY = 'onebite_selected_area_v1';

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [promoCode, setPromoCode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_PROMO_KEY) || '';
    } catch {
      return '';
    }
  });

  const [selectedArea, setSelectedArea] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_AREA_KEY) || 'All Areas';
    } catch {
      return 'All Areas';
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [pendingSwitch, setPendingSwitch] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage error
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROMO_KEY, promoCode);
    } catch {
      // Ignore storage error
    }
  }, [promoCode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_AREA_KEY, selectedArea);
    } catch {
      // Ignore storage error
    }
  }, [selectedArea]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const activeRestaurant = useMemo(() => {
    if (!cartItems.length) return null;
    return {
      id: cartItems[0].restaurantId,
      name: cartItems[0].restaurantName,
      slug: cartItems[0].restaurantSlug,
      deliveryFee: cartItems[0].deliveryFee ?? DEFAULT_DELIVERY_FEE,
    };
  }, [cartItems]);

  const totals = useMemo(() => {
    const deliveryFee = activeRestaurant?.deliveryFee ?? DEFAULT_DELIVERY_FEE;
    return calculateOrderTotals(cartItems, promoCode, deliveryFee);
  }, [cartItems, promoCode, activeRestaurant]);

  const itemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  function addToCart(restaurant, item, selectedSize = 'Regular') {
    if (!canAddToCart(cartItems, restaurant.id)) {
      setPendingSwitch({ restaurant, item, selectedSize });
      return false;
    }
    setCartItems((prev) => addOrIncrementCartItem(prev, { restaurant, item, selectedSize }));
    const sizeNote = item.is_drink ? ` (${selectedSize})` : '';
    setToastMessage(`Added ${item.name}${sizeNote} to your cart`);
    return true;
  }

  function confirmRestaurantSwitch() {
    if (!pendingSwitch) return;
    const { restaurant, item, selectedSize } = pendingSwitch;
    setCartItems(addOrIncrementCartItem([], { restaurant, item, selectedSize }));
    setPendingSwitch(null);
    setToastMessage(`Switched cart to ${restaurant.name}`);
  }

  function cancelRestaurantSwitch() {
    setPendingSwitch(null);
  }

  function updateQuantity(lineKey, delta) {
    setCartItems((prev) => updateCartItemQuantity(prev, lineKey, delta));
  }

  function removeItem(lineKey) {
    setCartItems((prev) => prev.filter((item) => item.lineKey !== lineKey));
  }

  function clearCart() {
    setCartItems([]);
    setPromoCode('');
  }

  function applyPromoCode(rawCode) {
    const result = validatePromoCode(rawCode);
    if (result.valid) {
      setPromoCode(result.code);
    }
    return result;
  }

  function removePromoCode() {
    setPromoCode('');
  }

  const value = {
    cartItems,
    itemCount,
    activeRestaurant,
    promoCode,
    totals,
    selectedArea,
    setSelectedArea,
    searchQuery,
    setSearchQuery,
    isCartOpen,
    setIsCartOpen,
    pendingSwitch,
    toastMessage,
    addToCart,
    confirmRestaurantSwitch,
    cancelRestaurantSwitch,
    updateQuantity,
    removeItem,
    clearCart,
    applyPromoCode,
    removePromoCode,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
