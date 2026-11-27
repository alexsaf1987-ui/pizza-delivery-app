/**
 * Скрипт создания 10 сложных заказов
 * Ограничение: максимум 2 заказа в минуту (rate limiting)
 */

const API_URL = 'http://localhost:3001/api';

// Данные для заказов
const orders = [
  {
    customer: { name: 'Александр Петров', phone: '+7 (999) 111-22-33' },
    items: [
      { id: '1', name: 'Пепперони', size: 'M', sizeName: 'Средняя', diameter: '32 см', price: 599, quantity: 2 },
      { id: '2', name: 'Маргарита', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 799, quantity: 1 }
    ],
    total: 1997,
    deliveryAddress: 'ул. Ленина, д. 10, кв. 5',
    paymentMethod: 'card',
    deliveryMethod: 'delivery',
    comment: 'Домофон не работает, звонить заранее!'
  },
  {
    customer: { name: 'Елена Смирнова', phone: '+7 (999) 222-33-44' },
    items: [
      { id: '3', name: 'Гавайская', size: 'S', sizeName: 'Маленькая', diameter: '25 см', price: 399, quantity: 3 },
      { id: '4', name: 'Карбонара', size: 'M', sizeName: 'Средняя', diameter: '32 см', price: 549, quantity: 2 },
      { id: '5', name: 'Вегетарианская', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 649, quantity: 1 }
    ],
    total: 2844,
    deliveryAddress: 'пр. Мира, д. 25, офис 301',
    paymentMethod: 'cash',
    deliveryMethod: 'delivery',
    comment: 'Оставить у двери, не звонить'
  },
  {
    customer: { name: 'Дмитрий Козлов', phone: '+7 (999) 333-44-55' },
    items: [
      { id: '6', name: 'Мясная', size: 'XL', sizeName: 'Огромная', diameter: '45 см', price: 999, quantity: 2 },
      { id: '7', name: 'Сырная', size: 'M', sizeName: 'Средняя', diameter: '32 см', price: 499, quantity: 1 },
      { id: '8', name: 'Острая', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 699, quantity: 1 },
      { id: '9', name: 'Грибная', size: 'S', sizeName: 'Маленькая', diameter: '25 см', price: 449, quantity: 2 }
    ],
    total: 3744,
    deliveryAddress: 'ул. Пушкина, д. 7, подъезд 3, этаж 5',
    paymentMethod: 'card',
    deliveryMethod: 'delivery',
    comment: 'Нужны ножи и вилки на 4 персоны'
  },
  {
    customer: { name: 'Ольга Морозова', phone: '+7 (999) 444-55-66' },
    items: [
      { id: '10', name: 'Четыре сыра', size: 'M', sizeName: 'Средняя', diameter: '32 см', price: 629, quantity: 1 },
      { id: '11', name: 'Дьябло', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 729, quantity: 1 }
    ],
    total: 1358,
    deliveryAddress: 'ул. Гоголя, д. 15, кв. 42',
    paymentMethod: 'card',
    deliveryMethod: 'delivery',
    comment: 'Аллергия на орехи, не добавлять!'
  },
  {
    customer: { name: 'Игорь Васильев', phone: '+7 (999) 555-66-77' },
    items: [
      { id: '12', name: 'Пепперони', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 699, quantity: 3 },
      { id: '13', name: 'Маргарита', size: 'M', sizeName: 'Средняя', diameter: '32 см', price: 499, quantity: 2 },
      { id: '14', name: 'Гавайская', size: 'S', sizeName: 'Маленькая', diameter: '25 см', price: 349, quantity: 2 },
      { id: '15', name: 'Карбонара', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 649, quantity: 1 }
    ],
    total: 4040,
    deliveryAddress: 'ул. Чехова, д. 3, подъезд 1, этаж 2',
    paymentMethod: 'cash',
    deliveryMethod: 'delivery',
    comment: 'Сдача с 5000 рублей'
  },
  {
    customer: { name: 'Наталья Соколова', phone: '+7 (999) 666-77-88' },
    items: [
      { id: '16', name: 'Вегетарианская', size: 'M', sizeName: 'Средняя', diameter: '32 см', price: 549, quantity: 2 },
      { id: '17', name: 'Мексиканская', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 699, quantity: 1 }
    ],
    total: 1797,
    deliveryAddress: 'ул. Фрунзе, д. 20, офис 105',
    paymentMethod: 'card',
    deliveryMethod: 'delivery',
    comment: 'Звонить за 10 минут до прибытия'
  },
  {
    customer: { name: 'Михаил Новиков', phone: '+7 (999) 777-88-99' },
    items: [
      { id: '18', name: 'Мясная', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 799, quantity: 1 },
      { id: '19', name: 'Сырная', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 699, quantity: 1 },
      { id: '20', name: 'Острая', size: 'M', sizeName: 'Средняя', diameter: '32 см', price: 599, quantity: 2 },
      { id: '21', name: 'Грибная', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 649, quantity: 1 }
    ],
    total: 3345,
    deliveryAddress: 'ул. Достоевского, д. 8, подъезд 2, этаж 4',
    paymentMethod: 'card',
    deliveryMethod: 'delivery',
    comment: 'Курьеру: вход через калитку справа'
  },
  {
    customer: { name: 'Анна Лебедева', phone: '+7 (999) 888-99-00' },
    items: [
      { id: '22', name: 'Четыре сыра', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 729, quantity: 2 },
      { id: '23', name: 'Дьябло', size: 'M', sizeName: 'Средняя', diameter: '32 см', price: 629, quantity: 1 },
      { id: '24', name: 'Пепперони', size: 'S', sizeName: 'Маленькая', diameter: '25 см', price: 399, quantity: 3 }
    ],
    total: 3285,
    deliveryAddress: 'ул. Толстого, д. 12, кв. 18',
    paymentMethod: 'cash',
    deliveryMethod: 'delivery',
    comment: 'Дверь открыта, заходите сами'
  },
  {
    customer: { name: 'Сергей Орлов', phone: '+7 (999) 999-00-11' },
    items: [
      { id: '25', name: 'Маргарита', size: 'XL', sizeName: 'Огромная', diameter: '45 см', price: 899, quantity: 1 },
      { id: '26', name: 'Гавайская', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 699, quantity: 2 },
      { id: '27', name: 'Карбонара', size: 'M', sizeName: 'Средняя', diameter: '32 см', price: 549, quantity: 1 },
      { id: '28', name: 'Вегетарианская', size: 'S', sizeName: 'Маленькая', diameter: '25 см', price: 399, quantity: 1 },
      { id: '29', name: 'Мексиканская', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 699, quantity: 1 }
    ],
    total: 3844,
    deliveryAddress: 'ул. Тургенева, д. 5, подъезд 4, этаж 6',
    paymentMethod: 'card',
    deliveryMethod: 'delivery',
    comment: 'Подъезд закрыт, код 1234#'
  },
  {
    customer: { name: 'Татьяна Белова', phone: '+7 (999) 000-11-22' },
    items: [
      { id: '30', name: 'Мясная', size: 'M', sizeName: 'Средняя', diameter: '32 см', price: 599, quantity: 2 },
      { id: '31', name: 'Сырная', size: 'S', sizeName: 'Маленькая', diameter: '25 см', price: 399, quantity: 1 },
      { id: '32', name: 'Острая', size: 'L', sizeName: 'Большая', diameter: '40 см', price: 699, quantity: 1 }
    ],
    total: 2296,
    deliveryAddress: 'ул. Гончарова, д. 18, кв. 77',
    paymentMethod: 'card',
    deliveryMethod: 'delivery',
    comment: 'Позвонить, когда будете у подъезда'
  }
];

// Функция задержки
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Создание заказа
async function createOrder(order, index) {
  try {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });

    const result = await response.json();

    if (response.ok) {
      console.log(`✅ Заказ #${index + 1}: ${order.customer.name} — ${order.total}₽ (${order.items.length} поз.)`);
      return { success: true, order: result.order };
    } else {
      console.log(`❌ Заказ #${index + 1}: Ошибка ${response.status} — ${result.error}`);
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.log(`💥 Заказ #${index + 1}: ${error.message}`);
    return { success: false, error: error.message };
  }
}

// Основная функция
async function main() {
  console.log('🍕 Запуск создания 10 заказов...\n');
  console.log('⏱️  Интервал: 30 секунд между заказами (2 в минуту для rate limiting)\n');
  console.log('═'.repeat(60));

  const results = {
    success: 0,
    failed: 0,
    orders: []
  };

  for (let i = 0; i < orders.length; i++) {
    console.log(`\n[${new Date().toLocaleTimeString()}] Отправка заказа ${i + 1}/${orders.length}...`);
    
    const result = await createOrder(orders[i], i);
    
    if (result.success) {
      results.success++;
      results.orders.push(result.order);
    } else {
      results.failed++;
    }

    // Задержка 30 секунд между заказами (2 в минуту)
    if (i < orders.length - 1) {
      console.log(`⏳ Ожидание 30 секунд... (rate limiting: макс 2 заказа в минуту)`);
      await delay(30000);
    }
  }

  console.log('\n' + '═'.repeat(60));
  console.log('📊 Результаты:');
  console.log(`  ✅ Успешно: ${results.success}`);
  console.log(`  ❌ Ошибки: ${results.failed}`);
  console.log(`  💰 Общая сумма: ${results.orders.reduce((sum, o) => sum + o.total, 0)}₽`);
  console.log(`  📦 Всего позиций: ${results.orders.reduce((sum, o) => sum + o.items.length, 0)}`);
  console.log('\n✨ Готово!');
}

// Запуск
main().catch(console.error);
