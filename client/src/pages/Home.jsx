import { useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import FeaturesBar from '../components/FeaturesBar';
import ProductsSection from '../components/ProductsSection';
import SaleSection from '../components/SaleSection';
import Testimonials from '../components/Testimonials';
import Footer from '../components/Footer';
import AuthModal from '../components/AuthModal';
import CartModal from '../components/CartModal';
import QuickViewModal from '../components/QuickViewModal';
import CheckoutModal from '../components/CheckoutModal';
import { useToast } from '../context/ToastContext';
import { useCart } from '../context/CartContext';

export default function Home() {
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [quickView, setQuickView] = useState(null);
  const { showToast } = useToast();
  const { cart } = useCart();

  const handleCheckout = () => {
    if (cart.length === 0) {
      showToast('Your cart is empty!', 'warning');
      return;
    }
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  return (
    <>
      <Navbar onAuthOpen={() => setAuthOpen(true)} onCartOpen={() => setCartOpen(true)} />
      <Hero />
      <FeaturesBar />
      <ProductsSection onQuickView={setQuickView} />
      <SaleSection />
      <Testimonials />
      <Footer />

      <AuthModal show={authOpen} onClose={() => setAuthOpen(false)} />
      <CartModal show={cartOpen} onClose={() => setCartOpen(false)} onCheckout={handleCheckout} />
      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
      <CheckoutModal show={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </>
  );
}
