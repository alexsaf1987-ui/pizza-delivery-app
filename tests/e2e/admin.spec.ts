/**
 * E2E тесты для админ-панели
 * Проверяет дашборд, заказы, меню
 */

import { test, expect } from '@playwright/test';

test.describe('Админ-панель', () => {
  
  test.beforeEach(async ({ page }) => {
    // Переход на админ-панель
    await page.goto('http://localhost:3001/admin');
  });

  test('Админ-панель загружается', async ({ page }) => {
    // Проверка что страница загрузилась (с учётом возможного trailing slash)
    const url = page.url();
    expect(url).toMatch(/http:\/\/localhost:3001\/admin\/?$/);
    
    // Проверка заголовка
    await expect(page.locator('h1, h2, h3, .admin-title').first()).toBeVisible({ timeout: 10000 });
  });

  test('Дашборд отображается', async ({ page }) => {
    // Проверка элементов дашборда
    const statsCards = page.locator('[class*="stat"], [class*="card"], .dashboard-stat');
    await expect(statsCards.first()).toBeVisible({ timeout: 10000 });
  });

  test('Заказы загружаются', async ({ page }) => {
    // Проверка таблицы заказов
    const ordersTable = page.locator('table, [class*="order"], [class*="orders"]').first();
    await expect(ordersTable).toBeVisible({ timeout: 10000 });
  });

  test('Меню загружается', async ({ page }) => {
    // Переход на вкладку меню (если есть навигация)
    const menuTab = page.locator('a:has-text("Меню"), button:has-text("Меню"), [class*="menu-tab"]').first();
    if (await menuTab.isVisible()) {
      await menuTab.click();
      await page.waitForTimeout(1000);
    }
    
    // Проверка что меню отображается - ищем названия пицц или цены
    const menuItems = page.locator('h3, h4, .pizza-name, [class*="price"], .menu-item').first();
    await expect(menuItems).toBeVisible({ timeout: 10000 });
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
