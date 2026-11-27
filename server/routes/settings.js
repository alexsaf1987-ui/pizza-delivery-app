import { Router } from 'express';

const router = Router();

/**
 * @param {object} db - LowDB instance
 * @returns {Router}
 */
export default function settingsRoutes(db) {
  /**
   * @swagger
   * /settings:
   *   get:
   *     summary: Получить текущие настройки
   *     tags: [Settings]
   *     responses:
   *       200:
   *         description: Текущие настройки доставки и работы
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Settings'
   */
  router.get('/settings', (req, res) => {
    res.json(db.data.settings);
  });

  /**
   * @swagger
   * /settings:
   *   put:
   *     summary: Обновить настройки
   *     tags: [Settings]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               deliveryFee:
   *                 type: integer
   *                 description: Стоимость доставки
   *               freeDeliveryThreshold:
   *                 type: integer
   *                 description: Сумма заказа для бесплатной доставки
   *               workingHours:
   *                 type: object
   *                 properties:
   *                   start:
   *                     type: string
   *                   end:
   *                     type: string
   *               phone:
   *                 type: string
   *               pickup:
   *                 type: boolean
   *               delivery:
   *                 type: boolean
   *     responses:
   *       200:
   *         description: Настройки успешно обновлены
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                 settings:
   *                   $ref: '#/components/schemas/Settings'
   *       500:
   *         description: Внутренняя ошибка сервера
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.put('/settings', async (req, res) => {
    try {
      const { deliveryFee, freeDeliveryThreshold, workingHours, phone, pickup, delivery } = req.body;

      if (deliveryFee) db.data.settings.deliveryFee = deliveryFee;
      if (freeDeliveryThreshold) db.data.settings.freeDeliveryThreshold = freeDeliveryThreshold;
      if (workingHours) db.data.settings.workingHours = workingHours;
      if (phone !== undefined) db.data.settings.phone = phone;
      if (pickup !== undefined) db.data.settings.pickup = pickup;
      if (delivery !== undefined) db.data.settings.delivery = delivery;
      // SEC-001: Telegram токены настраиваются ТОЛЬКО через .env (не через API)

      await db.write();
      res.json({ message: 'Настройки обновлены', settings: db.data.settings });
    } catch (err) {
      console.error('❌ Ошибка обновления настроек:', err);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  });

  return router;
}
