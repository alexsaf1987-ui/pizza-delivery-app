import { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

function Header({ cartCount, onCartClick }) {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [phone, setPhone] = useState('+7 (495) 689-98-59');
  const [isLoading, setIsLoading] = useState(true);

  // Загрузка настроек (телефон)
  useEffect(() => {
    setIsLoading(true);
    fetch(`${API_URL}/settings`)
      .then(res => res.json())
      .then(settings => {
        if (settings.phone) setPhone(settings.phone);
      })
      .catch(err => console.error('Ошибка загрузки настроек:', err))
      .finally(() => setIsLoading(false));
  }, []);

  const handleNavClick = (e, targetId) => {
    e.preventDefault();
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setShowMobileMenu(false);
  };

  return (
    <header className="header">
      <div className="container">
        <nav className="navbar navbar-expand-lg">
          <a href="#" className="header-brand" onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}>
            <i className="bi bi-pizza" data-testid="pizza-icon"></i>
            <span>PizzaDelivery</span>
          </a>

          <button
            className="navbar-toggler"
            type="button"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className={`collapse navbar-collapse ${showMobileMenu ? 'show' : ''}`}>
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <a className="nav-link" href="#menu" onClick={(e) => handleNavClick(e, 'menu')}>Меню</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#about" onClick={(e) => handleNavClick(e, 'about')}>О нас</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#about" onClick={(e) => handleNavClick(e, 'about')}>Доставка</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#contacts" onClick={(e) => handleNavClick(e, 'contacts')}>Контакты</a>
              </li>
            </ul>

            <div className="d-flex align-items-center gap-3">
              <a href={`tel:${phone}`} className="text-decoration-none text-dark fw-bold">
                <i className="bi bi-telephone me-2"></i>
                {phone}
              </a>

              <div className="cart-btn-wrapper">
                <button
                  className="btn btn-outline-primary position-relative"
                  onClick={onCartClick}
                  aria-label="Корзина"
                  data-testid="cart-button"
                >
                  <i className="bi bi-cart3"></i>
                  {cartCount > 0 && (
                    <span className="cart-badge" data-testid="cart-badge">{cartCount}</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Header;
