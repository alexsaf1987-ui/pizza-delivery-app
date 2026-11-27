# 🔧 Address Fix — Дом и Квартира

**Дата:** 2026-03-11  
**Проблема:** В форме заказа были поля "Подъезд" и "Этаж", но для доставки пиццы важнее "Дом" и "Квартира"

---

## ✅ Что исправлено

### 1. Форма заказа (Cart.jsx)

**Было:**
```jsx
<Form.Label>Подъезд</Form.Label>
<Form.Control name="entrance" ... />

<Form.Label>Этаж</Form.Label>
<Form.Control name="floor" ... />
```

**Стало:**
```jsx
<Form.Label>Дом</Form.Label>
<Form.Control name="house" ... />

<Form.Label>Квартира</Form.Label>
<Form.Control name="apartment" ... />
```

---

### 2. Отправка заказа (App.jsx)

**Было:**
```javascript
customer: {
  entrance: orderData.entrance,
  floor: orderData.floor
}
```

**Стало:**
```javascript
customer: {
  house: orderData.house,
  apartment: orderData.apartment
}
```

---

### 3. Валидация (orderValidator.js)

**Добавлено:**
```javascript
if (customer.deliveryMethod === 'delivery') {
  if (!customer.house) {
    errors.push('Дом обязателен');
  }
  if (!customer.apartment) {
    errors.push('Квартира обязательна');
  }
}
```

---

### 4. Сервер (index.js)

**Было:**
```javascript
customer: {
  entrance: customer.entrance?.trim() || '',
  floor: customer.floor?.trim() || ''
}
```

**Стало:**
```javascript
customer: {
  house: customer.house?.trim() || '',
  apartment: customer.apartment?.trim() || ''
}
```

---

### 5. Админ-панель (app.js)

**Было:**
```javascript
${order.customer.entrance ? `Подъезд: ${order.customer.entrance}` : ''}
${order.customer.floor ? `Этаж: ${order.customer.floor}` : ''}
```

**Стало:**
```javascript
${order.customer.house ? `Дом: ${order.customer.house}` : ''}
${order.customer.apartment ? `Квартира: ${order.customer.apartment}` : ''}
```

**Адрес в полном формате:**
```javascript
const addressText = method === 'delivery'
  ? `${order.customer.address}, д. ${order.customer.house}, кв. ${order.customer.apartment}`
  : 'г. Москва, ул. Пиццерийная, д. 1 (самовывоз)';
```

---

### 6. Telegram уведомления (telegram.js)

**Было:**
```javascript
if (customer.entrance) deliveryDetails.push(`подъезд ${customer.entrance}`);
if (customer.floor) deliveryDetails.push(`этаж ${customer.floor}`);
```

**Стало:**
```javascript
if (customer.house) deliveryDetails.push(`д. ${customer.house}`);
if (customer.apartment) deliveryDetails.push(`кв. ${customer.apartment}`);
```

---

## 📁 Изменённые файлы

| Файл | Изменения |
|------|-----------|
| `src/components/Cart.jsx` | Форма: Дом + Квартира |
| `src/App.jsx` | Отправка: house + apartment |
| `server/validators/orderValidator.js` | Валидация полей |
| `server/index.js` | Создание заказа |
| `server/admin/js/app.js` | Отображение в админке |
| `server/telegram.js` | Telegram уведомления |

---

## 🧪 Тестирование

### Новый заказ

**Форма заказа:**
```
Улица: ул. Пушкина
Дом: 10
Квартира: 5
```

**В админке:**
```
📍 Доставка:
ул. Пушкина, д. 10, кв. 5
```

**В Telegram:**
```
📍 Адрес: ул. Пушкина
   └ д. 10, кв. 5
```

---

## ✅ Результат

- ✅ Форма заказа использует правильные поля
- ✅ Валидация требует Дом и Квартиру
- ✅ Админка отображает полный адрес
- ✅ Telegram показывает д. и кв.

**Теперь курьеры не запутаются!** 🎉
