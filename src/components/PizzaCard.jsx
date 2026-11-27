import { useState } from 'react';
import { sizes } from '../data/pizzaData';

function PizzaCard({ pizza, onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState('M');

  const size = sizes.find(s => s.id === selectedSize);
  
  // Получаем цену из массива sizes или вычисляем через multiplier
  let finalPrice;
  if (pizza.sizes && Array.isArray(pizza.sizes)) {
    const sizeData = pizza.sizes.find(s => s.size === selectedSize);
    finalPrice = sizeData ? sizeData.price : Math.round(pizza.price * size.multiplier);
  } else {
    finalPrice = Math.round(pizza.price * size.multiplier);
  }

  const handleAddToCart = () => {
    onAddToCart({
      ...pizza,
      size: selectedSize,
      sizeName: size.name,
      diameter: size.diameter,
      price: finalPrice
    });
  };

  return (
    <div className="pizza-card" data-testid="pizza-card">
      <div className="pizza-image-wrapper">
        <img
          src={pizza.image}
          alt={pizza.name}
          className="pizza-image"
        />
        {pizza.popular && (
          <span className="popular-badge">
            <i className="bi bi-star-fill me-1"></i>
            Хит
          </span>
        )}
      </div>

      <div className="pizza-body">
        <h3 className="pizza-name">{pizza.name}</h3>
        <p className="pizza-description">{pizza.description}</p>

        <div className="size-selector">
          {sizes.map(s => (
            <button
              key={s.id}
              className={`size-btn ${selectedSize === s.id ? 'active' : ''}`}
              onClick={() => setSelectedSize(s.id)}
            >
              {s.id}
            </button>
          ))}
        </div>
        <div className="text-muted small mb-2">
          <i className="bi bi-rulers me-1"></i>
          {size.diameter}
        </div>

        <div className="pizza-footer">
          <span className="pizza-price">{finalPrice} ₽</span>
          <button
            className="add-to-cart-btn"
            onClick={handleAddToCart}
          >
            <i className="bi bi-cart-plus"></i>
            В корзину
          </button>
        </div>
      </div>
    </div>
  );
}

export default PizzaCard;
