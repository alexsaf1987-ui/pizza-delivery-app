import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright конфигурация для PizzaDelivery
 * Запускает frontend и backend сервера перед тестами
 */
export default defineConfig({
  testDir: './tests/e2e',
  
  /* Запуск серверов перед тестами */
  webServer: {
    command: 'npm run server:dev',
    port: 3001,
    reuseExistingServer: true,
    timeout: 30000,
  },

  /* Таймаут для каждого теста */
  timeout: 30 * 1000,

  /* Запуск тестов параллельно */
  fullyParallel: false,
  
  /* Запрет test.only в продакшене */
  forbidOnly: !!process.env.CI,
  
  /* Повторы только на CI */
  retries: process.env.CI ? 2 : 0,
  
  /* Воркеры */
  workers: 1,

  /* Отчётность */
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list'],
    ['json', { outputFile: 'playwright-report/results.json' }]
  ],

  /* Общие настройки */
  use: {
    /* Базовый URL для frontend */
    baseURL: 'http://localhost:3000',
    
    /* Скриншоты при ошибках */
    screenshot: 'only-on-failure',
    
    /* Видео при ошибках */
    video: 'retain-on-failure',
    
    /* Trace для отладки */
    trace: 'retain-on-failure',
    
    /* Таймаут действий */
    actionTimeout: 10000,
  },

  /* Проекты для разных браузеров */
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: { width: 1920, height: 1080 }
      },
    },
    // Можно добавить firefox и webkit при необходимости
  ],

  /* Папки с тестами */
  tests: [
    './tests/e2e',
  ],
});
