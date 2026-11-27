import { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col } from 'react-bootstrap';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

function Cart({ show, onHide, cart, onUpdateQuantity, onRemove, onCheckout }) {
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [orderData, setOrderData] = useState({
    name: '',
    phone: '',
    address: '',
    payment: 'card',
    comment: '',
    method: 'delivery' // 'delivery' или 'pickup'
  });

  // Загрузка настроек (самовывоз/доставка)
  useEffect(() => {
    setIsLoading(true);
    setError(null);
    fetch(`${API_URL}/settings`)
      .then(res => res.json())
      .then(data => {
        setSettings(data);
        // Если доставка недоступна, по умолчанию самовывоз
        if (!data.delivery) {
          setOrderData(prev => ({ ...prev, method: 'pickup' }));
        }
      })
      .catch(err => {
        console.error('Ошибка загрузки настроек:', err);
        setError('Не удалось загрузить настройки доставки');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = orderData.method === 'delivery' ? (total > 1000 ? 0 : 199) : 0;
  const finalTotal = total + deliveryFee;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setOrderData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = () => {
    // Проверка полей в зависимости от способа получения
    if (!orderData.name || !orderData.phone) {
      alert('Пожалуйста, заполните имя и телефон');
      return;
    }
    if (orderData.method === 'delivery' && !orderData.address) {
      alert('Пожалуйста, укажите адрес доставки');
      return;
    }
    onCheckout({ ...orderData, total: finalTotal, items: cart });
    setShowCheckoutForm(false);
    onHide();
  };

  const handleCheckout = () => {
    setShowCheckoutForm(true);
  };

  return (
    <>
      <Modal show={show} onHide={onHide} size="lg" className="cart-modal">
        <Modal.Header closeButton className="cart-header">
          <Modal.Title>
            <i className="bi bi-cart3 me-2"></i>
            Корзина
          </Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          {cart.length === 0 ? (
            <div className="empty-cart">
              <i className="bi bi-cart-x empty-cart-icon"></i>
              <h4>Корзина пуста</h4>
              <p className="empty-cart-text">Добавьте вкусную пиццу из нашего меню!</p>
              <Button variant="primary" onClick={onHide}>
                <i className="bi bi-pizza me-2"></i>
                Перейти к меню
              </Button>
            </div>
          ) : (
            <>
              {!showCheckoutForm ? (
                <>
                  <div className="cart-items">
                    {cart.map(item => (
                      <div key={`${item.id}-${item.size}`} className="cart-item">
                        <img 
                          src={item.image} 
                          alt={item.name}
                          className="cart-item-image"
                        />
                        <div className="cart-item-details">
                          <div className="cart-item-name">{item.name}</div>
                          <div className="cart-item-size">
                            {item.sizeName} ({item.diameter})
                          </div>
                          <div className="text-muted">{item.price} ₽</div>
                        </div>
                        <div className="d-flex flex-column align-items-center gap-2">
                          <div className="cart-item-quantity">
                            <button
                              className="qty-btn"
                              onClick={() => onUpdateQuantity(item.id, item.size, -1)}
                              data-testid="qty-minus"
                              aria-label="Уменьшить количество"
                            >
                              <i className="bi bi-dash"></i>
                            </button>
                            <span className="fw-bold px-2">{item.quantity}</span>
                            <button
                              className="qty-btn"
                              onClick={() => onUpdateQuantity(item.id, item.size, 1)}
                              data-testid="qty-plus"
                              aria-label="Увеличить количество"
                            >
                              <i className="bi bi-plus"></i>
                            </button>
                          </div>
                          <button
                            className="remove-btn"
                            onClick={() => onRemove(item.id, item.size)}
                            data-testid="remove-item"
                            aria-label="Удалить товар"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="cart-total">
                    <div className="total-row">
                      <span>Подытог:</span>
                      <span>{total} ₽</span>
                    </div>
                    <div className="total-row">
                      <span>Доставка:</span>
                      <span>{deliveryFee === 0 ? 'Бесплатно' : `${deliveryFee} ₽`}</span>
                    </div>
                    {deliveryFee > 0 && (
                      <div className="text-muted small">
                        <i className="bi bi-info-circle me-1"></i>
                        Бесплатно от 1000 ₽
                      </div>
                    )}
                    <div className="total-row final">
                      <span>Итого:</span>
                      <span>{finalTotal} ₽</span>
                    </div>
                  </div>

                  <button className="checkout-btn" onClick={handleCheckout}>
                    <i className="bi bi-check-circle me-2"></i>
                    Оформить заказ
                  </button>
                </>
              ) : (
                <div className="checkout-form">
                  <h5 className="mb-4">
                    <i className="bi bi-receipt me-2"></i>
                    Оформление заказа
                  </h5>

                  {isLoading ? (
                    <div className="text-center py-4">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Загрузка...</span>
                      </div>
                      <p className="mt-2 text-muted">Загрузка настроек...</p>
                    </div>
                  ) : error ? (
                    <div className="alert alert-warning" role="alert">
                      <i className="bi bi-exclamation-triangle me-2"></i>
                      {error}
                      <button
                        className="btn btn-sm btn-outline-warning ms-3"
                        onClick={() => window.location.reload()}
                      >
                        Повторить
                      </button>
                    </div>
                  ) : (
                    <Form>
                      <Form.Group className="mb-4">
                        <Form.Label>Способ получения *</Form.Label>
                        <div className="d-flex gap-3">
                          <Form.Check
                            type="radio"
                            name="method"
                            id="method-delivery"
                            label={
                              <>
                                <i className="bi bi-truck me-2"></i>
                                Доставка {settings?.delivery !== false && '(бесплатно от 1000 ₽)'}
                              </>
                            }
                            checked={orderData.method === 'delivery'}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setOrderData(prev => ({ ...prev, method: 'delivery' }))
                              }
                            }}
                            disabled={settings?.delivery === false}
                          />
                          <Form.Check
                            type="radio"
                            name="method"
                            id="method-pickup"
                            label={
                              <>
                                <i className="bi bi-shop me-2"></i>
                                Самовывоз {settings?.pickup !== false && '(бесплатно)'}
                              </>
                            }
                            checked={orderData.method === 'pickup'}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setOrderData(prev => ({ ...prev, method: 'pickup' }))
                              }
                            }}
                            disabled={settings?.pickup === false}
                          />
                        </div>
                      </Form.Group>

                      {orderData.method === 'delivery' && (
                        <>
                          <Row>
                            <Col md={6}>
                              <Form.Group className="mb-3">
                                <Form.Label>Ваше имя *</Form.Label>
                                <Form.Control
                                  type="text"
                                  name="name"
                                  value={orderData.name}
                                  onChange={handleInputChange}
                                  placeholder="Иван Иванов"
                                />
                              </Form.Group>
                            </Col>
                            <Col md={6}>
                              <Form.Group className="mb-3">
                                <Form.Label>Телефон *</Form.Label>
                                <Form.Control
                                  type="tel"
                                  name="phone"
                                  value={orderData.phone}
                                  onChange={handleInputChange}
                                  placeholder="+7 (___) ___-__-__"
                                />
                              </Form.Group>
                            </Col>
                          </Row>

                          <Form.Group className="mb-3">
                            <Form.Label>Адрес доставки *</Form.Label>
                            <Form.Control
                              type="text"
                              name="address"
                              value={orderData.address}
                              onChange={handleInputChange}
                              placeholder="Улица, дом, квартира"
                            />
                          </Form.Group>

                          <Row>
                            <Col md={6}>
                              <Form.Group className="mb-3">
                                <Form.Label>Подъезд</Form.Label>
                                <Form.Control
                                  type="text"
                                  name="entrance"
                                  onChange={handleInputChange}
                                  placeholder="№ подъезда"
                                />
                              </Form.Group>
                            </Col>
                            <Col md={6}>
                              <Form.Group className="mb-3">
                                <Form.Label>Этаж</Form.Label>
                                <Form.Control
                                  type="text"
                                  name="floor"
                                  onChange={handleInputChange}
                                  placeholder="Этаж"
                                />
                              </Form.Group>
                            </Col>
                          </Row>
                        </>
                      )}

                      {orderData.method === 'pickup' && (
                        <>
                          <Row>
                            <Col md={6}>
                              <Form.Group className="mb-3">
                                <Form.Label>Ваше имя *</Form.Label>
                                <Form.Control
                                  type="text"
                                  name="name"
                                  value={orderData.name}
                                  onChange={handleInputChange}
                                  placeholder="Иван Иванов"
                                />
                              </Form.Group>
                            </Col>
                            <Col md={6}>
                              <Form.Group className="mb-3">
                                <Form.Label>Телефон *</Form.Label>
                                <Form.Control
                                  type="tel"
                                  name="phone"
                                  value={orderData.phone}
                                  onChange={handleInputChange}
                                  placeholder="+7 (___) ___-__-__"
                                />
                              </Form.Group>
                            </Col>
                          </Row>

                          <div className="alert alert-info">
                            <i className="bi bi-info-circle me-2"></i>
                            Вы сможете забрать заказ по адресу: <strong>г. Москва, ул. Пиццерийная, д. 1</strong>
                            <br />
                            Режим работы: <strong>Ежедневно с 10:00 до 23:00</strong>
                          </div>
                        </>
                      )}

                      <Form.Group className="mb-3">
                        <Form.Label>Способ оплаты</Form.Label>
                        <div className="d-flex gap-3">
                          <Form.Check
                            type="radio"
                            name="payment"
                            id="payment-card"
                            label={
                              <>
                                <i className="bi bi-credit-card me-2"></i>
                                Картой онлайн
                              </>
                            }
                            checked={orderData.payment === 'card'}
                            onChange={(e) => setOrderData(prev => ({ ...prev, payment: 'card' }))}
                          />
                          <Form.Check
                            type="radio"
                            name="payment"
                            id="payment-cash"
                            label={
                              <>
                                <i className="bi bi-cash me-2"></i>
                                При получении
                              </>
                            }
                            checked={orderData.payment === 'cash'}
                            onChange={(e) => setOrderData(prev => ({ ...prev, payment: 'cash' }))}
                          />
                        </div>
                      </Form.Group>

                      <Form.Group className="mb-4">
                        <Form.Label>Комментарий к заказу</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={2}
                          name="comment"
                          value={orderData.comment}
                          onChange={handleInputChange}
                          placeholder="Пожелания к заказу"
                        />
                      </Form.Group>

                      <div className="cart-total">
                        <div className="total-row">
                          <span>Подытог:</span>
                          <span>{total} ₽</span>
                        </div>
                        <div className="total-row">
                          <span>
                            {orderData.method === 'delivery' ? 'Доставка:' : 'Самовывоз:'}
                          </span>
                          <span>
                            {orderData.method === 'delivery'
                              ? (deliveryFee === 0 ? 'Бесплатно' : `${deliveryFee} ₽`)
                              : 'Бесплатно'
                            }
                          </span>
                        </div>
                        {orderData.method === 'delivery' && deliveryFee > 0 && (
                          <div className="text-muted small">
                            <i className="bi bi-info-circle me-1"></i>
                            Бесплатно от 1000 ₽
                          </div>
                        )}
                        <div className="total-row final">
                          <span>К оплате:</span>
                          <span>{finalTotal} ₽</span>
                        </div>
                      </div>

                      <div className="d-flex gap-2 mt-3">
                        <Button
                          variant="outline-secondary"
                          onClick={() => setShowCheckoutForm(false)}
                          className="flex-fill"
                        >
                          Назад
                        </Button>
                        <Button
                          variant="success"
                          onClick={handleSubmitOrder}
                          className="flex-fill"
                        >
                          <i className="bi bi-check-lg me-2"></i>
                          Подтвердить заказ
                        </Button>
                      </div>
                    </Form>
                  )}
                </div>
              )}
            </>
          )}
        </Modal.Body>
      </Modal>
    </>
  );
}

export default Cart;
