import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { DELIVERY_LOCATIONS } from '../constants/catalog.js';
import { useCart } from '../context/CartContext.jsx';
import { createOrder } from '../services/dataService.js';
import { formatPKR, validatePakistaniPhone } from '../utils/pricing.js';

export function CheckoutPage() {
  const navigate = useNavigate();
  const {
    cartItems,
    activeRestaurant,
    promoCode,
    totals,
    selectedArea,
    updateQuantity,
    removeItem,
    applyPromoCode,
    removePromoCode,
    clearCart,
  } = useCart();

  const [promoInput, setPromoInput] = useState(promoCode || '');
  const [promoFeedback, setPromoFeedback] = useState(null);

  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    delivery_area:
      selectedArea !== 'All Areas' ? selectedArea : 'Karachi - DHA',
    delivery_address: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectableAreas = DELIVERY_LOCATIONS.filter((loc) => loc !== 'All Areas');

  function handleApplyPromo(e) {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
  }

  function handleQuickApply1Bite20() {
    setPromoInput('1BITE20');
    const res = applyPromoCode('1BITE20');
    setPromoFeedback(res);
  }

  function handleClearPromo() {
    removePromoCode();
    setPromoInput('');
    setPromoFeedback(null);
  }

  function validateForm() {
    const nextErrors = {};
    if (!form.customer_name.trim() || form.customer_name.trim().length < 2) {
      nextErrors.customer_name = 'Please enter your full name.';
    }
    if (!validatePakistaniPhone(form.customer_phone)) {
      nextErrors.customer_phone =
        'Enter a valid Pakistani mobile number (e.g., 0300-1234567).';
    }
    if (!form.delivery_address.trim() || form.delivery_address.trim().length < 8) {
      nextErrors.delivery_address =
        'Please enter your complete street, block, or house address.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmitOrder(e) {
    e.preventDefault();
    if (cartItems.length === 0) return;
    if (!validateForm()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const createdOrder = await createOrder(
        {
          restaurant_id: activeRestaurant.id,
          restaurant_name: activeRestaurant.name,
          customer_name: form.customer_name,
          customer_phone: form.customer_phone,
          delivery_area: form.delivery_area,
          delivery_address: form.delivery_address,
          notes: form.notes,
          promo_code: totals.appliedPromo,
          subtotal: totals.subtotal,
          discount_amount: totals.discountAmount,
          gst_amount: totals.gstAmount,
          delivery_fee: totals.deliveryFee,
          total_amount: totals.grandTotal,
        },
        cartItems
      );
      clearCart();
      navigate(`/order/${createdOrder.id}`);
    } catch (err) {
      setSubmitError(
        err?.message || 'Could not place order right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (cartItems.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-amber-200 bg-white p-10 shadow-card">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-[#F59E0B]">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-black text-[#1C1917]">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Browse Karachi’s best smash burgers, desi feasts, and chilled drinks before checking out.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-6 py-3 text-sm font-extrabold text-white shadow-pop hover:bg-rose-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Explore Restaurants
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to={`/restaurant/${activeRestaurant?.slug || ''}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1C1917] hover:text-[#E11D48]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {activeRestaurant?.name}
        </Link>
        <span className="rounded-full bg-[#059669]/10 px-3 py-1 text-xs font-bold text-[#059669]">
          Cash on Delivery • 15% GST Included
        </span>
      </div>

      <h1 className="font-display text-3xl font-black text-[#1C1917]">
        Checkout &amp; Order Review
      </h1>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left: Delivery Details Form */}
        <form
          id="checkout-form"
          onSubmit={handleSubmitOrder}
          className="lg:col-span-7 space-y-6 rounded-3xl border border-amber-100 bg-white p-6 sm:p-8 shadow-card"
        >
          <div className="flex items-center gap-2 border-b border-amber-100 pb-4">
            <MapPin className="h-5 w-5 text-[#E11D48]" />
            <h2 className="font-display text-xl font-extrabold text-[#1C1917]">
              Delivery Address &amp; Contact
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="customer_name"
                className="block text-xs font-bold uppercase tracking-wide text-stone-600 mb-1.5"
              >
                Full Name *
              </label>
              <input
                id="customer_name"
                type="text"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                placeholder="e.g., Hamza Siddiqui"
                className="w-full rounded-xl border border-amber-200 bg-[#FFFBEB]/50 px-4 py-2.5 text-sm text-[#1C1917] focus:border-[#E11D48] focus:bg-white focus:outline-none"
              />
              {errors.customer_name && (
                <p className="mt-1 text-xs font-semibold text-[#E11D48]">
                  {errors.customer_name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="customer_phone"
                className="block text-xs font-bold uppercase tracking-wide text-stone-600 mb-1.5"
              >
                Mobile Number (Pakistan) *
              </label>
              <input
                id="customer_phone"
                type="tel"
                value={form.customer_phone}
                onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                placeholder="0300-1234567"
                className="w-full rounded-xl border border-amber-200 bg-[#FFFBEB]/50 px-4 py-2.5 text-sm text-[#1C1917] focus:border-[#E11D48] focus:bg-white focus:outline-none"
              />
              {errors.customer_phone && (
                <p className="mt-1 text-xs font-semibold text-[#E11D48]">
                  {errors.customer_phone}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="delivery_area"
              className="block text-xs font-bold uppercase tracking-wide text-stone-600 mb-1.5"
            >
              Delivery Zone *
            </label>
            <select
              id="delivery_area"
              value={form.delivery_area}
              onChange={(e) => setForm({ ...form, delivery_area: e.target.value })}
              className="w-full rounded-xl border border-amber-200 bg-[#FFFBEB]/50 px-4 py-2.5 text-sm font-semibold text-[#1C1917] focus:border-[#E11D48] focus:bg-white focus:outline-none"
            >
              {selectableAreas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="delivery_address"
              className="block text-xs font-bold uppercase tracking-wide text-stone-600 mb-1.5"
            >
              Street Address / House &amp; Block *
            </label>
            <textarea
              id="delivery_address"
              rows={3}
              value={form.delivery_address}
              onChange={(e) => setForm({ ...form, delivery_address: e.target.value })}
              placeholder="House 14-B, Street 7, Khayaban-e-Rahat, Phase 6..."
              className="w-full rounded-xl border border-amber-200 bg-[#FFFBEB]/50 px-4 py-2.5 text-sm text-[#1C1917] focus:border-[#E11D48] focus:bg-white focus:outline-none"
            />
            {errors.delivery_address && (
              <p className="mt-1 text-xs font-semibold text-[#E11D48]">
                {errors.delivery_address}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="notes"
              className="block text-xs font-bold uppercase tracking-wide text-stone-600 mb-1.5"
            >
              Rider Instructions (Optional)
            </label>
            <input
              id="notes"
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Ring doorbell once, extra tissues & ketchup..."
              className="w-full rounded-xl border border-amber-200 bg-[#FFFBEB]/50 px-4 py-2.5 text-sm text-[#1C1917] focus:border-[#E11D48] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl border-2 border-[#059669]/30 bg-[#059669]/5 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#059669] text-white">
                <Banknote className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-sm font-extrabold text-[#1C1917]">
                  Cash on Delivery (COD)
                </p>
                <p className="text-xs text-stone-600">
                  Pay in cash when your hot meal &amp; chilled drink arrive.
                </p>
              </div>
            </div>
            <CheckCircle2 className="h-5 w-5 text-[#059669]" />
          </div>

          {submitError && (
            <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-[#E11D48]">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#E11D48] py-4 text-base font-extrabold text-white shadow-pop transition hover:bg-rose-700 disabled:opacity-60"
          >
            {submitting
              ? 'Placing Your Order...'
              : `Place Order • ${formatPKR(totals.grandTotal)}`}
          </button>
        </form>

        {/* Right: Order Items, Promo Engine & 15% GST Receipt */}
        <aside className="lg:col-span-5 space-y-5 rounded-3xl border border-amber-200 bg-white p-6 shadow-card">
          <div className="border-b border-amber-100 pb-3">
            <h2 className="font-display text-xl font-extrabold text-[#1C1917]">
              Order Summary
            </h2>
            <p className="text-xs font-semibold text-[#059669]">
              {activeRestaurant?.name}
            </p>
          </div>

          {/* Editable Cart Items */}
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div
                key={item.lineKey}
                className="flex items-center justify-between gap-3 rounded-2xl bg-[#FFFBEB] p-3 border border-amber-100"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#1C1917] leading-snug">
                    {item.name}
                  </p>
                  <p className="text-xs text-stone-500">
                    {item.isDrink ? `${item.selectedSize} • ` : ''}
                    {formatPKR(item.unitPrice)} each
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center gap-1 rounded-full bg-white border border-amber-200 px-1.5 py-0.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.lineKey, -1)}
                      aria-label="Decrease quantity"
                      className="p-1 text-[#1C1917] hover:text-[#E11D48]"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-[20px] text-center text-xs font-extrabold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.lineKey, 1)}
                      aria-label="Increase quantity"
                      className="p-1 text-[#E11D48]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.lineKey)}
                    aria-label="Remove item"
                    className="text-stone-400 hover:text-[#E11D48]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Promo Code Engine (1BITE20) */}
          <div className="rounded-2xl border border-amber-200 bg-[#FFFBEB] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1C1917]">
                <Tag className="h-3.5 w-3.5 text-[#E11D48]" />
                Have a Promo Code?
              </span>
              {!totals.appliedPromo && (
                <button
                  type="button"
                  onClick={handleQuickApply1Bite20}
                  className="rounded-full bg-[#F59E0B]/25 px-2.5 py-0.5 text-[11px] font-extrabold text-[#1C1917] hover:bg-[#F59E0B]/40"
                >
                  Tap to apply 1BITE20
                </button>
              )}
            </div>

            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Enter 1BITE20"
                className="flex-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-bold uppercase text-[#1C1917] placeholder:normal-case focus:border-[#E11D48] focus:outline-none"
              />
              {totals.appliedPromo ? (
                <button
                  type="button"
                  onClick={handleClearPromo}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50"
                >
                  <X className="h-3.5 w-3.5" /> Remove
                </button>
              ) : (
                <button
                  type="submit"
                  className="rounded-xl bg-[#1C1917] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#E11D48] transition"
                >
                  Apply
                </button>
              )}
            </form>

            {promoFeedback && (
              <p
                className={`text-xs font-bold ${
                  promoFeedback.valid ? 'text-[#059669]' : 'text-[#E11D48]'
                }`}
              >
                {promoFeedback.message}
              </p>
            )}
          </div>

          {/* Itemized Automatic 15% GST Breakdown */}
          <div className="space-y-2 border-t border-amber-100 pt-4 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Item Subtotal</span>
              <span className="font-bold text-[#1C1917] tabular-nums">
                {formatPKR(totals.subtotal)}
              </span>
            </div>

            {totals.discountAmount > 0 && (
              <div className="flex justify-between font-bold text-[#059669]">
                <span>Promo Discount ({totals.appliedPromo} -20%)</span>
                <span className="tabular-nums">- {formatPKR(totals.discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between text-stone-600">
              <span>Taxable Subtotal</span>
              <span className="font-semibold text-[#1C1917] tabular-nums">
                {formatPKR(totals.taxableAmount)}
              </span>
            </div>

            <div className="flex justify-between text-stone-600">
              <span>Automatic 15% GST</span>
              <span className="font-bold text-[#1C1917] tabular-nums">
                {formatPKR(totals.gstAmount)}
              </span>
            </div>

            <div className="flex justify-between text-stone-600">
              <span>Delivery Fee</span>
              <span className="font-bold text-[#1C1917] tabular-nums">
                {formatPKR(totals.deliveryFee)}
              </span>
            </div>

            <div className="flex justify-between border-t border-amber-200 pt-3 text-lg font-black text-[#1C1917]">
              <span>Grand Total (COD)</span>
              <span className="text-[#E11D48] tabular-nums">
                {formatPKR(totals.grandTotal)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
