import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatPKR } from '../utils/pricing.js';

export function CartDrawer() {
  const navigate = useNavigate();
  const {
    cartItems,
    activeRestaurant,
    totals,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  if (!isCartOpen) return null;

  function handleCheckout() {
    setIsCartOpen(false);
    navigate('/checkout');
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1C1917]/45 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Slide-over Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FFFBEB] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E11D48]/10 text-[#E11D48]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#1C1917]">
                Your 1Bite Cart
              </h2>
              {activeRestaurant ? (
                <p className="text-xs font-medium text-[#059669]">
                  Ordering from {activeRestaurant.name}
                </p>
              ) : (
                <p className="text-xs text-stone-500">Single-restaurant cart ready</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="rounded-full p-2 text-stone-500 hover:bg-amber-50 hover:text-[#1C1917]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {cartItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-4">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-[#F59E0B]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#1C1917]">
                Your cart is hungry!
              </h3>
              <p className="mt-1 text-sm text-stone-600">
                Add smash burgers, crispy deals, or chilled drinks to get started.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/');
                }}
                className="mt-5 rounded-full bg-[#E11D48] px-5 py-2.5 text-sm font-bold text-white shadow-pop hover:bg-rose-700"
              >
                Explore Restaurants
              </button>
            </div>
          ) : (
            <>
              {cartItems.map((item) => (
                <div
                  key={item.lineKey}
                  className="flex items-start gap-3 rounded-2xl border border-amber-100 bg-white p-3.5 shadow-sm"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-16 w-16 rounded-xl object-cover shrink-0 bg-amber-50"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-display text-sm font-bold text-[#1C1917] leading-snug">
                          {item.name}
                        </h4>
                        {item.isDrink && (
                          <span
                            className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              item.selectedSize === 'Large'
                                ? 'bg-[#F59E0B]/20 text-[#1C1917]'
                                : 'bg-[#059669]/10 text-[#059669]'
                            }`}
                          >
                            {item.selectedSize} Size
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.lineKey)}
                        aria-label={`Remove ${item.name}`}
                        className="text-stone-400 hover:text-[#E11D48] p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#1C1917] tabular-nums">
                        {formatPKR(item.unitPrice * item.quantity)}
                      </span>

                      <div className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-[#FFFBEB] p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.lineKey, -1)}
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#1C1917] hover:bg-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[22px] text-center text-xs font-extrabold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.lineKey, 1)}
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E11D48] text-white hover:bg-rose-700"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-stone-500 underline hover:text-[#E11D48]"
                >
                  Clear Cart
                </button>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Use code 1BITE20 at checkout
                </span>
              </div>
            </>
          )}
        </div>

        {/* Footer Totals */}
        {cartItems.length > 0 && (
          <div className="border-t border-amber-200 bg-white px-5 py-4 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  {formatPKR(totals.subtotal)}
                </span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-[#059669] font-semibold">
                  <span>Promo ({totals.appliedPromo})</span>
                  <span className="tabular-nums">- {formatPKR(totals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-600">
                <span>15% GST (Auto)</span>
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  {formatPKR(totals.gstAmount)}
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Delivery Fee</span>
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  {formatPKR(totals.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-amber-100 pt-2 text-base font-extrabold text-[#1C1917]">
                <span>Estimated Total</span>
                <span className="text-[#E11D48] tabular-nums">
                  {formatPKR(totals.grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E11D48] py-3.5 text-sm font-extrabold text-white shadow-pop transition hover:bg-rose-700"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
