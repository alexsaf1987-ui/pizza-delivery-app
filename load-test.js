/**
 * Скрипт нагрузочного тестирования API
 * Создаёт тестовые заказы и замеряет производительность
 */

const API_URL = 'http://localhost:3001/api';

// Конфигурация теста
const CONFIG = {
  totalOrders: 100,      // Количество заказов для теста
  concurrent: 5,         // Параллельных запросов
  delayMs: 100,          // Задержка между запросами (мс)
};

// Генерация случайных данных
const names = ['Алексей', 'Дмитрий', 'Иван', 'Сергей', 'Анна', 'Ольга', 'Мария', 'Елена'];
const surnames = ['Петров', 'Сидоров', 'Иванов', 'Козлов', 'Попов', 'Лебедев'];
const streets = ['Ленина', 'Мира', 'Гагарина', 'Пушкина', 'Чехова', 'Кирова'];

function randomPhone() {
  return `+79${Math.random().toString().slice(2, 11)}`;
}

function randomName() {
  const name = names[Math.floor(Math.random() * names.length)];
  const surname = surnames[Math.floor(Math.random() * surnames.length)];
  return `${surname} ${name}`;
}

function randomAddress() {
  const street = streets[Math.floor(Math.random() * streets.length)];
  const house = Math.floor(Math.random() * 100) + 1;
  const apt = Math.floor(Math.random() * 200) + 1;
  return `ул. ${street}, д. ${house}, кв. ${apt}`;
}

function randomOrder() {
  const pizzaIds = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const sizes = ['S', 'M', 'L'];
  const sizePrices = {
    'S': { '1': 399, '2': 349, '3': 429, '4': 369, '5': 479, '6': 359, '7': 419, '8': 549, '9': 329, '10': 429, '11': 419, '12': 519 },
    'M': { '1': 599, '2': 499, '3': 649, '4': 549, '5': 699, '6': 529, '7': 629, '8': 799, '9': 479, '10': 649, '11': 599, '12': 749 },
    'L': { '1': 779, '2': 649, '3': 849, '4': 719, '5': 909, '6': 689, '7': 819, '8': 1049, '9': 629, '10': 849, '11': 779, '12': 979 }
  };
  
  const itemsCount = Math.floor(Math.random() * 4) + 1; // 1-4 пиццы
  const items = [];
  let total = 0;
  
  for (let i = 0; i < itemsCount; i++) {
    const pizzaId = pizzaIds[Math.floor(Math.random() * pizzaIds.length)];
    const size = sizes[Math.floor(Math.random() * sizes.length)];
    const quantity = Math.floor(Math.random() * 3) + 1;
    const price = sizePrices[size][pizzaId];
    
    items.push({
      id: pizzaId,
      name: `Пицца #${pizzaId}`,
      size,
      quantity,
      price
    });
    
    total += price * quantity;
  }
  
  return {
    customer: {
      name: randomName(),
      phone: randomPhone(),
      address: randomAddress(),
      entrance: (Math.floor(Math.random() * 5) + 1).toString(),
      floor: (Math.floor(Math.random() * 25) + 1).toString()
    },
    items,
    total,
    paymentMethod: Math.random() > 0.5 ? 'card' : 'cash',
    comment: Math.random() > 0.7 ? 'Тестовый заказ' : ''
  };
}

// Замер времени
function now() {
  return new Date().getTime();
}

// Тестовый прогон
async function runTest() {
  console.log('='.repeat(60));
  console.log('🚀 НАГРУЗОЧНОЕ ТЕСТИРОВАНИЕ API');
  console.log('='.repeat(60));
  console.log(`Параметры: ${CONFIG.totalOrders} заказов, ${CONFIG.concurrent} параллельно`);
  console.log('');
  
  const startTime = now();
  const results = [];
  let completed = 0;
  let failed = 0;
  
  // Проверка доступности API
  try {
    await fetch(`${API_URL}/orders`);
    console.log('✅ API доступен');
  } catch (e) {
    console.error('❌ API недоступен! Запустите сервер: cd server && npm start');
    return;
  }
  
  // Получение текущего количества заказов
  const ordersBefore = await fetch(`${API_URL}/orders`).then(r => r.json());
  console.log(`Заказов до теста: ${ordersBefore.length}`);
  console.log('');
  
  // Создание заказов
  console.log('Создание заказов...');
  
  for (let i = 0; i < CONFIG.totalOrders; i += CONFIG.concurrent) {
    const batch = [];
    const batchStart = now();
    
    for (let j = 0; j < CONFIG.concurrent && i + j < CONFIG.totalOrders; j++) {
      batch.push(
        fetch(`${API_URL}/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(randomOrder())
        }).then(async r => {
          const duration = now() - batchStart;
          if (r.ok) {
            completed++;
            results.push({ success: true, duration });
            return { success: true, duration };
          } else {
            failed++;
            results.push({ success: false, duration, error: await r.text() });
            return { success: false, duration };
          }
        }).catch(e => {
          failed++;
          results.push({ success: false, duration: now() - batchStart, error: e.message });
        })
      );
    }
    
    await Promise.all(batch);
    
    // Прогресс
    const progress = Math.min(i + CONFIG.concurrent, CONFIG.totalOrders);
    const percent = ((progress / CONFIG.totalOrders) * 100).toFixed(0);
    process.stdout.write(`\r  Прогресс: ${progress}/${CONFIG.totalOrders} (${percent}%)`);
    
    // Задержка между батчами
    if (i + CONFIG.concurrent < CONFIG.totalOrders) {
      await new Promise(r => setTimeout(r, CONFIG.delayMs));
    }
  }
  
  const totalTime = now() - startTime;
  
  // Статистика
  console.log('\n');
  console.log('='.repeat(60));
  console.log('📊 РЕЗУЛЬТАТЫ ТЕСТА');
  console.log('='.repeat(60));
  
  const successful = results.filter(r => r.success);
  const failedResults = results.filter(r => !r.success);
  
  console.log(`\n✅ Успешно: ${successful.length}`);
  console.log(`❌ Ошибок: ${failedResults.length}`);
  console.log(`⏱️  Общее время: ${(totalTime / 1000).toFixed(2)} сек`);
  console.log(`📈 Запросов/сек: ${(successful.length / (totalTime / 1000)).toFixed(2)}`);
  
  // Распределение времени ответа
  const durations = successful.map(r => r.duration).sort((a, b) => a - b);
  const min = Math.min(...durations);
  const max = Math.max(...durations);
  const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
  const p50 = durations[Math.floor(durations.length * 0.5)];
  const p95 = durations[Math.floor(durations.length * 0.95)];
  const p99 = durations[Math.floor(durations.length * 0.99)];
  
  console.log('\n⏱️  Время ответа (мс):');
  console.log(`   Min:    ${min} ms`);
  console.log(`   Avg:    ${avg.toFixed(0)} ms`);
  console.log(`   50%:    ${p50} ms`);
  console.log(`   95%:    ${p95} ms`);
  console.log(`   99%:    ${p99} ms`);
  console.log(`   Max:    ${max} ms`);
  
  // Проверка созданных заказов
  const ordersAfter = await fetch(`${API_URL}/orders`).then(r => r.json());
  console.log(`\n📦 Заказов после теста: ${ordersAfter.length}`);
  console.log(`   Добавлено: ${ordersAfter.length - ordersBefore.length}`);
  
  // Рекомендации
  console.log('\n' + '='.repeat(60));
  console.log('💡 РЕКОМЕНДАЦИИ');
  console.log('='.repeat(60));
  
  const rps = successful.length / (totalTime / 1000);
  
  if (rps < 10) {
    console.log('⚠️  Низкая производительность (< 10 req/s)');
    console.log('   • Проверьте CPU/RAM сервера');
    console.log('   • Рассмотрите кэширование');
    console.log('   • LowDB может быть узким местом');
  } else if (rps < 50) {
    console.log('✓ Нормальная производительность (10-50 req/s)');
    console.log('   • Подходит для малого бизнеса');
    console.log('   • Рекомендуется 2 CPU / 2 GB RAM');
  } else {
    console.log('🚀 Отличная производительность (> 50 req/s)');
    console.log('   • Подходит для средних нагрузок');
    console.log('   • Рекомендуется 2-4 CPU / 2-4 GB RAM');
  }
  
  if (avg > 500) {
    console.log('\n⚠️  Высокое среднее время ответа (> 500ms)');
    console.log('   • Проверьте диск (SSD vs HDD)');
    console.log('   • LowDB записывает в файл синхронно');
  } else if (avg > 200) {
    console.log('\n✓ Нормальное время ответа (200-500ms)');
  } else {
    console.log('\n🚀 Отличное время ответа (< 200ms)');
  }
  
  console.log('\n' + '='.repeat(60));
}

runTest().catch(console.error);
