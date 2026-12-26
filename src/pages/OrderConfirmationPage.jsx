import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Phone,
  Receipt,
  RefreshCw,
} from 'lucide-react';
import { fetchOrderById } from '../services/dataService.js';
import { formatPKR } from '../utils/pricing.js';
import { OrderStatusTracker } from '../components/OrderStatusTracker.jsx';

export function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function loadOrder(showSpinner = false) {
    if (showSpinner) setRefreshing(true);
    try {
      const data = await fetchOrderById(id);
      setOrder(data);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadOrder(false);
    // Poll every 5 seconds so status updates from /admin reflect automatically
    const interval = setInterval(() => {
      loadOrder(false);
    }, 5000);
    return () => clearInterval(interval);
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-3xl bg-white border border-amber-100" />
      </main>
    );
  }

  if (!order) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-amber-200 bg-white p-10 shadow-card">
          <h1 className="font-display text-2xl font-black text-[#1C1917]">
            Order not found
          </h1>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-6 py-3 text-sm font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Marketplace
          </Link>
        </div>
      </main>
    );
  }

  const taxableSubtotal = Math.max(0, order.subtotal - (order.discount_amount || 0));

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1C1917] hover:text-[#E11D48]"
        >
          <ArrowLeft className="h-4 w-4" />
          All Orders
        </Link>

        <button
          type="button"
          onClick={() => loadOrder(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white px-4 py-2 text-xs font-bold text-[#1C1917] hover:border-[#E11D48]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Status
        </button>
      </div>

      {/* Confirmation Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#059669] to-emerald-700 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-9 w-9 shrink-0 text-[#FFFBEB]" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                Order Confirmed • Cash on Delivery
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-black">
                Thank you, {order.customer_name}!
              </h1>
              <p className="mt-1 text-sm text-emerald-50">
                Ordered from <strong>{order.restaurant_name}</strong>
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white/15 px-4 py-3 text-left sm:text-right backdrop-blur-sm">
            <p className="text-[11px] font-bold uppercase text-emerald-100">Order ID</p>
            <p className="font-display text-2xl font-black tracking-wide">
              #{order.order_number}
            </p>
          </div>
        </div>
      </section>

      {/* Live 4-Stage Status Tracker */}
      <OrderStatusTracker status={order.status} />

      {/* Delivery Info + Itemized GST Receipt */}
      <div className="grid md:grid-cols-12 gap-6">
        <section className="md:col-span-5 rounded-3xl border border-amber-100 bg-white p-6 shadow-card space-y-4">
          <h2 className="font-display text-lg font-extrabold text-[#1C1917]">
            Delivery Details
          </h2>
          <div className="space-y-3 text-sm text-stone-700">
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-[#E11D48] mt-0.5 shrink-0" />
              <div>
                <p className="font-bold text-[#1C1917]">{order.delivery_area}</p>
                <p>{order.delivery_address}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#059669] shrink-0" />
              <span className="font-semibold">{order.customer_phone}</span>
            </div>
            {order.notes && (
              <div className="rounded-xl bg-[#FFFBEB] p-3 text-xs text-stone-600 border border-amber-100">
                <strong>Note:</strong> {order.notes}
              </div>
            )}
          </div>
        </section>

        <section className="md:col-span-7 rounded-3xl border border-amber-100 bg-white p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2 border-b border-amber-100 pb-3">
            <Receipt className="h-5 w-5 text-[#F59E0B]" />
            <h2 className="font-display text-lg font-extrabold text-[#1C1917]">
              Itemized GST Receipt
            </h2>
          </div>

          <div className="space-y-2.5">
            {(order.items || []).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between text-sm"
              >
                <div>
                  <span className="font-bold text-[#1C1917]">
                    {item.quantity}x {item.item_name}
                  </span>
                  {item.selected_size && item.selected_size !== 'Standard' && (
                    <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-[#1C1917]">
                      {item.selected_size}
                    </span>
                  )}
                </div>
                <span className="font-bold text-[#1C1917] tabular-nums">
                  {formatPKR(item.line_total)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 border-t border-amber-100 pt-3 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Item Subtotal</span>
              <span className="font-semibold text-[#1C1917] tabular-nums">
                {formatPKR(order.subtotal)}
              </span>
            </div>

            {order.discount_amount > 0 && (
              <div className="flex justify-between font-semibold text-[#059669]">
                <span>Promo ({order.promo_code})</span>
                <span className="tabular-nums">- {formatPKR(order.discount_amount)}</span>
              </div>
            )}

            <div className="flex justify-between text-stone-600">
              <span>Taxable Subtotal</span>
              <span className="font-semibold text-[#1C1917] tabular-nums">
                {formatPKR(taxableSubtotal)}
              </span>
            </div>

            <div className="flex justify-between text-stone-600">
              <span>15% GST</span>
              <span className="font-semibold text-[#1C1917] tabular-nums">
                {formatPKR(order.gst_amount)}
              </span>
            </div>

            <div className="flex justify-between text-stone-600">
              <span>Delivery Fee</span>
              <span className="font-semibold text-[#1C1917] tabular-nums">
                {formatPKR(order.delivery_fee)}
              </span>
            </div>

            <div className="flex justify-between border-t border-amber-200 pt-2.5 text-base font-black text-[#1C1917]">
              <span>Total Payable (COD)</span>
              <span className="text-[#E11D48] tabular-nums">
                {formatPKR(order.total_amount)}
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
