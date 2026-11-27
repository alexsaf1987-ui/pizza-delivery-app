function Hero({ onScrollToMenu }) {
  return (
    <section className="hero">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-6">
            <h1 className="hero-title">
              🍕 Горячая пицца<br />с доставкой за 30 минут
            </h1>
            <p className="hero-subtitle">
              Свежие ингредиенты, авторские рецепты и быстрая доставка 
              прямо к вашей двери. Попробуйте лучшую пиццу в городе!
            </p>
            <button 
              className="btn hero-btn"
              onClick={onScrollToMenu}
            >
              <i className="bi bi-fire me-2"></i>
              Заказать сейчас
            </button>
          </div>
          <div className="col-lg-6 d-none d-lg-block">
            <div className="text-center">
              <img 
                src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop" 
                alt="Вкусная пицца"
                className="img-fluid rounded-4 shadow-lg"
                style={{ transform: 'rotate(5deg)' }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
