import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getDashboardPath } from '../utils/roles';

export default function Navbar({ onAuthOpen, onCartOpen }) {
  const { user, role, isLoggedIn } = useAuth();
  const { cartCount } = useCart();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const dashboardPath = user ? getDashboardPath(role) : null;

  return (
    <nav className={`navbar navbar-expand-lg fixed-top${scrolled ? ' scrolled' : ''}`}>
      <div className="container">
        <a className="navbar-brand" href="#home" onClick={(e) => { e.preventDefault(); scrollTo('home'); }}>
          DreamWithLore
        </a>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            {['home', 'products', 'sale', 'about'].map((id) => (
              <li className="nav-item" key={id}>
                <a className="nav-link" href={`#${id}`} onClick={(e) => { e.preventDefault(); scrollTo(id); }}>
                  {id.charAt(0).toUpperCase() + id.slice(1)}
                </a>
              </li>
            ))}
          </ul>
          <div className="nav-icons ms-3">
            {isLoggedIn && dashboardPath && (
              <Link to={dashboardPath} className="nav-icon" title="My Dashboard">
                <i className="fas fa-gauge-high" />
              </Link>
            )}
            <a href="#" className="nav-icon" onClick={(e) => { e.preventDefault(); onAuthOpen(); }}>
              <i className="fas fa-user" />
            </a>
            <a href="#" className="nav-icon" onClick={(e) => { e.preventDefault(); onCartOpen(); }}>
              <i className="fas fa-shopping-bag" />
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
