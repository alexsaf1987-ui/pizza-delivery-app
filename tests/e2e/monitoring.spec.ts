/**
 * E2E тесты для страницы мониторинга
 * Проверяет метрики сервера, графики, статусы
 */

import { test, expect } from '@playwright/test';

test.describe('Мониторинг', () => {
  
  test.beforeEach(async ({ page }) => {
    // Переход на страницу мониторинга
    await page.goto('http://localhost:3001/admin/monitoring.html');
  });

  test('Страница мониторинга загружается', async ({ page }) => {
    // Проверка что страница загрузилась
    await expect(page).toHaveURL('http://localhost:3001/admin/monitoring.html');
    
    // Проверка заголовка
    await expect(page.locator('h1, h2, h3, .monitoring-title').first()).toBeVisible({ timeout: 10000 });
  });

  test('Статус сервера отображается', async ({ page }) => {
    // Проверка статуса сервера
    const statusBadge = page.locator('[class*="status"], [class*="badge"], #statusBadge, #statusText').first();
    await expect(statusBadge).toBeVisible({ timeout: 10000 });
  });

  test('Метрики CPU отображаются', async ({ page }) => {
    // Проверка метрик CPU
    const cpuMetric = page.locator('[class*="cpu"], #cpuValue, [class*="progress"]').first();
    await expect(cpuMetric).toBeVisible({ timeout: 10000 });
  });

  test('Метрики памяти отображаются', async ({ page }) => {
    // Проверка метрик памяти
    const memoryMetric = page.locator('[class*="memory"], #memoryValue, [class*="ram"]').first();
    await expect(memoryMetric).toBeVisible({ timeout: 10000 });
  });

  test('Графики загружаются', async ({ page }) => {
    // Проверка что графики есть на странице
    const charts = page.locator('canvas, [class*="chart"], [id*="chart"]').first();
    await expect(charts).toBeVisible({ timeout: 10000 });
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
    await page.waitForTimeout(3000); // Ждём загрузки графиков
    
    // Проверка что нет ошибок
    expect(errors).toHaveLength(0);
  });
});
