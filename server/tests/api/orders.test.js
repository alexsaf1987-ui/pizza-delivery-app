/**
 * Тесты для API заказов
 * Запуск: node --test server/tests/api/orders.test.js
 * 
 * Примечание: Эти тесты используют моки для базы данных
 * Для полноценного тестирования нужен HTTP клиент (например, supertest)
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { validateOrder } from '../../validators/orderValidator.js';

describe('Orders API', () => {
  // Моки для базы данных
  const mockDb = {
    data: {
      orders: [],
      pizzas: [],
      settings: {
        telegramBotToken: '',
        telegramChatId: '',
        telegramEnabled: false
      }
    },
    read: async () => {},
    write: async () => {}
  };

  beforeEach(() => {
    // Очищаем заказы перед каждым тестом
    mockDb.data.orders = [];
  });

  describe('POST /api/orders - Создание заказа', () => {
    it('должен создавать валидный заказ с доставкой', () => {
      const orderData = {
        customer: {
          name: 'Иван Иванов',
          phone: '+7 (999) 123-45-67',
          address: 'ул. Пушкина, д. 10',
          entrance: '1',
          floor: '3'
        },
        items: [
          { 
            id: 'pizza-1', 
            name: 'Пепперони', 
            size: 'M', 
            sizeName: 'Средняя', 
            diameter: '30 см', 
            price: 599, 
            quantity: 2 
          }
        ],
        total: 1198,
        paymentMethod: 'card',
        deliveryMethod: 'delivery',
        comment: 'Домфон 123'
      };

      const validation = validateOrder({
        customer: {
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          address: orderData.customer.address,
          deliveryMethod: orderData.deliveryMethod
        },
        items: orderData.items,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        deliveryMethod: orderData.deliveryMethod
      });

      assert.strictEqual(validation.valid, true);
      assert.strictEqual(validation.errors.length, 0);
    });

    it('должен создавать валидный заказ с самовывозом', () => {
      const orderData = {
        customer: {
          name: 'Мария Петрова',
          phone: '+7 (999) 987-65-43'
        },
        items: [
          { 
            id: 'pizza-2', 
            name: 'Маргарита', 
            size: 'L', 
            price: 799, 
            quantity: 1 
          }
        ],
        total: 799,
        paymentMethod: 'cash',
        deliveryMethod: 'pickup'
      };

      const validation = validateOrder({
        customer: {
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          deliveryMethod: orderData.deliveryMethod
        },
        items: orderData.items,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        deliveryMethod: orderData.deliveryMethod
      });

      assert.strictEqual(validation.valid, true);
    });

    it('должен отклонять заказ без имени', () => {
      const orderData = {
        customer: {
          name: '',
          phone: '+7 (999) 123-45-67',
          address: 'ул. Пушкина, д. 10'
        },
        items: [{ id: '1', name: 'Пицца', price: 500, quantity: 1 }],
        total: 500,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      };

      const validation = validateOrder({
        customer: {
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          address: orderData.customer.address,
          deliveryMethod: orderData.deliveryMethod
        },
        items: orderData.items,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        deliveryMethod: orderData.deliveryMethod
      });

      assert.strictEqual(validation.valid, false);
      assert.ok(validation.errors.includes('Имя обязательно'));
    });

    it('должен отклонять заказ без телефона', () => {
      const orderData = {
        customer: {
          name: 'Иван',
          phone: '',
          address: 'ул. Пушкина, д. 10'
        },
        items: [{ id: '1', name: 'Пицца', price: 500, quantity: 1 }],
        total: 500,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      };

      const validation = validateOrder({
        customer: {
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          address: orderData.customer.address,
          deliveryMethod: orderData.deliveryMethod
        },
        items: orderData.items,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        deliveryMethod: orderData.deliveryMethod
      });

      assert.strictEqual(validation.valid, false);
      assert.ok(validation.errors.includes('Телефон обязателен'));
    });

    it('должен отклонять заказ без товаров', () => {
      const orderData = {
        customer: { name: 'Иван', phone: '+7 (999) 123-45-67' },
        items: [],
        total: 0,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      };

      const validation = validateOrder({
        customer: {
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          deliveryMethod: orderData.deliveryMethod
        },
        items: orderData.items,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        deliveryMethod: orderData.deliveryMethod
      });

      assert.strictEqual(validation.valid, false);
      assert.ok(validation.errors.some(e => e.includes('хотя бы один товар')));
    });

    it('должен отклонять заказ с невалидным телефоном', () => {
      const orderData = {
        customer: {
          name: 'Иван',
          phone: '123', // Слишком короткий
          address: 'ул. Пушкина, д. 10'
        },
        items: [{ id: '1', name: 'Пицца', price: 500, quantity: 1 }],
        total: 500,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      };

      const validation = validateOrder({
        customer: {
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          address: orderData.customer.address,
          deliveryMethod: orderData.deliveryMethod
        },
        items: orderData.items,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        deliveryMethod: orderData.deliveryMethod
      });

      assert.strictEqual(validation.valid, false);
      assert.ok(validation.errors.some(e => e.includes('минимум 10 цифр')));
    });

    it('должен отклонять заказ с отрицательной суммой', () => {
      const orderData = {
        customer: { name: 'Иван', phone: '+7 (999) 123-45-67' },
        items: [{ id: '1', name: 'Пицца', price: 500, quantity: 1 }],
        total: -100,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      };

      const validation = validateOrder({
        customer: {
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          deliveryMethod: orderData.deliveryMethod
        },
        items: orderData.items,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        deliveryMethod: orderData.deliveryMethod
      });

      assert.strictEqual(validation.valid, false);
      assert.ok(validation.errors.some(e => e.includes('отрицательной')));
    });

    it('должен отклонять заказ с невалидным способом оплаты', () => {
      const orderData = {
        customer: { name: 'Иван', phone: '+7 (999) 123-45-67' },
        items: [{ id: '1', name: 'Пицца', price: 500, quantity: 1 }],
        total: 500,
        paymentMethod: 'crypto', // Недопустимый способ
        deliveryMethod: 'delivery'
      };

      const validation = validateOrder({
        customer: {
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          deliveryMethod: orderData.deliveryMethod
        },
        items: orderData.items,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        deliveryMethod: orderData.deliveryMethod
      });

      assert.strictEqual(validation.valid, false);
      assert.ok(validation.errors.some(e => e.includes('Неверный способ оплаты')));
    });

    it('должен отклонять заказ с невалидным способом доставки', () => {
      const orderData = {
        customer: { name: 'Иван', phone: '+7 (999) 123-45-67' },
        items: [{ id: '1', name: 'Пицца', price: 500, quantity: 1 }],
        total: 500,
        paymentMethod: 'card',
        deliveryMethod: 'drone' // Недопустимый способ
      };

      const validation = validateOrder({
        customer: {
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          deliveryMethod: orderData.deliveryMethod
        },
        items: orderData.items,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        deliveryMethod: orderData.deliveryMethod
      });

      assert.strictEqual(validation.valid, false);
      assert.ok(validation.errors.some(e => e.includes('Неверный способ доставки')));
    });

    it('должен отклонять заказ без адреса для доставки', () => {
      const orderData = {
        customer: { 
          name: 'Иван', 
          phone: '+7 (999) 123-45-67',
          address: '' // Пустой адрес
        },
        items: [{ id: '1', name: 'Пицца', price: 500, quantity: 1 }],
        total: 500,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      };

      const validation = validateOrder({
        customer: {
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          address: orderData.customer.address,
          deliveryMethod: orderData.deliveryMethod
        },
        items: orderData.items,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        deliveryMethod: orderData.deliveryMethod
      });

      assert.strictEqual(validation.valid, false);
      assert.ok(validation.errors.includes('Адрес доставки обязателен'));
    });

    it('должен принимать заказ с несколькими товарами', () => {
      const orderData = {
        customer: { 
          name: 'Иван', 
          phone: '+7 (999) 123-45-67',
          address: 'ул. Ленина, д. 5'
        },
        items: [
          { id: '1', name: 'Пепперони', price: 599, quantity: 2 },
          { id: '2', name: 'Маргарита', price: 499, quantity: 1 },
          { id: '3', name: 'Кола', price: 99, quantity: 3 }
        ],
        total: 1996,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      };

      const validation = validateOrder({
        customer: {
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          address: orderData.customer.address,
          deliveryMethod: orderData.deliveryMethod
        },
        items: orderData.items,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        deliveryMethod: orderData.deliveryMethod
      });

      assert.strictEqual(validation.valid, true);
    });

    it('должен отклонять заказ со слишком большим количеством товаров', () => {
      const orderData = {
        customer: { name: 'Иван', phone: '+7 (999) 123-45-67' },
        items: Array(51).fill({ id: '1', name: 'Пицца', price: 500, quantity: 1 }),
        total: 25500,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      };

      const validation = validateOrder({
        customer: {
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          deliveryMethod: orderData.deliveryMethod
        },
        items: orderData.items,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        deliveryMethod: orderData.deliveryMethod
      });

      assert.strictEqual(validation.valid, false);
      assert.ok(validation.errors.some(e => e.includes('Максимальное количество')));
    });
  });

  describe('Валидация данных заказа', () => {
    it('должен корректно обрабатывать null и undefined значения', () => {
      const testCases = [
        { customer: null, shouldPass: false },
        { customer: undefined, shouldPass: false },
        { customer: {}, shouldPass: false },
        { customer: { name: 'Иван' }, shouldPass: false },
        { customer: { name: 'Иван', phone: '+7 (999) 123-45-67' }, shouldPass: true }
      ];

      for (const { customer, shouldPass } of testCases) {
        const validation = validateOrder({
          customer: customer || {},
          items: [{ name: 'Пицца', price: 500 }],
          total: 500,
          paymentMethod: 'card',
          deliveryMethod: 'pickup'
        });

        assert.strictEqual(
          validation.valid, 
          shouldPass, 
          `Заказ с customer=${JSON.stringify(customer)} должен ${shouldPass ? 'пройти' : 'не пройти'} валидацию`
        );
      }
    });

    it('должен trimming пробелы в имени и телефоне', () => {
      // Валидатор принимает имена и телефоны с пробелами
      const validation = validateOrder({
        customer: {
          name: '  Иван  ',
          phone: '  +7 (999) 123-45-67  '
        },
        items: [{ name: 'Пицца', price: 500 }],
        total: 500,
        paymentMethod: 'card',
        deliveryMethod: 'pickup'
      });

      assert.strictEqual(validation.valid, true);
    });
  });
});
