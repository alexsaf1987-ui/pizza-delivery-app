import { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Features from './components/Features';
import Menu from './components/Menu';
import Cart from './components/Cart';
import Footer from './components/Footer';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

function App() {
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [toast, setToast] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Загрузка меню с сервера
  const [pizzas, setPizzas] = useState([]);
  
  useEffect(() => {
    fetch(`${API_URL}/pizzas`)
      .then(res => res.json())
      .then(data => setPizzas(data))
      .catch(err => {
        console.error('Ошибка загрузки меню:', err);
        // Используем локальные данные если сервер недоступен
        import('./data/pizzaData').then(module => {
          setPizzas(module.pizzas);
        });
      });
  }, []);

  // Загрузка корзины из localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('pizzaCart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  // Сохранение корзины в localStorage
  useEffect(() => {
    localStorage.setItem('pizzaCart', JSON.stringify(cart));
  }, [cart]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddToCart = (pizza) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(
        item => item.id === pizza.id && item.size === pizza.size
      );
      
      if (existingItem) {
        return prevCart.map(item =>
          item.id === pizza.id && item.size === pizza.size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      
      return [...prevCart, { ...pizza, quantity: 1 }];
    });
    
    showToast(`🍕 ${pizza.name} (${pizza.sizeName}) добавлена в корзину!`);
  };

  const handleUpdateQuantity = (id, size, delta) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.id === id && item.size === size) {
          const newQuantity = item.quantity + delta;
          return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const handleRemove = (id, size) => {
    setCart(prevCart => prevCart.filter(item => !(item.id === id && item.size === size)));
    showToast('Товар удалён из корзины');
  };

  const handleCheckout = async (orderData) => {
    setIsSubmitting(true);

    try {
      // Подготовка элементов заказа
      const items = orderData.items.map(item => ({
        id: item.id,
        name: item.name,
        size: item.size,
        sizeName: item.sizeName,
        diameter: item.diameter,
        price: item.price,
        quantity: item.quantity
      }));

      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            name: orderData.name,
            phone: orderData.phone,
            entrance: orderData.entrance,
            floor: orderData.floor
          },
          items: items,
          total: orderData.total,
          deliveryAddress: orderData.address,
          paymentMethod: orderData.payment,
          deliveryMethod: orderData.method,
          comment: orderData.comment
        })
      });

      const result = await response.json();

      if (response.ok) {
        setCart([]);
        showToast('✅ Заказ успешно оформлен! Менеджер свяжется с вами.');
      } else {
        throw new Error(result.error || 'Ошибка при создании заказа');
      }
    } catch (error) {
      console.error('Ошибка оформления заказа:', error);
      showToast('❌ Ошибка при оформлении заказа: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleScrollToMenu = () => {
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="app">
      <Header cartCount={cartCount} onCartClick={() => setShowCart(true)} />
      <Hero onScrollToMenu={handleScrollToMenu} />
      <Features />
      <Menu pizzas={pizzas} onAddToCart={handleAddToCart} />
      <Cart 
        show={showCart} 
        onHide={() => setShowCart(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemove={handleRemove}
        onCheckout={handleCheckout}
      />
      <Footer />
      
      {toast && (
        <div className="toast-notification">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
