import express from 'express';
import cors from 'cors';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

import rateLimiter from './middleware/rateLimiter.js';
import errorHandler from './middleware/errorHandler.js';
import logger from './middleware/logger.js';

import ordersRoutes from './routes/orders.js';
import pizzasRoutes from './routes/pizzas.js';
import settingsRoutes from './routes/settings.js';
import statsRoutes from './routes/stats.js';
import telegramRoutes from './routes/telegram.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Загружаем Swagger синхронно
let swaggerUi, swaggerSpec;
try {
  swaggerUi = require('swagger-ui-express');
  swaggerSpec = require('./config/swagger.js').default;
} catch (err) {
  console.error('⚠️  Swagger UI не доступен:', err.message);
}

/**
 * Создаёт и настраивает Express приложение
 * @param {object} db - Экземпляр базы данных LowDB
 * @returns {express.Application}
 */
export function createApp(db) {
  const app = express();

  // Инициализируем rate limiter при старте приложения (не в запросе!)
  const limiter = rateLimiter();

  // ============ MIDDLEWARE ============
  app.use(cors());
  app.use(express.json());

  // Rate limiting для API, кроме мониторинга
  app.use('/api/', (req, res, next) => {
    // Пропускаем мониторинг для частых запросов
    if (req.path === '/monitor') {
      return next();
    }
    // Применяем rate limiter только если он корректно инициализирован
    if (limiter) {
      return limiter(req, res, next);
    }
    next();
  });

  // Логгирование запросов (в режиме разработки)
  if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => {
      logger.info(`${req.method} ${req.path}`);
      next();
    });
  }

  // ============ SWAGGER UI ============
  // Документация API на /api-docs (должна быть ПЕРЕД всеми static и routes)
  if (swaggerUi && swaggerSpec) {
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
      explorer: true,
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: 'Pizza Delivery API',
      customfavIcon: false,
    }));

    // Явный маршрут для JSON спецификации
    app.get('/api-docs.json', (req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.send(swaggerSpec);
    });

    console.log('✅ Swagger UI подключён: http://localhost:3001/api-docs');
  } else {
    console.error('⚠️  Swagger UI не подключён');
  }

  // ============ ROUTES ============
  // API маршруты
  app.use('/api', ordersRoutes(db));
  app.use('/api', pizzasRoutes(db));
  app.use('/api', settingsRoutes(db));
  app.use('/api', statsRoutes(db));
  app.use('/api', telegramRoutes(db));

  // ============ STATIC FILES ============
  // Админ-панель
  const adminPath = join(__dirname, 'admin');
  app.use('/admin', express.static(adminPath));
  app.get('/admin/*', (req, res) => {
    res.sendFile(join(adminPath, 'index.html'));
  });

  // Корневые файлы проекта (menu-weights.html и др.)
  const rootPath = join(__dirname, '..');
  
  // Корневой маршрут — отдаёт index.html
  app.get('/', (req, res) => {
    res.sendFile(join(rootPath, 'index.html'));
  });
  
  app.use((req, res, next) => {
    // Пропускаем запросы к API и документации
    if (req.path.startsWith('/api') || req.path.startsWith('/api-docs') || req.path.startsWith('/admin')) {
      return next();
    }
    express.static(rootPath)(req, res, next);
  });

  // ============ ERROR HANDLING ============
  // 404 Not Found (должен быть ПОСЛЕ всех маршрутов)
  app.use((req, res, next) => {
    res.status(404).json({ error: 'Endpoint не найден' });
  });

  // Обработчик ошибок
  app.use(errorHandler);

  return app;
}

export default createApp;
