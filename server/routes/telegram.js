import { Router } from 'express';
import { checkTelegramConnection, sendTestMessage } from '../services/telegram.js';

const router = Router();

/**
 * @param {object} db - LowDB instance (для совместимости, не используется)
 * @returns {Router}
 */
export default function telegramRoutes(db) {
  // SEC-001: Токены Telegram берутся ТОЛЬКО из .env (безопасно)
  function getTelegramToken() {
    return process.env.TELEGRAM_BOT_TOKEN || null;
  }

  function getTelegramChatId() {
    return process.env.TELEGRAM_CHAT_ID || null;
  }

  function isTelegramEnabled() {
    return process.env.TELEGRAM_ENABLED === 'true' && getTelegramToken() && getTelegramChatId();
  }

  /**
   * @swagger
   * /telegram/check:
   *   get:
   *     summary: Проверить подключение к Telegram
   *     tags: [Telegram]
   *     description: Проверяет доступность Telegram бота и получение информации о нём
   *     responses:
   *       200:
   *         description: Результат проверки подключения
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 username:
   *                   type: string
   *                   description: Имя бота
   *                 id:
   *                   type: integer
   *                   description: ID бота
   *                 error:
   *                   type: string
   *                   description: Описание ошибки (если не удалось подключиться)
   */
  router.get('/telegram/check', async (req, res) => {
    try {
      const botToken = getTelegramToken();

      if (!botToken) {
        return res.json({ success: false, error: 'Токен бота не настроен в .env' });
      }

      const result = await checkTelegramConnection(botToken);
      res.json(result);
    } catch (err) {
      console.error('❌ Ошибка проверки Telegram:', err);
      res.status(500).json({ success: false, error: 'Ошибка проверки подключения' });
    }
  });

  /**
   * @swagger
   * /telegram/test:
   *   post:
   *     summary: Отправить тестовое сообщение в Telegram
   *     tags: [Telegram]
   *     description: Отправляет тестовое сообщение для проверки настроек Telegram
   *     responses:
   *       200:
   *         description: Результат отправки сообщения
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 error:
   *                   type: string
   *                   description: Описание ошибки (если не удалось отправить)
   *       500:
   *         description: Ошибка отправки сообщения
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 error:
   *                   type: string
   */
  router.post('/telegram/test', async (req, res) => {
    try {
      const botToken = getTelegramToken();
      const targetChatId = getTelegramChatId();

      if (!botToken) {
        return res.json({ success: false, error: 'Токен бота не настроен в .env' });
      }
      if (!targetChatId) {
        return res.json({ success: false, error: 'Chat ID не настроен в .env' });
      }

      const result = await sendTestMessage(botToken, targetChatId);
      res.json(result);
    } catch (err) {
      console.error('❌ Ошибка отправки тестового сообщения:', err);
      res.status(500).json({ success: false, error: 'Ошибка отправки сообщения' });
    }
  });

  return router;
}
