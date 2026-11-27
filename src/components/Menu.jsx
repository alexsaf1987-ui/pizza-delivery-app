import { useState, useEffect } from 'react';
import { categories } from '../data/pizzaData';
import PizzaCard from './PizzaCard';

function Menu({ pizzas = [], onAddToCart }) {
  const [activeCategory, setActiveCategory] = useState('all');

  // Обработчик события фильтрации из Footer
  useEffect(() => {
    const handleFilterCategory = (event) => {
      const category = event.detail;
      setActiveCategory(category);
    };

    window.addEventListener('filterCategory', handleFilterCategory);
    return () => window.removeEventListener('filterCategory', handleFilterCategory);
  }, []);

  const filteredPizzas = activeCategory === 'all'
    ? pizzas
    : pizzas.filter(p => p.category === activeCategory);

  return (
    <section id="menu" className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="display-5 fw-bold mb-3">
            <i className="bi bi-pizza me-2" style={{ color: 'var(--primary-color)' }}></i>
            Наше меню
          </h2>
          <p className="text-muted lead">
            Выберите свою идеальную пиццу из 12 вкусов
          </p>
        </div>

        <div className="category-filter">
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`category-btn ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <i className={`bi ${cat.icon}`}></i>
              {cat.name}
            </button>
          ))}
        </div>

        <div className="row g-4">
          {filteredPizzas.map(pizza => (
            <div key={pizza.id} className="col-12 col-md-6 col-lg-4">
              <PizzaCard pizza={pizza} onAddToCart={onAddToCart} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Menu;
