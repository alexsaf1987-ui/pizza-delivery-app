import { useState, useEffect } from 'react';

function Footer() {
  const [phone, setPhone] = useState('+7 (495) 689-98-59');
  const [settings, setSettings] = useState(null);

  // Загрузка настроек
  useEffect(() => {
    fetch('http://localhost:3001/api/settings')
      .then(res => res.json())
      .then(data => {
        setSettings(data);
        if (data.phone) setPhone(data.phone);
      })
      .catch(err => console.error('Ошибка загрузки настроек:', err));
  }, []);

  const handleFooterClick = (e, targetId, category = null) => {
    e.preventDefault();
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      // Если указана категория, вызываем событие для фильтрации
      if (category) {
        window.dispatchEvent(new CustomEvent('filterCategory', { detail: category }));
      }
    }
  };

  return (
    <footer className="footer" id="contacts">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <h4 className="footer-title">
              <i className="bi bi-pizza me-2"></i>
              PizzaDelivery
            </h4>
            <p className="text-muted">
              Лучшая пицца в городе с доставкой за 30 минут.
              Готовим с любовью, доставляем с заботой!
            </p>
            <div className="social-links mt-3">
              <a href="#" className="social-link" onClick={(e) => e.preventDefault()}>
                <i className="bi bi-telegram"></i>
              </a>
              <a href="#" className="social-link" onClick={(e) => e.preventDefault()}>
                <i className="bi bi-whatsapp"></i>
              </a>
              <a href="#" className="social-link" onClick={(e) => e.preventDefault()}>
                <i className="bi bi-instagram"></i>
              </a>
              <a href="#" className="social-link" onClick={(e) => e.preventDefault()}>
                <i className="bi bi-vk"></i>
              </a>
            </div>
          </div>

          <div className="col-lg-2 col-md-4">
            <h5 className="mb-3">Меню</h5>
            <ul className="footer-links">
              <li><a href="#menu" onClick={(e) => handleFooterClick(e, 'menu')}>Все пиццы</a></li>
              <li><a href="#menu" onClick={(e) => handleFooterClick(e, 'menu', 'мясные')}>Мясные</a></li>
              <li><a href="#menu" onClick={(e) => handleFooterClick(e, 'menu', 'вегетарианские')}>Вегетарианские</a></li>
              <li><a href="#menu" onClick={(e) => handleFooterClick(e, 'menu', 'острые')}>Острые</a></li>
              <li><a href="#menu" onClick={(e) => handleFooterClick(e, 'menu', 'премиум')}>Премиум</a></li>
            </ul>
          </div>

          <div className="col-lg-2 col-md-4">
            <h5 className="mb-3">Компания</h5>
            <ul className="footer-links">
              <li><a href="#about" onClick={(e) => handleFooterClick(e, 'about')}>О нас</a></li>
              <li><a href="#about" onClick={(e) => handleFooterClick(e, 'about')}>Доставка</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="text-muted">Отзывы</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="text-muted">Вакансии</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="text-muted">Партнёрам</a></li>
            </ul>
          </div>

          <div className="col-lg-4 col-md-4">
            <h5 className="mb-3">Контакты</h5>
            <ul className="footer-links">
              <li>
                <i className="bi bi-geo-alt me-2"></i>
                г. Москва, ул. Пиццерийная, д. 1
              </li>
              <li>
                <i className="bi bi-telephone me-2"></i>
                <a href={`tel:${phone}`} className="text-decoration-none">{phone}</a>
              </li>
              <li>
                <i className="bi bi-envelope me-2"></i>
                <a href="mailto:info@pizzadelivery.ru" className="text-decoration-none">info@pizzadelivery.ru</a>
              </li>
              <li>
                <i className="bi bi-clock me-2"></i>
                Ежедневно с 10:00 до 23:00
              </li>
              {settings && (
                <li className="mt-2">
                  <small className="text-muted">
                    {settings.pickup && <span className="me-2">🏪 Самовывоз</span>}
                    {settings.delivery && <span>🚚 Доставка</span>}
                  </small>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="row align-items-center">
            <div className="col-md-6">
              <p className="mb-0">
                © 2024 PizzaDelivery. Все права защищены.
              </p>
            </div>
            <div className="col-md-6 text-md-end">
              <a href="#" onClick={(e) => e.preventDefault()} className="text-muted text-decoration-none me-3">Политика конфиденциальности</a>
              <a href="#" onClick={(e) => e.preventDefault()} className="text-muted text-decoration-none">Публичная оферта</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
