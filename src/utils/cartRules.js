import { getDrinkSizeLabel, getUnitPrice } from './pricing.js';

export function buildCartLineKey(menuItemId, selectedSize = 'Standard') {
  return `${menuItemId}::${selectedSize}`;
}

export function canAddToCart(cartItems = [], incomingRestaurantId) {
  if (!cartItems.length) return true;
  const activeRestaurantId = cartItems[0]?.restaurantId;
  return !activeRestaurantId || activeRestaurantId === incomingRestaurantId;
}

export function addOrIncrementCartItem(cartItems = [], { restaurant, item, selectedSize }) {
  const normalizedSize = getDrinkSizeLabel(item, selectedSize);
  const unitPrice = getUnitPrice(item, normalizedSize);
  const lineKey = buildCartLineKey(item.id, normalizedSize);

  const existingIndex = cartItems.findIndex((entry) => entry.lineKey === lineKey);
  if (existingIndex >= 0) {
    return cartItems.map((entry, idx) =>
      idx === existingIndex ? { ...entry, quantity: entry.quantity + 1 } : entry
    );
  }

  return [
    ...cartItems,
    {
      lineKey,
      menuItemId: item.id,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      restaurantSlug: restaurant.slug,
      deliveryFee: restaurant.delivery_fee,
      name: item.name,
      imageUrl: item.image_url,
      isDrink: Boolean(item.is_drink),
      selectedSize: normalizedSize,
      unitPrice,
      quantity: 1,
    },
  ];
}

export function updateCartItemQuantity(cartItems = [], lineKey, delta) {
  return cartItems
    .map((entry) =>
      entry.lineKey === lineKey ? { ...entry, quantity: entry.quantity + delta } : entry
    )
    .filter((entry) => entry.quantity > 0);
}
