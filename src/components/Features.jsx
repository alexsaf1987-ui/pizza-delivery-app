function Features() {
  return (
    <section className="features" id="about">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-3">
            <div className="feature-card">
              <i className="bi bi-stopwatch feature-icon"></i>
              <h4 className="feature-title">Быстрая доставка</h4>
              <p className="feature-text">Доставим за 30 минут или пицца бесплатно</p>
            </div>
          </div>
          <div className="col-md-3">
            <div className="feature-card">
              <i className="bi bi-shield-check feature-icon"></i>
              <h4 className="feature-title">Гарантия качества</h4>
              <p className="feature-text">Только свежие ингредиенты и проверенные рецепты</p>
            </div>
          </div>
          <div className="col-md-3">
            <div className="feature-card">
              <i className="bi bi-truck feature-icon"></i>
              <h4 className="feature-title">Бесплатная доставка</h4>
              <p className="feature-text">При заказе от 1000 ₽ доставка за наш счёт</p>
            </div>
          </div>
          <div className="col-md-3">
            <div className="feature-card">
              <i className="bi bi-headset feature-icon"></i>
              <h4 className="feature-title">Поддержка 24/7</h4>
              <p className="feature-text">Отвечаем на звонки в любое время суток</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Features;
