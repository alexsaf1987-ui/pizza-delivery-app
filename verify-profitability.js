const INGREDIENT_PRICES = {
  'тесто': 80, 'томатный соус': 120, 'моцарелла': 450, 'пепперони': 380,
  'ветчина': 320, 'бекон': 350, 'куриное филе': 220, 'шампиньоны': 120,
  'пармезан': 850, 'горгонзола': 720, 'чеддер': 520, 'ананас': 140,
  'оливковое масло': 450, 'базилик': 400, 'томаты сан-марцано': 250,
  'сливочный соус': 180, 'вешенки': 100, 'чоризо': 420, 'халапеньо': 320,
  'острый соус': 160, 'креветки': 650, 'мидии': 480, 'кальмары': 520,
  'чесночный соус': 170, 'болгарский перец': 150, 'помидоры': 180,
  'оливки': 280, 'лук': 60, 'красный лук': 80, 'соус барбекю': 150,
  'курица гриль': 250, 'трюфельное масло': 2500, 'руккола': 350,
  'яичный желток': 200, 'травы': 500
};

import fs from 'fs';

// Пепперони M из заказа 3cb7335c
const pepperoniM = {
  'пепперони': 90, 'моцарелла': 150, 'томатный соус': 70, 'тесто': 280
};

let cost = 0;
for (const [ing, weight] of Object.entries(pepperoniM)) {
  const itemCost = (weight / 1000) * INGREDIENT_PRICES[ing];
  console.log(ing.padEnd(20), weight + 'г', '=', itemCost.toFixed(2) + '₽');
  cost += itemCost;
}
console.log('\nСебестоимость Пепперони M:', cost.toFixed(2) + '₽');
console.log('Цена продажи:', '599₽');
console.log('Прибыль:', (599 - cost).toFixed(2) + '₽');
console.log('Маржа:', ((599 - cost) / 599 * 100).toFixed(1) + '%');

// Проверка по всем заказам
const db = JSON.parse(fs.readFileSync('server/db.json', 'utf8'));

console.log('\n' + '='.repeat(60));
console.log('ПРОВЕРКА ВСЕХ ЗАКАЗОВ');
console.log('='.repeat(60));

function getItemPrice(item) {
  if (item.price) return item.price;
  if (item.size && item.sizes) {
    const sizeObj = item.sizes.find(s => s.size === item.size);
    if (sizeObj && sizeObj.price) return sizeObj.price;
  }
  return 0;
}

function calculateOrderCost(order) {
  let totalCost = 0;
  order.items?.forEach(item => {
    const qty = item.quantity || 1;
    if (item.sizes && item.size) {
      const sizeObj = item.sizes.find(s => s.size === item.size);
      if (sizeObj?.ingredients) {
        sizeObj.ingredients.forEach(ing => {
          const pricePerKg = INGREDIENT_PRICES[ing.name] || 0;
          totalCost += (ing.weight / 1000) * pricePerKg * qty;
        });
      }
    } else {
      // Если нет деталей, используем среднюю себестоимость (26% от цены = маржа ~74%)
      const price = getItemPrice(item);
      totalCost += price * 0.26 * qty;
    }
  });
  return totalCost;
}

function getOrderTotal(order) {
  if (order.total && order.total > 0) return order.total;
  return order.items?.reduce((sum, item) => {
    return sum + getItemPrice(item) * (item.quantity || 1);
  }, 0) || 0;
}

let totalRevenue = 0;
let totalCost = 0;

db.orders.forEach((order, i) => {
  const revenue = getOrderTotal(order);
  const cost = calculateOrderCost(order);
  const profit = revenue - cost;
  const margin = revenue > 0 ? (profit / revenue * 100) : 0;
  
  totalRevenue += revenue;
  totalCost += cost;
  
  if (i < 5) {
    console.log(`\nЗаказ #${order.id.slice(0,8)}:`);
    console.log(`  Выручка: ${revenue}₽`);
    console.log(`  Себестоимость: ${cost.toFixed(2)}₽`);
    console.log(`  Прибыль: ${profit.toFixed(2)}₽`);
    console.log(`  Маржа: ${margin.toFixed(1)}%`);
  }
});

console.log('\n' + '='.repeat(60));
console.log('ИТОГО:');
console.log(`  Выручка: ${totalRevenue}₽`);
console.log(`  Себестоимость: ${totalCost.toFixed(2)}₽`);
console.log(`  Прибыль: ${(totalRevenue - totalCost).toFixed(2)}₽`);
console.log(`  Маржа: ${((totalRevenue - totalCost) / totalRevenue * 100).toFixed(1)}%`);
console.log('='.repeat(60));
