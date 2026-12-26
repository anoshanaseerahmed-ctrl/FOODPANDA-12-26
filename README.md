# 1Bite — Food & Drinks Ordering Marketplace

Modern Food & Drinks Ordering Web Application inspired by Foodpanda, tailored for Karachi (Korangi, DHA, Clifton, Gulshan-e-Iqbal), Lahore, and Islamabad.

## Features Implemented
- **Brand Identity & UI Theme:** Custom `<OneBiteLogo />` SVG (melted-cheese burger with bite mark + iced fizzy drink & straw) paired with Warm Vanilla Cream (`#FFFBEB`), Fiery Chili Red (`#E11D48`), Golden Mango (`#F59E0B`), Emerald Mint (`#059669`), and Deep Espresso (`#1C1917`).
- **Customer Ordering Flow:**
  - Location selector & instant search across restaurants and dishes.
  - Category filter pills (`All`, `Smash Burgers`, `Desi Feast`, `Crispy Deals`, `Chilled Sodas & Mojitos`, `Thick Shakes & Coffee`).
  - Drink Size Toggle (`Regular` base price vs `Large +Rs. 100`) before adding to cart.
  - Slide-over Cart Drawer enforcing the **Single-Restaurant Cart Rule** with confirmation modal.
  - Promo code engine (`1BITE20` for 20% off subtotal) + automatic **15% GST** itemized breakdown.
  - Cash on Delivery (COD) checkout with Pakistani phone validation and live 4-stage Order Status Tracker.
- **Admin Dashboard (`/admin`):**
  - Overview metrics (Total Orders, Gross Revenue, Active Restaurants, Pending Orders).
  - Full CRUD for Restaurants and Menu Items (including `is_drink` size toggles).
  - Live Order Status Dispatch (`Pending` → `Preparing` → `Out for Delivery` → `Delivered`).
- **Zero-Error Persistence:** Uses Supabase PostgreSQL when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured, and automatically falls back to seeded `localStorage` Demo Mode otherwise.

## Run Locally

```bash
npm install
npm run dev
```

*(Note: On Windows PowerShell if `npm.ps1` script execution is restricted, use `npm.cmd install` and `npm.cmd run dev`.)*

## Run Tests & Production Build

```bash
npm test
npm run build
```

## Optional Supabase Setup
1. Create a Supabase project and run [supabase/schema.sql](./supabase/schema.sql) in the SQL Editor.
2. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
