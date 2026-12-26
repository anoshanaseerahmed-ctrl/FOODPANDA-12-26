import { describe, expect, it } from 'vitest';
import {
  calculateOrderTotals,
  getUnitPrice,
  validatePakistaniPhone,
  validatePromoCode,
} from '../pricing.js';
import {
  addOrIncrementCartItem,
  canAddToCart,
  updateCartItemQuantity,
} from '../cartRules.js';

describe('1Bite Drink Size & Pricing Logic', () => {
  it('adds +Rs. 100 for Large drinks and keeps base price for Regular', () => {
    const drink = { id: 'd1', price: 260, is_drink: true, large_upcharge: 100 };
    expect(getUnitPrice(drink, 'Regular')).toBe(260);
    expect(getUnitPrice(drink, 'Large')).toBe(360);
  });

  it('ignores size upcharge for non-drink food items', () => {
    const burger = { id: 'b1', price: 890, is_drink: false, large_upcharge: 100 };
    expect(getUnitPrice(burger, 'Large')).toBe(890);
  });

  it('calculates automatic 15% GST accurately without promo code', () => {
    const items = [{ unitPrice: 1000, quantity: 1 }];
    const totals = calculateOrderTotals(items, '', 99);
    expect(totals.subtotal).toBe(1000);
    expect(totals.discountAmount).toBe(0);
    expect(totals.taxableAmount).toBe(1000);
    expect(totals.gstAmount).toBe(150);
    expect(totals.deliveryFee).toBe(99);
    expect(totals.grandTotal).toBe(1249);
  });

  it('applies 1BITE20 (20% off) before calculating 15% GST', () => {
    const items = [{ unitPrice: 500, quantity: 2 }]; // Subtotal 1000
    const totals = calculateOrderTotals(items, ' 1bite20 ', 99);
    expect(totals.appliedPromo).toBe('1BITE20');
    expect(totals.discountAmount).toBe(200);
    expect(totals.taxableAmount).toBe(800);
    expect(totals.gstAmount).toBe(120);
    expect(totals.grandTotal).toBe(1019);
  });

  it('rejects invalid promo codes cleanly', () => {
    const res = validatePromoCode('INVALID99');
    expect(res.valid).toBe(false);
    expect(res.discountPercent).toBe(0);
  });

  it('validates Pakistani mobile numbers', () => {
    expect(validatePakistaniPhone('0300-1234567')).toBe(true);
    expect(validatePakistaniPhone('+923211234567')).toBe(true);
    expect(validatePakistaniPhone('12345')).toBe(false);
  });
});

describe('1Bite Single-Restaurant Cart Rule & Line Keys', () => {
  const restA = { id: 'rest-a', name: 'Outlet A', slug: 'a', delivery_fee: 99 };
  const restB = { id: 'rest-b', name: 'Outlet B', slug: 'b', delivery_fee: 79 };
  const mojito = {
    id: 'item-mojito',
    name: 'Mint Mojito',
    price: 260,
    is_drink: true,
    large_upcharge: 100,
    image_url: 'img.jpg',
  };

  it('keeps Regular and Large sizes of the same drink as separate cart items', () => {
    let cart = addOrIncrementCartItem([], {
      restaurant: restA,
      item: mojito,
      selectedSize: 'Regular',
    });
    cart = addOrIncrementCartItem(cart, {
      restaurant: restA,
      item: mojito,
      selectedSize: 'Large',
    });

    expect(cart).toHaveLength(2);
    expect(cart[0].selectedSize).toBe('Regular');
    expect(cart[0].unitPrice).toBe(260);
    expect(cart[1].selectedSize).toBe('Large');
    expect(cart[1].unitPrice).toBe(360);
  });

  it('enforces the Single-Restaurant Cart Rule when switching outlets', () => {
    const cart = addOrIncrementCartItem([], {
      restaurant: restA,
      item: mojito,
      selectedSize: 'Regular',
    });
    expect(canAddToCart(cart, 'rest-a')).toBe(true);
    expect(canAddToCart(cart, restB.id)).toBe(false);
  });

  it('removes item when quantity reaches zero', () => {
    const cart = addOrIncrementCartItem([], {
      restaurant: restA,
      item: mojito,
      selectedSize: 'Regular',
    });
    const updated = updateCartItemQuantity(cart, cart[0].lineKey, -1);
    expect(updated).toHaveLength(0);
  });
});
