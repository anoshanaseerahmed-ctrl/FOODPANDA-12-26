import React from 'react';
import { CheckCircle2, ChefHat, Bike, PackageCheck, Clock } from 'lucide-react';
import { ORDER_STATUSES } from '../constants/catalog.js';

const STEP_ICONS = {
  Pending: Clock,
  Preparing: ChefHat,
  'Out for Delivery': Bike,
  Delivered: PackageCheck,
};

export function OrderStatusTracker({ status = 'Pending' }) {
  const currentIndex = Math.max(0, ORDER_STATUSES.indexOf(status));

  return (
    <div className="rounded-3xl border border-amber-100 bg-white p-5 sm:p-6 shadow-card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Live Order Progress
          </p>
          <h3 className="font-display text-xl font-extrabold text-[#1C1917] mt-0.5">
            Status: <span className="text-[#E11D48]">{status}</span>
          </h3>
        </div>
        <span className="rounded-full bg-[#059669]/10 px-3 py-1 text-xs font-bold text-[#059669]">
          {status === 'Delivered' ? 'Completed' : 'In Progress'}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {ORDER_STATUSES.map((step, index) => {
          const Icon = STEP_ICONS[step] || CheckCircle2;
          const isCompleted = index < currentIndex || status === 'Delivered';
          const isCurrent = index === currentIndex && status !== 'Delivered';

          return (
            <div
              key={step}
              className={`relative flex flex-col items-center rounded-2xl border p-3.5 text-center transition ${
                isCurrent
                  ? 'border-[#E11D48] bg-[#E11D48]/5 shadow-sm'
                  : isCompleted
                  ? 'border-[#059669]/40 bg-[#059669]/5'
                  : 'border-amber-100 bg-[#FFFBEB]/60 opacity-65'
              }`}
            >
              <div
                className={`mb-2 flex h-10 w-10 items-center justify-center rounded-full ${
                  isCompleted
                    ? 'bg-[#059669] text-white'
                    : isCurrent
                    ? 'bg-[#E11D48] text-white animate-pulse'
                    : 'bg-amber-100 text-stone-500'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs font-extrabold text-[#1C1917]">{step}</span>
              <span className="mt-0.5 text-[11px] font-medium text-stone-500">
                {isCompleted ? 'Done' : isCurrent ? 'Active now' : 'Upcoming'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
