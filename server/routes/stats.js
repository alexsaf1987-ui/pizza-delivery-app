import { Router } from 'express';
import { getDbSize, getOrderStats, metricsCache } from '../monitor.js';

const router = Router();

/**
 * @param {object} db - LowDB instance
 * @returns {Router}
 */
export default function statsRoutes(db) {
  /**
   * @swagger
   * /stats:
   *   get:
   *     summary: Получить статистику по заказам
   *     tags: [Stats]
   *     responses:
   *       200:
   *         description: Статистика заказов и выручки
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 totalOrders:
   *                   type: integer
   *                   description: Всего заказов
   *                 todayOrders:
   *                   type: integer
   *                   description: Заказов сегодня
   *                 newOrders:
   *                   type: integer
   *                   description: Новых заказов
   *                 cookingOrders:
   *                   type: integer
   *                   description: Заказов в приготовлении
   *                 totalRevenue:
   *                   type: integer
   *                   description: Общая выручка
   *                 todayRevenue:
   *                   type: integer
   *                   description: Выручка сегодня
   *                 totalPizzas:
   *                   type: integer
   *                   description: Количество пицц в меню
   */
  router.get('/stats', (req, res) => {
    const orders = db.data.orders;
    const today = new Date().toDateString();

    const todayOrders = orders.filter(o => new Date(o.createdAt).toDateString() === today);
    const newOrders = orders.filter(o => o.status === 'new').length;
    const cookingOrders = orders.filter(o => o.status === 'cooking').length;

    const totalRevenue = orders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + o.total, 0);

    const todayRevenue = todayOrders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + o.total, 0);

    res.json({
      totalOrders: orders.length,
      todayOrders: todayOrders.length,
      newOrders,
      cookingOrders,
      totalRevenue,
      todayRevenue,
      totalPizzas: db.data.pizzas.length
    });
  });

  /**
   * @swagger
   * /monitor:
   *   get:
   *     summary: Получить метрики мониторинга
   *     tags: [Stats]
   *     responses:
   *       200:
   *         description: Метрики производительности и состояния системы
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 dbSize:
   *                   type: integer
   *                   description: Размер базы данных в байтах
   *                 orderStats:
   *                   type: object
   *                   description: Статистика по заказам
   */
  router.get('/monitor', (req, res) => {
    const stats = getOrderStats(db.data.orders);
    const dbSize = getDbSize();

    res.json({
      ...metricsCache,
      dbSize,
      orderStats: stats
    });
  });

  return router;
}
