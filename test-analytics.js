/**
 * Тест для проверки корректности аналитики
 * Сравнивает данные из db.json с тем, что должна показывать аналитика
 */

import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'server', 'db.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));

const orders = db.orders || [];

// Фильтр по датам (последние 30 дней)
const today = new Date();
const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

const filteredOrders = orders.filter(order => {
  const orderDate = new Date(order.createdAt);
  return orderDate >= monthAgo && orderDate <= today;
});

console.log('='.repeat(60));
console.log('🧪 ПРОВЕРКА АНАЛИТИКИ ЗАКАЗОВ');
console.log('='.repeat(60));

// 1. Проверка общего количества заказов
console.log('\n📊 1. КОЛИЧЕСТВО ЗАКАЗОВ');
console.log(`   Всего в базе: ${orders.length}`);
console.log(`   За последние 30 дней: ${filteredOrders.length}`);

// Получить цену товара (с обработкой разных форматов данных)
function getItemPrice(item) {
  if (item.price) return item.price;
  if (item.size && item.sizes) {
    const sizeObj = item.sizes.find(s => s.size === item.size);
    if (sizeObj && sizeObj.price) return sizeObj.price;
  }
  return 0;
}

// 2. Проверка выручки - считаем по items если total=0
const totalRevenue = filteredOrders.reduce((sum, o) => {
  if (o.total && o.total > 0) return sum + o.total;
  // Если total=0 или null, считаем по items
  return sum + (o.items?.reduce((s, item) => s + getItemPrice(item) * (item.quantity || 1), 0) || 0);
}, 0);

console.log('\n💰 2. ВЫРУЧКА');
console.log(`   Сумма: ${totalRevenue} ₽`);
console.log(`   Средний чек: ${filteredOrders.length > 0 ? Math.round(totalRevenue / filteredOrders.length) : 0} ₽`);

// 3. Проверка по статусам
const statusCount = {};
filteredOrders.forEach(order => {
  statusCount[order.status] = (statusCount[order.status] || 0) + 1;
});
console.log('\n📋 3. СТАТУСЫ ЗАКАЗОВ');
Object.entries(statusCount).forEach(([status, count]) => {
  console.log(`   ${status}: ${count} шт.`);
});

// 4. Проверка популярных пицц
const pizzaCount = {};
const pizzaRevenue = {};
filteredOrders.forEach(order => {
  order.items?.forEach(item => {
    const name = item.name;
    const qty = item.quantity || 1;
    const price = getItemPrice(item);
    
    pizzaCount[name] = (pizzaCount[name] || 0) + qty;
    pizzaRevenue[name] = (pizzaRevenue[name] || 0) + (price * qty);
  });
});

const sortedPizzas = Object.entries(pizzaCount)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5);

console.log('\n🍕 4. ТОП-5 ПИЦЦ (по количеству)');
sortedPizzas.forEach(([name, count], i) => {
  const revenue = pizzaRevenue[name];
  console.log(`   ${i + 1}. ${name}: ${count} шт. (${revenue} ₽)`);
});

// 5. Проверка по дням
const ordersByDay = {};
const revenueByDay = {};
filteredOrders.forEach(order => {
  const day = new Date(order.createdAt).toLocaleDateString('ru-RU', { 
    day: 'numeric', 
    month: 'short' 
  });
  ordersByDay[day] = (ordersByDay[day] || 0) + 1;
  revenueByDay[day] = (revenueByDay[day] || 0) + (order.total || 0);
});

console.log('\n📅 5. ЗАКАЗЫ ПО ДНЯМ');
Object.entries(ordersByDay).forEach(([day, count]) => {
  console.log(`   ${day}: ${count} заказов (${revenueByDay[day]} ₽)`);
});

// 6. Проверка расчёта прибыли (маржа ~42%)
const estimatedProfit = totalRevenue * 0.42;
console.log('\n💵 6. ПРИБЫЛЬ (оценка)');
console.log(`   Выручка: ${totalRevenue} ₽`);
console.log(`   Прибыль (42%): ${Math.round(estimatedProfit)} ₽`);

// 7. Валидация данных для графиков
console.log('\n✅ 7. ВАЛИДАЦИЯ ДАННЫХ');

// Проверка что у всех заказов есть обязательные поля
const invalidOrders = filteredOrders.filter(o => !o.total || !o.createdAt);
if (invalidOrders.length > 0) {
  console.log(`   ⚠️  Найдено заказов без обязательных полей: ${invalidOrders.length}`);
} else {
  console.log(`   ✓ Все заказы имеют корректные данные`);
}

// Проверка что items существуют
const ordersWithoutItems = filteredOrders.filter(o => !o.items || o.items.length === 0);
if (ordersWithoutItems.length > 0) {
  console.log(`   ⚠️  Заказов без товаров: ${ordersWithoutItems.length}`);
} else {
  console.log(`   ✓ Все заказы содержат товары`);
}

// Проверка цен на пиццы
const zeroPriceItems = [];
filteredOrders.forEach(order => {
  order.items?.forEach(item => {
    const price = getItemPrice(item);
    if (!price || price === 0) {
      zeroPriceItems.push(`${item.name} (заказ ${order.id.slice(0, 8)})`);
    }
  });
});
if (zeroPriceItems.length > 0) {
  console.log(`   ⚠️  Товары с нулевой ценой: ${zeroPriceItems.slice(0, 5).join(', ')}`);
} else {
  console.log(`   ✓ Все товары имеют цену`);
}

console.log('\n' + '='.repeat(60));
console.log('📋 ИТОГОВЫЕ ДАННЫЕ ДЛЯ ПРОВЕРКИ АНАЛИТИКИ:');
console.log('='.repeat(60));
console.log(`
Ожидаемые значения на странице аналитики (за 30 дней):
┌─────────────────────────────────────────────────────┐
│  📦 Всего заказов:     ${String(filteredOrders.length).padEnd(34)}│
│  💰 Выручка:           ${String(totalRevenue + ' ₽').padEnd(34)}│
│  📈 Средний чек:       ${String(Math.round(totalRevenue / filteredOrders.length || 0) + ' ₽').padEnd(34)}│
│  💵 Прибыль (оценка):  ${String(Math.round(estimatedProfit) + ' ₽').padEnd(34)}│
└─────────────────────────────────────────────────────┘
`);

// Топ пицц для проверки графика
console.log('Топ-5 пицц для проверки кругового графика:');
sortedPizzas.forEach(([name, count]) => {
  const total = Object.values(pizzaCount).reduce((a, b) => a + b, 0);
  const percent = ((count / total) * 100).toFixed(1);
  console.log(`  • ${name}: ${count} шт. (${percent}%)`);
});

console.log('\n' + '='.repeat(60));
console.log('Откройте http://localhost:3001/admin/analytics.html');
console.log('и сверьте значения с приведёнными выше.');
console.log('='.repeat(60));
