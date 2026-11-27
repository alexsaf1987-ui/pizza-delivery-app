import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { sendOrderNotification } from '../services/telegram.js';

const router = Router();

/**
 * @param {object} db - LowDB instance
 * @returns {Router}
 */
export default function ordersRoutes(db) {
  /**
   * @swagger
   * /orders:
   *   get:
   *     summary: Получить все заказы
   *     tags: [Orders]
   *     parameters:
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *           enum: [new, cooking, delivering, completed, cancelled]
   *         description: Фильтр по статусу заказа
   *     responses:
   *       200:
   *         description: Список всех заказов
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Order'
   */
  router.get('/orders', (req, res) => {
    const { status, search, phone } = req.query;
    let orders = db.data.orders;

    // Фильтр по статусу
    if (status) {
      orders = orders.filter(o => o.status === status);
    }

    // Поиск по номеру заказа (id) или телефону клиента
    if (search) {
      const searchLower = search.toLowerCase();
      orders = orders.filter(o => 
        o.id.toLowerCase().includes(searchLower) ||
        (o.customer.phone && o.customer.phone.toLowerCase().includes(searchLower)) ||
        (o.customer.name && o.customer.name.toLowerCase().includes(searchLower))
      );
    }

    // Поиск по телефону (отдельный параметр)
    if (phone) {
      const phoneLower = phone.toLowerCase();
      orders = orders.filter(o => 
        o.customer.phone && o.customer.phone.toLowerCase().includes(phoneLower)
      );
    }

    // Сортировка: новые сверху
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(orders);
  });

  /**
   * @swagger
   * /orders/{id}:
   *   get:
   *     summary: Получить один заказ по ID
   *     tags: [Orders]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: Уникальный идентификатор заказа
   *     responses:
   *       200:
   *         description: Данные заказа
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Order'
   *       404:
   *         description: Заказ не найден
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.get('/orders/:id', (req, res) => {
    const order = db.data.orders.find(o => o.id === req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }
    res.json(order);
  });

  /**
   * @swagger
   * /orders:
   *   post:
   *     summary: Создать новый заказ
   *     tags: [Orders]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - customer
   *               - items
   *               - total
   *             properties:
   *               customer:
   *                 type: object
   *                 properties:
   *                   name:
   *                     type: string
   *                   phone:
   *                     type: string
   *                   entrance:
   *                     type: string
   *                   floor:
   *                     type: string
   *               items:
   *                 type: array
   *                 items:
   *                   type: object
   *                   properties:
   *                     pizzaId:
   *                       type: integer
   *                     size:
   *                       type: string
   *                       enum: [S, M, L]
   *                     quantity:
   *                       type: integer
   *                     price:
   *                       type: integer
   *               total:
   *                 type: integer
   *               deliveryAddress:
   *                 type: string
   *               paymentMethod:
   *                 type: string
   *                 enum: [card, cash]
   *               deliveryMethod:
   *                 type: string
   *                 enum: [delivery, pickup]
   *               comment:
   *                 type: string
   *     responses:
   *       201:
   *         description: Заказ успешно создан
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                 order:
   *                   $ref: '#/components/schemas/Order'
   *       500:
   *         description: Внутренняя ошибка сервера
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.post('/orders', async (req, res) => {
    try {
      const { customer, items, total, deliveryAddress, paymentMethod, comment, deliveryMethod } = req.body;

      // Валидация обязательных полей
      if (!customer) {
        return res.status(400).json({ error: 'Поле customer обязательно' });
      }
      if (!customer.name || customer.name.trim() === '') {
        return res.status(400).json({ error: 'Имя клиента обязательно' });
      }
      if (!customer.phone || customer.phone.trim() === '') {
        return res.status(400).json({ error: 'Телефон клиента обязателен' });
      }
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Заказ должен содержать хотя бы один товар' });
      }
      if (!total || total <= 0) {
        return res.status(400).json({ error: 'Общая сумма заказа должна быть больше 0' });
      }

      const order = {
        id: uuidv4(),
        customer: {
          name: customer.name || '',
          phone: customer.phone || '',
          address: deliveryAddress || '',
          entrance: customer.entrance || '',
          floor: customer.floor || ''
        },
        items: items || [],
        total: total || 0,
        paymentMethod: paymentMethod || 'card',
        deliveryMethod: deliveryMethod || 'delivery', // delivery или pickup
        comment: comment || '',
        status: 'new', // new, cooking, delivering, completed, cancelled
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      db.data.orders.push(order);
      await db.write();

      // Отправляем уведомление в Telegram (асинхронно, не блокируя ответ)
      sendOrderNotification(order, db.data.settings)
        .then(sent => {
          if (sent) {
            console.log(`✅ Telegram-уведомление для заказа #${order.id.slice(-6)} отправлено`);
          } else {
            console.log(`⚠️ Telegram-уведомление для заказа #${order.id.slice(-6)} не отправлено (проверьте настройки)`);
          }
        })
        .catch(err => {
          console.error(`❌ Ошибка отправки Telegram-уведомления для заказа #${order.id.slice(-6)}:`, err.message);
        });

      res.status(201).json({ message: 'Заказ создан', order });
    } catch (err) {
      console.error('❌ Ошибка создания заказа:', err);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  });

  /**
   * @swagger
   * /orders/{id}/status:
   *   patch:
   *     summary: Обновить статус заказа
   *     tags: [Orders]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: Уникальный идентификатор заказа
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - status
   *             properties:
   *               status:
   *                 type: string
   *                 enum: [new, cooking, delivering, completed, cancelled]
   *     responses:
   *       200:
   *         description: Статус успешно обновлён
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                 order:
   *                   $ref: '#/components/schemas/Order'
   *       400:
   *         description: Неверный статус
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       404:
   *         description: Заказ не найден
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       500:
   *         description: Внутренняя ошибка сервера
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.patch('/orders/:id/status', async (req, res) => {
    try {
      const { status } = req.body;
      const order = db.data.orders.find(o => o.id === req.params.id);

      if (!order) {
        return res.status(404).json({ error: 'Заказ не найден' });
      }

      const validStatuses = ['new', 'cooking', 'delivering', 'completed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Неверный статус' });
      }

      order.status = status;
      order.updatedAt = new Date().toISOString();
      await db.write();

      res.json({ message: 'Статус обновлён', order });
    } catch (err) {
      console.error('❌ Ошибка обновления статуса заказа:', err);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  });

  /**
   * @swagger
   * /orders/{id}:
   *   delete:
   *     summary: Удалить заказ
   *     tags: [Orders]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: Уникальный идентификатор заказа
   *     responses:
   *       200:
   *         description: Заказ успешно удалён
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *       404:
   *         description: Заказ не найден
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       500:
   *         description: Внутренняя ошибка сервера
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.delete('/orders/:id', async (req, res) => {
    try {
      const index = db.data.orders.findIndex(o => o.id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ error: 'Заказ не найден' });
      }

      db.data.orders.splice(index, 1);
      await db.write();

      res.json({ message: 'Заказ удалён' });
    } catch (err) {
      console.error('❌ Ошибка удаления заказа:', err);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  });

  return router;
}
