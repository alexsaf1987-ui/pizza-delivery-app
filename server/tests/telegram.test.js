/**
 * Тесты для модуля Telegram уведомлений
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sendOrderNotification, checkTelegramConnection, sendTestMessage } from '../telegram.js';

// Моки для fetch
global.fetch = vi.fn();

describe('Telegram Notifications', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('sendOrderNotification', () => {
    it('должен отправить уведомление когда Telegram включён', async () => {
      const order = {
        id: 'test-order-123',
        customer: { name: 'Иван', phone: '+71234567890' },
        items: [{ name: 'Пицца', quantity: 2, price: 500 }],
        total: 1000,
        paymentMethod: 'card',
        deliveryMethod: 'delivery',
        createdAt: new Date().toISOString()
      };

      const settings = {
        telegramEnabled: true,
        telegramBotToken: 'test-token',
        telegramChatId: 'test-chat'
      };

      // Мокаем успешный ответ Telegram API
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ ok: true, result: { message_id: 123 } })
      });

      const result = await sendOrderNotification(order, settings);

      expect(result).toBe(true);
      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/sendMessage'),
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
      );
    });

    it('не должен отправлять уведомление когда Telegram отключён', async () => {
      const order = {
        id: 'test-order-456',
        customer: { name: 'Петр', phone: '+71234567891' },
        items: [{ name: 'Пицца', quantity: 1, price: 500 }],
        total: 500,
        paymentMethod: 'cash',
        deliveryMethod: 'pickup',
        createdAt: new Date().toISOString()
      };

      const settings = {
        telegramEnabled: false,
        telegramBotToken: 'test-token',
        telegramChatId: 'test-chat'
      };

      const result = await sendOrderNotification(order, settings);

      expect(result).toBe(false);
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('должен вернуть false когда токен не указан', async () => {
      const order = {
        id: 'test-order-789',
        customer: { name: 'Анна', phone: '+71234567892' },
        items: [],
        total: 0,
        paymentMethod: 'card',
        deliveryMethod: 'delivery',
        createdAt: new Date().toISOString()
      };

      const settings = {
        telegramEnabled: true,
        telegramBotToken: '',
        telegramChatId: ''
      };

      const result = await sendOrderNotification(order, settings);

      expect(result).toBe(false);
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('должен обработать ошибку Telegram API', async () => {
      const order = {
        id: 'test-order-000',
        customer: { name: 'Олег', phone: '+71234567893' },
        items: [{ name: 'Пицца', quantity: 1, price: 500 }],
        total: 500,
        paymentMethod: 'card',
        deliveryMethod: 'delivery',
        createdAt: new Date().toISOString()
      };

      const settings = {
        telegramEnabled: true,
        telegramBotToken: 'invalid-token',
        telegramChatId: 'test-chat'
      };

      // Мокаем ошибку Telegram API
      global.fetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ ok: false, description: 'Unauthorized' })
      });

      const result = await sendOrderNotification(order, settings);

      expect(result).toBe(false);
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('checkTelegramConnection', () => {
    it('должен вернуть информацию о боте при успешном подключении', async () => {
      const botToken = 'valid-token';

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          ok: true,
          result: {
            username: 'TestBot',
            first_name: 'Test',
            id: 123456789
          }
        })
      });

      const result = await checkTelegramConnection(botToken);

      expect(result).toEqual({
        success: true,
        botInfo: {
          username: 'TestBot',
          firstName: 'Test',
          id: 123456789
        }
      });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/getMe')
      );
    });

    it('должен вернуть ошибку при неверном токене', async () => {
      const botToken = 'invalid-token';

      global.fetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({
          ok: false,
          description: 'Invalid token'
        })
      });

      const result = await checkTelegramConnection(botToken);

      expect(result).toEqual({
        success: false,
        error: 'Invalid token'
      });
    });

    it('должен обработать ошибку сети', async () => {
      const botToken = 'test-token';

      global.fetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await checkTelegramConnection(botToken);

      expect(result).toEqual({
        success: false,
        error: 'Network error'
      });
    });
  });

  describe('sendTestMessage', () => {
    it('должен отправить тестовое сообщение', async () => {
      const botToken = 'test-token';
      const chatId = 'test-chat';

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ ok: true, result: { message_id: 999 } })
      });

      const result = await sendTestMessage(botToken, chatId);

      expect(result).toEqual({ success: true });
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('должен вернуть ошибку при неудаче', async () => {
      const botToken = 'invalid-token';
      const chatId = 'test-chat';

      global.fetch.mockRejectedValueOnce(new Error('Send failed'));

      const result = await sendTestMessage(botToken, chatId);

      expect(result).toEqual({
        success: false,
        error: 'Send failed'
      });
    });
  });
});
