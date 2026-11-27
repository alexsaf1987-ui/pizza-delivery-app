# 🔧 Исправление валидации входных данных

## Проблема
В `POST /api/orders` нет валидации обязательных полей. Можно создать заказ с пустым именем, телефоном или без товаров.

## Решение

### Шаг 1: Создать файл валидатора

Создать `server/validators/orderValidator.js`:

```javascript
/**
 * Валидатор для заказов
 */

// Регулярные выражения
const PHONE_REGEX = /^[\d\s\-\+\(\)]{10,}$/;
const NAME_REGEX = /^[a-zA-Zа-яА-ЯёЁ\s\-]{2,50}$/;

/**
 * Валидирует данные заказчика
 * @param {Object} customer - Данные заказчика
 * @returns {Object} { valid, errors }
 */
export function validateCustomer(customer) {
  const errors = [];

  if (!customer) {
    return { valid: false, errors: ['Данные заказчика отсутствуют'] };
  }

  // Имя
  if (!customer.name || !customer.name.trim()) {
    errors.push('Имя обязательно');
  } else if (!NAME_REGEX.test(customer.name.trim())) {
    errors.push('Имя должно быть от 2 до 50 символов, только буквы');
  }

  // Телефон
  if (!customer.phone || !customer.phone.trim()) {
    errors.push('Телефон обязателен');
  } else if (!PHONE_REGEX.test(customer.phone.trim())) {
    errors.push('Телефон должен содержать минимум 10 цифр');
  }

  // Адрес (только для доставки)
  if (customer.deliveryMethod === 'delivery') {
    if (!customer.address || !customer.address.trim()) {
      errors.push('Адрес доставки обязателен');
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Валидирует товары в заказе
 * @param {Array} items - Массив товаров
 * @returns {Object} { valid, errors }
 */
export function validateItems(items) {
  const errors = [];

  if (!Array.isArray(items)) {
    return { valid: false, errors: ['Товары должны быть массивом'] };
  }

  if (items.length === 0) {
    return { valid: false, errors: ['Заказ должен содержать хотя бы один товар'] };
  }

  // Максимальное количество товаров
  const MAX_ITEMS = 50;
  const totalQuantity = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  
  if (totalQuantity > MAX_ITEMS) {
    errors.push(`Максимальное количество товаров: ${MAX_ITEMS}`);
  }

  // Валидация каждого товара
  items.forEach((item, index) => {
    if (!item.name) {
      errors.push(`Товар #${index + 1}: название обязательно`);
    }
    if (!item.price || item.price < 0) {
      errors.push(`Товар #${index + 1}: цена должна быть положительной`);
    }
    if (item.quantity && (item.quantity < 1 || item.quantity > 10)) {
      errors.push(`Товар #${index + 1}: количество от 1 до 10`);
    }
  });

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Валидирует общую сумму заказа
 * @param {number} total - Сумма заказа
 * @returns {Object} { valid, errors }
 */
export function validateTotal(total) {
  const errors = [];

  if (total === undefined || total === null) {
    errors.push('Сумма заказа обязательна');
  } else if (isNaN(total)) {
    errors.push('Сумма заказа должна быть числом');
  } else if (total < 0) {
    errors.push('Сумма заказа не может быть отрицательной');
  } else {
    // Максимальная сумма заказа
    const MAX_TOTAL = 50000;
    if (total > MAX_TOTAL) {
      errors.push(`Максимальная сумма заказа: ${MAX_TOTAL}₽`);
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Валидирует способ оплаты
 * @param {string} paymentMethod - Способ оплаты
 * @returns {Object} { valid, errors }
 */
export function validatePaymentMethod(paymentMethod) {
  const validMethods = ['card', 'cash'];
  
  if (!paymentMethod) {
    return { 
      valid: false, 
      errors: ['Способ оплаты обязателен'] 
    };
  }

  if (!validMethods.includes(paymentMethod)) {
    return {
      valid: false,
      errors: [`Неверный способ оплаты. Допустимые: ${validMethods.join(', ')}`]
    };
  }

  return { valid: true, errors: [] };
}

/**
 * Валидирует способ доставки
 * @param {string} deliveryMethod - Способ доставки
 * @returns {Object} { valid, errors }
 */
export function validateDeliveryMethod(deliveryMethod) {
  const validMethods = ['delivery', 'pickup'];
  
  if (!deliveryMethod) {
    return { 
      valid: false, 
      errors: ['Способ доставки обязателен'] 
    };
  }

  if (!validMethods.includes(deliveryMethod)) {
    return {
      valid: false,
      errors: [`Неверный способ доставки. Допустимые: ${validMethods.join(', ')}`]
    };
  }

  return { valid: true, errors: [] };
}

/**
 * Полная валидация заказа
 * @param {Object} orderData - Данные заказа
 * @returns {Object} { valid, errors }
 */
export function validateOrder(orderData) {
  const allErrors = [];

  // Валидация заказчика
  const customerResult = validateCustomer({
    ...orderData.customer,
    deliveryMethod: orderData.deliveryMethod
  });
  if (!customerResult.valid) {
    allErrors.push(...customerResult.errors);
  }

  // Валидация товаров
  const itemsResult = validateItems(orderData.items);
  if (!itemsResult.valid) {
    allErrors.push(...itemsResult.errors);
  }

  // Валидация суммы
  const totalResult = validateTotal(orderData.total);
  if (!totalResult.valid) {
    allErrors.push(...totalResult.errors);
  }

  // Валидация оплаты
  const paymentResult = validatePaymentMethod(orderData.paymentMethod);
  if (!paymentResult.valid) {
    allErrors.push(...paymentResult.errors);
  }

  // Валидация доставки
  const deliveryResult = validateDeliveryMethod(orderData.deliveryMethod);
  if (!deliveryResult.valid) {
    allErrors.push(...deliveryResult.errors);
  }

  return {
    valid: allErrors.length === 0,
    errors: allErrors
  };
}
```

### Шаг 2: Обновить POST /api/orders

В `server/index.js` заменить обработчик:

```javascript
// Было (СТРОКИ ~93-110):
app.post('/api/orders', async (req, res) => {
  const { customer, items, total, deliveryAddress, paymentMethod, comment, deliveryMethod } = req.body;

  const order = {
    id: uuidv4(),
    customer: {
      name: customer.name || '',
      phone: customer.phone || '',
      address: deliveryAddress || '',
      entrance: customer.entrance || '',
      floor: customer.floor || ''
    },
    items: items || [],
    total: total || 0,
    paymentMethod: paymentMethod || 'card',
    deliveryMethod: deliveryMethod || 'delivery',
    comment: comment || '',
    status: 'new',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.data.orders.push(order);
  await db.write();

  sendOrderNotification(order, db.data.settings)
    .then(sent => {
      if (sent) {
        console.log(`✅ Telegram-уведомление для заказа #${order.id.slice(-6)} отправлено`);
      } else {
        console.log(`⚠️ Telegram-уведомление для заказа #${order.id.slice(-6)} не отправлено`);
      }
    })
    .catch(err => {
      console.error(`❌ Ошибка отправки Telegram-уведомления:`, err.message);
    });

  res.status(201).json({ message: 'Заказ создан', order });
});
```

```javascript
// Стало (ЗАМЕНИТЬ):
import { validateOrder } from './validators/orderValidator.js';

app.post('/api/orders', async (req, res) => {
  const { customer, items, total, deliveryAddress, paymentMethod, comment, deliveryMethod } = req.body;

  // ✅ ВАЛИДАЦИЯ ВХОДНЫХ ДАННЫХ
  const validation = validateOrder({
    customer: {
      name: customer?.name,
      phone: customer?.phone,
      address: deliveryAddress,
      entrance: customer?.entrance,
      floor: customer?.floor,
      deliveryMethod
    },
    items,
    total,
    paymentMethod,
    deliveryMethod
  });

  if (!validation.valid) {
    return res.status(400).json({ 
      error: 'Ошибка валидации',
      details: validation.errors
    });
  }

  // Создание заказа (теперь данные гарантированно валидны)
  const order = {
    id: uuidv4(),
    customer: {
      name: customer.name.trim(),
      phone: customer.phone.trim(),
      address: deliveryAddress?.trim() || '',
      entrance: customer.entrance?.trim() || '',
      floor: customer.floor?.trim() || ''
    },
    items: items.map(item => ({
      id: item.id,
      name: item.name,
      size: item.size,
      sizeName: item.sizeName,
      diameter: item.diameter,
      price: item.price,
      quantity: item.quantity || 1
    })),
    total: Number(total),
    paymentMethod,
    deliveryMethod,
    comment: comment?.trim() || '',
    status: 'new',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.data.orders.push(order);
  await db.write();

  // Асинхронная отправка уведомления (не блокирует ответ)
  sendOrderNotification(order, db.data.settings)
    .then(sent => {
      console.log(`[${sent ? '✅' : '⚠️'}] Telegram для заказа #${order.id.slice(-6)}`);
    })
    .catch(err => {
      console.error(`❌ Telegram ошибка для заказа #${order.id.slice(-6)}:`, err.message);
    });

  res.status(201).json({ 
    message: 'Заказ успешно создан',
    order 
  });
});
```

### Шаг 3: Тесты для валидатора

Создать `server/tests/validators/orderValidator.test.js`:

```javascript
import { describe, it } from 'node:test';
import assert from 'node:assert';
import { validateOrder, validateCustomer, validateItems } from '../../validators/orderValidator.js';

describe('Order Validator', () => {
  describe('validateCustomer', () => {
    it('должен принимать валидные данные', () => {
      const result = validateCustomer({
        name: 'Иван Иванов',
        phone: '+7 (999) 123-45-67'
      });
      
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.errors.length, 0);
    });

    it('должен отклонять пустое имя', () => {
      const result = validateCustomer({
        name: '',
        phone: '+7 (999) 123-45-67'
      });
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('Имя обязательно'));
    });

    it('должен отклонять пустой телефон', () => {
      const result = validateCustomer({
        name: 'Иван',
        phone: ''
      });
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('Телефон обязателен'));
    });

    it('должен отклонять короткий телефон', () => {
      const result = validateCustomer({
        name: 'Иван',
        phone: '123'
      });
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('минимум 10 цифр'));
    });
  });

  describe('validateItems', () => {
    it('должен принимать валидные товары', () => {
      const result = validateItems([
        { name: 'Пицца', price: 500, quantity: 2 }
      ]);
      
      assert.strictEqual(result.valid, true);
    });

    it('должен отклонять пустой массив', () => {
      const result = validateItems([]);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('хотя бы один товар'));
    });

    it('должен отклонять не массив', () => {
      const result = validateItems('not an array');
      
      assert.strictEqual(result.valid, false);
    });

    it('должен отклонять слишком много товаров', () => {
      const items = Array(51).fill({ name: 'Пицца', price: 500, quantity: 1 });
      const result = validateItems(items);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('Максимальное количество'));
    });
  });

  describe('validateOrder', () => {
    it('должен принимать полный валидный заказ', () => {
      const result = validateOrder({
        customer: {
          name: 'Иван',
          phone: '+7 (999) 123-45-67',
          address: 'ул. Пушкина, д. 10'
        },
        items: [{ name: 'Пицца', price: 500, quantity: 2 }],
        total: 1000,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      });
      
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.errors.length, 0);
    });

    it('должен отклонять заказ без товаров', () => {
      const result = validateOrder({
        customer: { name: 'Иван', phone: '+7 (999) 123-45-67' },
        items: [],
        total: 0,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      });
      
      assert.strictEqual(result.valid, false);
    });
  });
});
```

### Шаг 4: Обновить package.json

Добавить скрипт для тестов валидатора:

```json
{
  "scripts": {
    "test:validator": "node --test server/tests/validators/*.test.js"
  }
}
```

### Шаг 5: Запустить тесты

```bash
npm run test:validator
```

---

## Проблема 2: Передача токена через query params (Critical)

**Где:** `server/index.js`, `/api/telegram/check`

### Решение

```javascript
// БЫЛО (GET с токеном в query):
app.get('/api/telegram/check', async (req, res) => {
  const { token } = req.query;
  const botToken = token || getTelegramToken();

  if (!botToken) {
    return res.json({ success: false, error: 'Токен бота не указан' });
  }

  const result = await checkTelegramConnection(botToken);
  res.json(result);
});
```

```javascript
// СТАЛО (POST с токеном в body):
app.post('/api/telegram/check', async (req, res) => {
  const { token } = req.body;  // ✅ Токен в body (не логируется в access log)
  const botToken = token || getTelegramToken();

  if (!botToken) {
    return res.status(400).json({ 
      success: false, 
      error: 'Токен бота не указан' 
    });
  }

  // Проверка формата токена (простая валидация)
  if (typeof botToken !== 'string' || botToken.length < 20) {
    return res.status(400).json({
      success: false,
      error: 'Неверный формат токена'
    });
  }

  const result = await checkTelegramConnection(botToken);
  res.json(result);
});
```

**Также обновить админ-панель** (`server/admin/js/*.js`):

```javascript
// Было (GET запрос):
const response = await fetch(`/api/telegram/check?token=${token}`);

// Стало (POST запрос):
const response = await fetch('/api/telegram/check', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ token })
});
```

---

## Проблема 3: Низкое покрытие тестами (~15% → 70%)

### План увеличения покрытия

#### Шаг 1: Настроить Jest или использовать node:test

```bash
npm install --save-dev node:test
```

#### Шаг 2: Создать структуру тестов

```
pizza-delivery/
├── src/
│   └── tests/
│       ├── components/
│       │   ├── Header.test.jsx
│       │   ├── Cart.test.jsx
│       │   └── Menu.test.jsx
│       ├── App.test.jsx
│       └── setup.js
├── server/
│   └── tests/
│       ├── api/
│       │   ├── orders.test.js
│       │   ├── pizzas.test.js
│       │   └── settings.test.js
│       ├── validators/
│       │   └── orderValidator.test.js
│       └── telegram.test.js
└── package.json
```

#### Шаг 3: Добавить скрипты в package.json

```json
{
  "scripts": {
    "test": "node --test",
    "test:coverage": "node --test --experimental-test-coverage",
    "test:frontend": "vitest",
    "test:backend": "node --test server/tests/"
  }
}
```

#### Шаг 4: Приоритетные тесты для написания

**Backend (сервер):**

1. `server/tests/api/orders.test.js` — тесты API заказов
   - POST /api/orders (валидный заказ)
   - POST /api/orders (невалидный заказ)
   - GET /api/orders
   - PATCH /api/orders/:id/status
   - DELETE /api/orders/:id

2. `server/tests/api/pizzas.test.js` — тесты API пицц
   - GET /api/pizzas
   - POST /api/pizzas
   - PUT /api/pizzas/:id
   - DELETE /api/pizzas/:id

3. `server/tests/telegram.test.js` — тесты Telegram
   - sendOrderNotification (успех)
   - sendOrderNotification (ошибка)
   - checkTelegramConnection

**Frontend (React):**

4. `src/tests/components/Cart.test.jsx` — тесты корзины
   - Добавление товара
   - Удаление товара
   - Изменение количества
   - Подсчёт суммы

5. `src/tests/App.test.jsx` — тесты App
   - Загрузка меню
   - Оформление заказа
   - Обработка ошибок

#### Шаг 5: Пример теста API заказов

```javascript
// server/tests/api/orders.test.js
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';

// Моки для db
const mockDb = {
  data: {
    orders: [],
    pizzas: [],
    settings: {}
  },
  read: async () => {},
  write: async () => {}
};

describe('Orders API', () => {
  beforeEach(() => {
    mockDb.data.orders = [];
  });

  describe('POST /api/orders', () => {
    it('должен создавать валидный заказ', async () => {
      const orderData = {
        customer: {
          name: 'Иван Иванов',
          phone: '+7 (999) 123-45-67',
          address: 'ул. Пушкина, д. 10'
        },
        items: [
          { id: '1', name: 'Пепперони', price: 500, quantity: 2 }
        ],
        total: 1000,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      };

      // Здесь будет вызов API через supertest или аналог
      // const response = await request(app)
      //   .post('/api/orders')
      //   .send(orderData);
      
      // assert.strictEqual(response.status, 201);
      // assert.ok(response.body.order.id);
      // assert.strictEqual(response.body.order.customer.name, 'Иван Иванов');
    });

    it('должен отклонять заказ без имени', async () => {
      const orderData = {
        customer: {
          name: '',
          phone: '+7 (999) 123-45-67'
        },
        items: [{ id: '1', name: 'Пицца', price: 500 }],
        total: 500,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      };

      // const response = await request(app)
      //   .post('/api/orders')
      //   .send(orderData);
      
      // assert.strictEqual(response.status, 400);
      // assert.ok(response.body.details.includes('Имя обязательно'));
    });

    it('должен отклонять заказ без товаров', async () => {
      const orderData = {
        customer: { name: 'Иван', phone: '+7 (999) 123-45-67' },
        items: [],
        total: 0,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      };

      // const response = await request(app)
      //   .post('/api/orders')
      //   .send(orderData);
      
      // assert.strictEqual(response.status, 400);
    });
  });
});
```

#### Шаг 6: Запуск тестов с покрытием

```bash
# Backend тесты с покрытием
node --test --experimental-test-coverage server/tests/

# Frontend тесты (если используете Vitest)
npm run test:frontend -- --coverage
```

---

## 📋 Чек-лист выполнения

### Валидация (Приоритет 1)

- [ ] Создать `server/validators/orderValidator.js`
- [ ] Обновить `POST /api/orders` в `server/index.js`
- [ ] Создать `server/tests/validators/orderValidator.test.js`
- [ ] Запустить тесты валидатора
- [ ] Проверить ручное тестирование (оформить заказ на сайте)

### Telegram токен (Приоритет 1)

- [ ] Изменить `/api/telegram/check` с GET на POST
- [ ] Обновить админ-панель (fetch запрос)
- [ ] Проверить в админ-панели проверку подключения

### Тесты (Приоритет 2)

- [ ] Настроить `node:test` или Jest
- [ ] Создать 5 тестов для API заказов
- [ ] Создать 3 теста для API пицц
- [ ] Создать 2 теста для Telegram
- [ ] Создать 3 теста для React компонентов
- [ ] Достичь покрытия 40%
- [ ] Добавить ещё тесты до 70%

---

## ⏱️ Оценка времени

| Задача | Время |
|--------|-------|
| Валидатор + тесты | 2-3 часа |
| Telegram токен | 30 минут |
| Тесты API (backend) | 4-6 часов |
| Тесты компонентов (frontend) | 6-8 часов |
| **Итого** | **~13-18 часов** |

---

Хотите, чтобы я начал реализацию этих исправлений?
