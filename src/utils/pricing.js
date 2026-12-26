import {
  DEFAULT_DELIVERY_FEE,
  GST_RATE,
  LARGE_DRINK_UPCHARGE,
  PROMO_CATALOG,
} from '../constants/catalog.js';

export function formatPKR(amount) {
  const numeric = Number.isFinite(Number(amount)) ? Math.round(Number(amount)) : 0;
  return `Rs. ${numeric.toLocaleString('en-PK')}`;
}

export function getDrinkSizeLabel(item, selectedSize) {
  if (!item?.is_drink) return 'Standard';
  return selectedSize === 'Large' ? 'Large' : 'Regular';
}

export function getUnitPrice(item, selectedSize = 'Regular') {
  const basePrice = Number(item?.price || 0);
  if (!item?.is_drink) return basePrice;
  const upcharge = Number(item?.large_upcharge ?? LARGE_DRINK_UPCHARGE);
  return selectedSize === 'Large' ? basePrice + upcharge : basePrice;
}

export function validatePromoCode(rawCode, couponsList = null) {
  const normalized = String(rawCode || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, code: null, discountPercent: 0, message: 'Enter a promo code first.' };
  }

  if (Array.isArray(couponsList) && couponsList.length > 0) {
    const match = couponsList.find(
      (c) => String(c.code).trim().toUpperCase() === normalized && c.is_active !== false
    );
    if (match) {
      return {
        valid: true,
        code: normalized,
        discountPercent: Number(match.discount_percent),
        message: `${normalized} applied — ${match.discount_percent}% off your subtotal!`,
      };
    }
  }

  const builtin = PROMO_CATALOG[normalized];
  if (builtin) {
    return {
      valid: true,
      code: builtin.code,
      discountPercent: builtin.discountPercent,
      message: `${builtin.code} applied — ${builtin.discountPercent}% off your subtotal!`,
    };
  }

  return {
    valid: false,
    code: null,
    discountPercent: 0,
    message: `Code "${normalized}" is invalid. Try 1BITE20 for 20% off!`,
  };
}

export function calculateOrderTotals(
  cartItems = [],
  promoCode = '',
  deliveryFee = DEFAULT_DELIVERY_FEE,
  couponsList = null
) {
  const subtotal = cartItems.reduce((sum, item) => {
    const unit = Number(item.unitPrice ?? item.unit_price ?? 0);
    const qty = Number(item.quantity || 0);
    return sum + unit * qty;
  }, 0);

  const promoResult = promoCode ? validatePromoCode(promoCode, couponsList) : null;
  const discountPercent = promoResult?.valid ? promoResult.discountPercent : 0;
  const discountAmount = Math.round(subtotal * (discountPercent / 100));
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const gstAmount = Math.round(taxableAmount * GST_RATE);
  const effectiveDeliveryFee = cartItems.length > 0 ? Number(deliveryFee ?? DEFAULT_DELIVERY_FEE) : 0;
  const grandTotal = taxableAmount + gstAmount + effectiveDeliveryFee;

  return {
    subtotal,
    discountAmount,
    taxableAmount,
    gstAmount,
    deliveryFee: effectiveDeliveryFee,
    grandTotal,
    appliedPromo: promoResult?.valid ? promoResult.code : null,
    discountPercent,
  };
}

export function validatePakistaniPhone(rawPhone) {
  const cleaned = String(rawPhone || '').replace(/[\s-]/g, '');
  return /^(\+92|0)3\d{9}$/.test(cleaned);
}
