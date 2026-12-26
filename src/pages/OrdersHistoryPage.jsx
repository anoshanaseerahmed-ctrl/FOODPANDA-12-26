import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, Clock } from 'lucide-react';
import { fetchOrders } from '../services/dataService.js';
import { formatPKR } from '../utils/pricing.js';

export function OrdersHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetchOrders()
      .then((data) => {
        if (mounted) setOrders(data);
      })
      .catch(() => {
        if (mounted) setOrders([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-black text-[#1C1917]">
            Your Orders &amp; Live Tracking
          </h1>
          <p className="text-sm text-stone-600">
            Click any order to view its 15% GST receipt and real-time kitchen status.
          </p>
        </div>
        <Link
          to="/"
          className="rounded-full bg-[#E11D48] px-5 py-2.5 text-sm font-bold text-white shadow-pop hover:bg-rose-700"
        >
          Order More Food
        </Link>
      </div>

      {loading ? (
        <div className="h-44 animate-pulse rounded-3xl bg-white border border-amber-100" />
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-amber-200 bg-white p-10 text-center shadow-card">
          <ClipboardList className="mx-auto h-10 w-10 text-[#F59E0B] mb-3" />
          <h2 className="font-display text-xl font-extrabold text-[#1C1917]">
            No orders placed yet
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Place your first order using code <strong>1BITE20</strong> for 20% off!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/order/${order.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-amber-100 bg-white p-5 shadow-card transition hover:border-amber-300"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg font-black text-[#1C1917]">
                    #{order.order_number}
                  </span>
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${
                      order.status === 'Delivered'
                        ? 'bg-[#059669]/15 text-[#059669]'
                        : order.status === 'Out for Delivery'
                        ? 'bg-[#F59E0B]/20 text-[#1C1917]'
                        : 'bg-[#E11D48]/10 text-[#E11D48]'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#1C1917]">
                  {order.restaurant_name} • {order.delivery_area}
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs text-stone-500">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(order.created_at).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="text-left sm:text-right">
                  <p className="text-xs text-stone-500">
                    {(order.items || []).reduce((s, i) => s + i.quantity, 0)} items
                  </p>
                  <p className="font-display text-lg font-black text-[#E11D48] tabular-nums">
                    {formatPKR(order.total_amount)}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-stone-400" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
