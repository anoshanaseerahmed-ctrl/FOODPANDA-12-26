import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';

export function SwitchRestaurantModal() {
  const {
    pendingSwitch,
    activeRestaurant,
    confirmRestaurantSwitch,
    cancelRestaurantSwitch,
  } = useCart();

  if (!pendingSwitch) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#1C1917]/55 backdrop-blur-sm"
        onClick={cancelRestaurantSwitch}
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-amber-200 bg-white p-6 shadow-2xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B]/20 text-[#F59E0B]">
          <AlertTriangle className="h-6 w-6" />
        </div>

        <h3 className="text-center font-display text-xl font-extrabold text-[#1C1917]">
          Start a new cart?
        </h3>
        <p className="mt-2 text-center text-sm text-stone-600 leading-relaxed">
          Your cart currently has items from{' '}
          <span className="font-bold text-[#1C1917]">{activeRestaurant?.name}</span>. To keep
          delivery fast under our <span className="font-semibold">Single-Restaurant Cart Rule</span>,
          switching to{' '}
          <span className="font-bold text-[#E11D48]">{pendingSwitch.restaurant.name}</span> will
          clear your current items.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={cancelRestaurantSwitch}
            className="flex-1 rounded-full border border-stone-300 bg-white py-2.5 text-sm font-bold text-[#1C1917] hover:bg-stone-50"
          >
            Keep Current Cart
          </button>
          <button
            type="button"
            onClick={confirmRestaurantSwitch}
            className="flex-1 rounded-full bg-[#E11D48] py-2.5 text-sm font-bold text-white shadow-pop hover:bg-rose-700"
          >
            Clear &amp; Switch
          </button>
        </div>
      </div>
    </div>
  );
}
