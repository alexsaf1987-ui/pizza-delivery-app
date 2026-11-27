import { chromium } from 'playwright';

async function findEmails() {
  console.log('Запуск браузера...');
  
  const browser = await chromium.launch({ 
    headless: false,
    slowMo: 1000 
  });
  
  const context = await browser.newContext();
  const page = await context.newPage();
  
  console.log('Открытие страницы http://aeromarket.ru/business/services/ooo_rkt.html...');
  
  try {
    await page.goto('http://aeromarket.ru/business/services/ooo_rkt.html', {
      waitUntil: 'networkidle',
      timeout: 30000
    });
    
    console.log('Страница загружена. Поиск email адресов...');
    
    // Получаем весь текст со страницы
    const pageText = await page.evaluate(() => {
      return document.body.innerText;
    });
    
    // Регулярное выражение для поиска email
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const emails = pageText.match(emailRegex);
    
    // Также ищем в href атрибутах mailto:
    const mailtoLinks = await page.evaluate(() => {
      const links = document.querySelectorAll('a[href^="mailto:"]');
      return Array.from(links).map(a => a.href.replace('mailto:', ''));
    });
    
    // Объединяем результаты
    const allEmails = [...new Set([...(emails || []), ...mailtoLinks])];
    
    console.log('\n=== РЕЗУЛЬТАТЫ ===');
    if (allEmails.length > 0) {
      console.log(`Найдено email адресов: ${allEmails.length}`);
      allEmails.forEach((email, index) => {
        console.log(`${index + 1}. ${email}`);
      });
    } else {
      console.log('Email адреса не найдены');
    }
    
    // Делаем скриншот для наглядности
    await page.screenshot({ path: 'page-screenshot.png', fullPage: true });
    console.log('\nСкриншот сохранен: page-screenshot.png');
    
  } catch (error) {
    console.error('Ошибка:', error.message);
  } finally {
    await browser.close();
    console.log('\nБраузер закрыт.');
  }
}

findEmails();
