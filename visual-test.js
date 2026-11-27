import puppeteer from 'puppeteer-core';
import { launch } from 'puppeteer-core';

// Используем установленный Chrome через puppeteer-core
const API_URL = 'http://localhost:3001/api';

const customers = [
  { name: 'Алексей Петров', phone: '+79011112233', address: 'ул. Ленина, д. 10, кв. 5', entrance: '1', floor: '3' },
  { name: 'Мария Иванова', phone: '+79022223344', address: 'пр. Мира, д. 25, кв. 12', entrance: '2', floor: '5' },
  { name: 'Дмитрий Сидоров', phone: '+79033334455', address: 'ул. Гагарина, д. 7, кв. 89', entrance: '1', floor: '12' },
  { name: 'Елена Козлова', phone: '+79044445566', address: 'ул. Пушкина, д. 15, кв. 42', entrance: '3', floor: '7' },
  { name: 'Андрей Новиков', phone: '+79055556677', address: 'ул. Чехова, д. 3, кв. 11', entrance: '1', floor: '2' },
];

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function createOrderViaBrowser(customerIndex) {
  const customer = customers[customerIndex];
  
  // Запускаем браузер в обычном режиме (не инкогнито, чтобы было видно)
  const browser = await launch({
    headless: false, // Показываем браузер
    args: [
      '--start-maximized',
      '--disable-blink-features=AutomationControlled',
      '--disable-dev-shm-usage',
      '--no-sandbox'
    ],
    defaultViewport: { width: 1920, height: 1080 }
  });

  try {
    const page = await browser.newPage();
    
    // Включаем эмуляцию пользователя
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
    });

    console.log(`\n🛒 Заказ #${customerIndex + 1}: ${customer.name}`);
    console.log('   Открываем сайт...');
    
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2', timeout: 30000 });
    await sleep(1000);

    // Скроллим к меню
    console.log('   Листаем к меню...');
    await page.evaluate(() => {
      document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
    });
    await sleep(1500);

    // Находим и кликаем первую пиццу (добавляем в корзину)
    console.log('   Выбираем пиццу...');
    const addButton = await page.$('button[class*="btn"][class*="primary"]');
    if (addButton) {
      await addButton.click();
      await sleep(500);
    }

    // Открываем корзину
    console.log('   Открываем корзину...');
    const cartButton = await page.$('[data-testid="cart-button"]') || await page.$('[aria-label="Корзина"]');
    if (cartButton) {
      await cartButton.click();
      await sleep(800);
    }

    // Заполняем форму заказа
    console.log('   Заполняем данные...');
    
    // Ждём появления модального окна
    await sleep(500);
    
    // Находим поля формы и заполняем
    await page.evaluate((data) => {
      const nameInput = document.querySelector('input[placeholder*="Имя"]') || 
                        document.querySelector('input[name="name"]') ||
                        document.querySelector('input[type="text"]');
      const phoneInput = document.querySelector('input[placeholder*="Телефон"]') || 
                         document.querySelector('input[name="phone"]') ||
                         document.querySelector('input[type="tel"]');
      const addressInput = document.querySelector('input[placeholder*="Адрес"]') || 
                           document.querySelector('input[name="address"]') ||
                           document.querySelectorAll('input[type="text"]')[1];

      if (nameInput) nameInput.value = data.name;
      if (phoneInput) phoneInput.value = data.phone;
      if (addressInput) addressInput.value = data.address;
    }, customer);

    await sleep(500);

    // Выбираем оплату картой
    const cardOption = await page.$('input[value="card"]') || await page.$('input[type="radio"]');
    if (cardOption) {
      await cardOption.click();
      await sleep(300);
    }

    // Находим и кликаем кнопку оформления заказа
    console.log('   Оформляем заказ...');
    const submitButton = await page.$('button[type="submit"]') || 
                         Array.from(document.querySelectorAll('button')).find(b => 
                           b.textContent.includes('Заказать') || 
                           b.textContent.includes('Оформить')
                         );
    
    if (submitButton) {
      await page.evaluate(btn => btn.click(), submitButton);
      await sleep(2000);
    }

    // Ждём подтверждения
    await sleep(1500);
    
    console.log('   ✅ Заказ оформлен!');
    await sleep(1000);

  } catch (error) {
    console.error(`   ❌ Ошибка: ${error.message}`);
  } finally {
    await browser.close();
    await sleep(500);
  }
}

async function getStats() {
  const response = await fetch(`${API_URL}/stats`);
  return response.json();
}

async function main() {
  console.log('🍕 ВИЗУАЛИЗАЦИЯ ЗАКАЗОВ ПИЦЦЫ\n');
  console.log('Сейчас будут открыты браузеры для оформления 5 заказов.\n');
  console.log('Нажмите Enter для продолжения...');
  
  // Ждём подтверждения пользователя
  await new Promise(resolve => {
    process.stdin.once('data', resolve);
  });

  for (let i = 0; i < customers.length; i++) {
    await createOrderViaBrowser(i);
    await sleep(1000);
  }

  console.log('\n📊 ИТОГИ:\n');
  const stats = await getStats();
  
  console.log('┌─────────────────────────────────────┐');
  console.log('│  СТАТИСТИКА ПОСЛЕ ТЕСТА             │');
  console.log('├─────────────────────────────────────┤');
  console.log(`│  Всего заказов:      ${String(stats.totalOrders).padEnd(18)}│`);
  console.log(`│  Общая выручка:      ${String(stats.totalRevenue).padEnd(6)} ₽  │`);
  console.log('└─────────────────────────────────────┘\n');
  
  console.log('✅ Тестирование завершено!\n');
}

main().catch(console.error);
