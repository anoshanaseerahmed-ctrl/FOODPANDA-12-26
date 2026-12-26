import React from 'react';
import { Link } from 'react-router-dom';
import { getDataModeLabel } from '../services/dataService.js';
import { OneBiteLogo } from './OneBiteLogo.jsx';

export function Footer() {
  const modeLabel = getDataModeLabel();

  return (
    <footer className="mt-16 border-t border-amber-200/80 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <OneBiteLogo size="sm" showTagline />
            <p className="mt-2 max-w-md text-xs text-stone-600 leading-relaxed">
              Delivering smash burgers, desi feasts, crispy deals, and ice-cold drinks across
              Karachi (Korangi, DHA, Clifton, Gulshan-e-Iqbal), Lahore, and Islamabad.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-[#1C1917]">
            <Link to="/" className="hover:text-[#E11D48]">
              Marketplace
            </Link>
            <Link to="/orders" className="hover:text-[#E11D48]">
              Track Orders
            </Link>
            <Link to="/admin" className="hover:text-[#E11D48]">
              Admin Portal
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#059669]/10 px-3 py-1 text-xs font-bold text-[#059669]">
              <span className="h-2 w-2 rounded-full bg-[#059669]" />
              {modeLabel}
            </span>
          </div>
        </div>

        <div className="mt-8 border-t border-amber-100 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} 1Bite MVP • Built for Pakistan Food &amp; Drinks Delivery</p>
          <p>Automatic 15% GST • Promo Code: 1BITE20 • Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}
