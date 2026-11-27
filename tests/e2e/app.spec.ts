/**
 * E2E тесты для клиентского приложения
 * Проверяет главную страницу, меню, корзину
 */

import { test, expect } from '@playwright/test';

test.describe('Клиентское приложение', () => {
  
  test.beforeEach(async ({ page }) => {
    // Переход на главную страницу
    await page.goto('http://localhost:3000');
  });

  test('Главная страница загружается', async ({ page }) => {
    // Проверка что страница загрузилась
    await expect(page).toHaveURL('http://localhost:3000/');
    
    // Проверка заголовка
    const title = await page.title();
    expect(title).toContain('PizzaDelivery');
  });

  test('Хедер отображается', async ({ page }) => {
    // Проверка хедера
    const header = page.locator('header, .header, nav, .navbar').first();
    await expect(header).toBeVisible();
  });

  test('Меню пицц отображается', async ({ page }) => {
    // Проверка что есть элементы меню - ищем карточки пицц или названия
    const menuItems = page.locator('h3, h4, h5, [class*="pizza-name"], [class*="card-title"]').first();
    await expect(menuItems).toBeVisible({ timeout: 10000 });
  });

  test('Корзина доступна', async ({ page }) => {
    // Проверка кнопки корзины
    const cartButton = page.locator('[class*="cart"], [class*="basket"]').first();
    await expect(cartButton).toBeVisible();
  });

  test('Нет ошибок в консоли', async ({ page }) => {
    // Сбор ошибок консоли
    const errors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    page.on('pageerror', error => {
      errors.push(error.message);
    });
    
    // Перезагрузка страницы для проверки
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    // Проверка что нет ошибок
    expect(errors).toHaveLength(0);
  });
});
