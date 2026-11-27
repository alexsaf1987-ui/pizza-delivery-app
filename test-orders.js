const API_URL = 'http://localhost:3001/api';

const customers = [
  { name: 'Алексей Петров', phone: '+7 (901) 111-22-33', address: 'ул. Ленина, д. 10, кв. 5', entrance: '1', floor: '3' },
  { name: 'Мария Иванова', phone: '+7 (902) 222-33-44', address: 'пр. Мира, д. 25, кв. 12', entrance: '2', floor: '5' },
  { name: 'Дмитрий Сидоров', phone: '+7 (903) 333-44-55', address: 'ул. Гагарина, д. 7, кв. 89', entrance: '1', floor: '12' },
  { name: 'Елена Козлова', phone: '+7 (904) 444-55-66', address: 'ул. Пушкина, д. 15, кв. 42', entrance: '3', floor: '7' },
  { name: 'Андрей Новиков', phone: '+7 (905) 555-66-77', address: 'ул. Чехова, д. 3, кв. 11', entrance: '1', floor: '2' },
  { name: 'Ольга Морозова', phone: '+7 (906) 666-77-88', address: 'ул. Гоголя, д. 20, кв. 67', entrance: '2', floor: '9' },
  { name: 'Игорь Волков', phone: '+7 (907) 777-88-99', address: 'ул. Лермонтова, д. 8, кв. 23', entrance: '1', floor: '4' },
  { name: 'Наталья Соколова', phone: '+7 (908) 888-99-00', address: 'ул. Толстого, д. 12, кв. 56', entrance: '2', floor: '6' },
  { name: 'Сергей Лебедев', phone: '+7 (909) 999-00-11', address: 'ул. Достоевского, д. 5, кв. 78', entrance: '1', floor: '8' },
  { name: 'Татьяна Егорова', phone: '+7 (910) 000-11-22', address: 'ул. Тургенева, д. 18, кв. 34', entrance: '3', floor: '10' },
  { name: 'Павел Козлов', phone: '+7 (911) 111-22-33', address: 'ул. Островского, д. 22, кв. 91', entrance: '1', floor: '11' },
  { name: 'Юлия Попова', phone: '+7 (912) 222-33-44', address: 'ул. Грибоедова, д. 9, кв. 15', entrance: '2', floor: '3' },
  { name: 'Максим Васильев', phone: '+7 (913) 333-44-55', address: 'ул. Маяковского, д. 14, кв. 48', entrance: '1', floor: '5' },
  { name: 'Анна Зайцева', phone: '+7 (914) 444-55-66', address: 'ул. Некрасова, д. 6, кв. 27', entrance: '2', floor: '7' },
  { name: 'Николай Павлов', phone: '+7 (915) 555-66-77', address: 'ул. Блока, д. 11, кв. 63', entrance: '1', floor: '9' }
];

const pizzas = [
  { id: '1', name: 'Пепперони', price: 599, size: 'M', sizeName: 'Средняя', diameter: '32 см' },
  { id: '1', name: 'Пепперони', price: 779, size: 'L', sizeName: 'Большая', diameter: '40 см' },
  { id: '2', name: 'Маргарита', price: 499, size: 'M', sizeName: 'Средняя', diameter: '32 см' },
  { id: '2', name: 'Маргарита', price: 649, size: 'L', sizeName: 'Большая', diameter: '40 см' },
  { id: '3', name: 'Четыре сыра', price: 649, size: 'M', sizeName: 'Средняя', diameter: '32 см' },
  { id: '3', name: 'Четыре сыра', price: 844, size: 'L', sizeName: 'Большая', diameter: '40 см' },
  { id: '4', name: 'Гавайская', price: 549, size: 'M', sizeName: 'Средняя', diameter: '32 см' },
  { id: '4', name: 'Гавайская', price: 699, size: 'L', sizeName: 'Большая', diameter: '40 см' },
  { id: '5', name: 'Мясная', price: 699, size: 'M', sizeName: 'Средняя', diameter: '32 см' },
  { id: '5', name: 'Мясная', price: 909, size: 'L', sizeName: 'Большая', diameter: '40 см' },
  { id: '6', name: 'Грибная', price: 529, size: 'M', sizeName: 'Средняя', diameter: '32 см' },
  { id: '7', name: 'Диабло', price: 629, size: 'M', sizeName: 'Средняя', diameter: '32 см' },
  { id: '8', name: 'Морская', price: 799, size: 'M', sizeName: 'Средняя', diameter: '32 см' },
  { id: '9', name: 'Овощная', price: 479, size: 'M', sizeName: 'Средняя', diameter: '32 см' },
  { id: '10', name: 'BBQ', price: 649, size: 'M', sizeName: 'Средняя', diameter: '32 см' },
  { id: '11', name: 'Карбонара', price: 599, size: 'M', sizeName: 'Средняя', diameter: '32 см' },
  { id: '12', name: 'Трюфельная', price: 749, size: 'M', sizeName: 'Средняя', diameter: '32 см' }
];

const paymentMethods = ['card', 'cash'];
const comments = [
  '',
  'Позвоните за 10 минут до прибытия',
  'Оставьте у двери',
  'Нужны салфетки и приборы',
  'Аллергия на орехи',
  'Быстрее пожалуйста, голодный!'
];

function getRandomItems(arr, min, max) {
  const count = Math.floor(Math.random() * (max - min + 1)) + min;
  const items = [];
  for (let i = 0; i < count; i++) {
    const pizza = pizzas[Math.floor(Math.random() * pizzas.length)];
    const existing = items.find(item => item.id === pizza.id && item.size === pizza.size);
    if (existing) {
      existing.quantity += Math.floor(Math.random() * 2) + 1;
    } else {
      items.push({ ...pizza, quantity: Math.floor(Math.random() * 2) + 1 });
    }
  }
  return items;
}

function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

async function createOrder(customerIndex) {
  const customer = customers[customerIndex];
  const items = getRandomItems(pizzas, 1, 4);
  const total = calculateTotal(items);
  const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
  const comment = comments[Math.floor(Math.random() * comments.length)];

  const orderData = {
    customer: {
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      entrance: customer.entrance,
      floor: customer.floor
    },
    items: items.map(({ id, name, price, size, sizeName, diameter, quantity }) => ({
      id, name, price, size, sizeName, diameter, quantity
    })),
    total,
    paymentMethod,
    comment
  };

  const response = await fetch(`${API_URL}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData)
  });

  return response.ok;
}

async function updateOrderStatus(orderId, status) {
  const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  return response.ok;
}

async function getStats() {
  const response = await fetch(`${API_URL}/stats`);
  return response.json();
}

async function getOrders() {
  const response = await fetch(`${API_URL}/orders`);
  return response.json();
}

async function main() {
  console.log('🍕 Генерация 15 тестовых заказов...\n');

  // Создаём 15 заказов
  for (let i = 0; i < 15; i++) {
    const success = await createOrder(i);
    console.log(`${success ? '✅' : '❌'} Заказ #${i + 1}: ${customers[i].name}`);
    await new Promise(r => setTimeout(r, 100));
  }

  console.log('\n📊 Обновление статусов заказов...\n');

  // Получаем все заказы и обновляем статусы
  const orders = await getOrders();
  
  const statuses = ['completed', 'completed', 'completed', 'completed', 'completed', 
                    'delivering', 'delivering', 'delivering',
                    'cooking', 'cooking', 'cooking',
                    'new', 'new', 'new', 'new'];

  for (let i = 0; i < orders.length && i < statuses.length; i++) {
    await updateOrderStatus(orders[i].id, statuses[i]);
    console.log(`📝 Заказ ${orders[i].customer.name}: ${statuses[i]}`);
  }

  // Получаем статистику
  console.log('\n📈 СТАТИСТИКА:\n');
  const stats = await getStats();
  
  console.log('┌─────────────────────────────────────┐');
  console.log('│  ОБЩАЯ СТАТИСТИКА                   │');
  console.log('├─────────────────────────────────────┤');
  console.log(`│  Всего заказов:      ${String(stats.totalOrders).padEnd(18)}│`);
  console.log(`│  Новых заказов:      ${String(stats.newOrders).padEnd(18)}│`);
  console.log(`│  В приготовлении:    ${String(stats.cookingOrders).padEnd(18)}│`);
  console.log(`│  Всего пицц в меню:  ${String(stats.totalPizzas).padEnd(18)}│`);
  console.log('├─────────────────────────────────────┤');
  console.log(`│  ВЫРУЧКА:                           │`);
  console.log(`│  Общая выручка:      ${String(stats.totalRevenue).padStart(6)} ₽  │`);
  console.log(`│  Выручка сегодня:    ${String(stats.todayRevenue).padStart(6)} ₽  │`);
  console.log('└─────────────────────────────────────┘');

  // Детализация по заказам
  console.log('\n📋 ДЕТАЛИЗАЦИЯ ЗАКАЗОВ:\n');
  
  const allOrders = await getOrders();
  let calculatedTotal = 0;
  
  console.log('┌─────┬──────────────────────┬────────────┬──────────┬─────────────┐');
  console.log('│ №   │ Клиент               │ Статус     │ Сумма    │ Оплата      │');
  console.log('├─────┼──────────────────────┼────────────┼──────────┼─────────────┤');
  
  allOrders.forEach((order, index) => {
    const statusNames = {
      'new': '🆕 Новый',
      'cooking': '🔥 Готовится',
      'delivering': '🚚 Доставка',
      'completed': '✅ Готов',
      'cancelled': '❌ Отменён'
    };
    const paymentNames = {
      'card': '💳 Карта',
      'cash': '💵 Наличные'
    };
    
    if (order.status === 'completed') {
      calculatedTotal += order.total;
    }
    
    const name = order.customer.name.substring(0, 20).padEnd(20);
    const status = statusNames[order.status].padEnd(10);
    const sum = String(order.total).padStart(8) + ' ₽';
    const payment = paymentNames[order.paymentMethod].padEnd(11);
    
    console.log(`│ ${String(index + 1).padEnd(3)}│ ${name} │ ${status} │ ${sum} │ ${payment}│`);
  });
  
  console.log('└─────┴──────────────────────┴────────────┴──────────┴─────────────┘');
  
  console.log(`\n💰 Проверка: сумма завершённых заказов = ${calculatedTotal} ₽`);
  console.log(`💰 Выручка в статистике = ${stats.totalRevenue} ₽`);
  console.log(`${calculatedTotal === stats.totalRevenue ? '✅' : '❌'} Суммы совпадают!\n`);
}

main().catch(console.error);
