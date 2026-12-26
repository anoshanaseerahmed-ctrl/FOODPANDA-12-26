import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider, useCart } from './context/CartContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { SwitchRestaurantModal } from './components/SwitchRestaurantModal.jsx';
import { Footer } from './components/Footer.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { RestaurantPage } from './pages/RestaurantPage.jsx';
import { CheckoutPage } from './pages/CheckoutPage.jsx';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage.jsx';
import { OrdersHistoryPage } from './pages/OrdersHistoryPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';

function ToastBanner() {
  const { toastMessage } = useCart();
  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 flex items-center gap-2 rounded-full bg-[#1C1917] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xl border border-[#F59E0B]/40">
      <CheckCircle2 className="h-4 w-4 text-[#059669]" />
      <span>{toastMessage}</span>
    </div>
  );
}

function AppShell() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBEB] text-[#1C1917]">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/restaurant/:slug" element={<RestaurantPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order/:id" element={<OrderConfirmationPage />} />
          <Route path="/orders" element={<OrdersHistoryPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </div>
      <Footer />
      <CartDrawer />
      <SwitchRestaurantModal />
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
