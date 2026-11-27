/**
 * Тесты для валидатора заказов
 * Запуск: node --test server/tests/validators/orderValidator.test.js
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { 
  validateOrder, 
  validateCustomer, 
  validateItems, 
  validateTotal,
  validatePaymentMethod,
  validateDeliveryMethod 
} from '../../validators/orderValidator.js';

describe('Order Validator', () => {
  describe('validateCustomer', () => {
    it('должен принимать валидные данные', () => {
      const result = validateCustomer({
        name: 'Иван Иванов',
        phone: '+7 (999) 123-45-67'
      });
      
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.errors.length, 0);
    });

    it('должен отклонять пустое имя', () => {
      const result = validateCustomer({
        name: '',
        phone: '+7 (999) 123-45-67'
      });
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('Имя обязательно'));
    });

    it('должен отклонять null имя', () => {
      const result = validateCustomer({
        name: null,
        phone: '+7 (999) 123-45-67'
      });
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('Имя обязательно'));
    });

    it('должен отклонять пустой телефон', () => {
      const result = validateCustomer({
        name: 'Иван',
        phone: ''
      });
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('Телефон обязателен'));
    });

    it('должен отклонять короткий телефон', () => {
      const result = validateCustomer({
        name: 'Иван',
        phone: '123'
      });
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('минимум 10 цифр')));
    });

    it('должен принимать телефон с разным форматированием', () => {
      const validPhones = [
        '+7 (999) 123-45-67',
        '8-999-123-45-67',
        '+79991234567',
        '89991234567',
        '9991234567'
      ];

      for (const phone of validPhones) {
        const result = validateCustomer({
          name: 'Иван',
          phone
        });
        assert.strictEqual(result.valid, true, `Телефон ${phone} должен быть валиден`);
      }
    });

    it('должен требовать адрес для доставки', () => {
      const result = validateCustomer({
        name: 'Иван',
        phone: '+7 (999) 123-45-67',
        deliveryMethod: 'delivery'
      });
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('Адрес доставки обязателен'));
    });

    it('не должен требовать адрес для самовывоза', () => {
      const result = validateCustomer({
        name: 'Иван',
        phone: '+7 (999) 123-45-67',
        deliveryMethod: 'pickup'
      });
      
      assert.strictEqual(result.valid, true);
    });
  });

  describe('validateItems', () => {
    it('должен принимать валидные товары', () => {
      const result = validateItems([
        { name: 'Пицца Пепперони', price: 500, quantity: 2 }
      ]);
      
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.errors.length, 0);
    });

    it('должен отклонять пустой массив', () => {
      const result = validateItems([]);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('хотя бы один товар')));
    });

    it('должен отклонять не массив', () => {
      const result = validateItems('not an array');
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('массивом')));
    });

    it('должен отклонять null вместо массива', () => {
      const result = validateItems(null);
      
      assert.strictEqual(result.valid, false);
    });

    it('должен отклонять слишком много товаров', () => {
      const items = Array(51).fill({ name: 'Пицца', price: 500, quantity: 1 });
      const result = validateItems(items);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('Максимальное количество')));
    });

    it('должен отклонять товар без названия', () => {
      const result = validateItems([
        { name: '', price: 500, quantity: 1 }
      ]);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('название обязательно')));
    });

    it('должен отклонять товар без цены', () => {
      const result = validateItems([
        { name: 'Пицца', quantity: 1 }
      ]);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('цена обязательна')));
    });

    it('должен отклонять отрицательную цену', () => {
      const result = validateItems([
        { name: 'Пицца', price: -100, quantity: 1 }
      ]);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('положительным числом')));
    });

    it('должен отклонять количество меньше 1', () => {
      const result = validateItems([
        { name: 'Пицца', price: 500, quantity: 0 }
      ]);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('количество должно быть от 1')));
    });

    it('должен отклонять количество больше 10', () => {
      const result = validateItems([
        { name: 'Пицца', price: 500, quantity: 11 }
      ]);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('максимальное количество 10')));
    });

    it('должен принимать количество по умолчанию (1)', () => {
      const result = validateItems([
        { name: 'Пицца', price: 500 }
      ]);
      
      assert.strictEqual(result.valid, true);
    });
  });

  describe('validateTotal', () => {
    it('должен принимать валидную сумму', () => {
      const result = validateTotal(1500);
      
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.errors.length, 0);
    });

    it('должен отклонять undefined сумму', () => {
      const result = validateTotal(undefined);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('Сумма заказа обязательна'));
    });

    it('должен отклонять null сумму', () => {
      const result = validateTotal(null);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('Сумма заказа обязательна'));
    });

    it('должен отклонять не число', () => {
      const result = validateTotal('1000');
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('числом')));
    });

    it('должен отклонять отрицательную сумму', () => {
      const result = validateTotal(-500);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('отрицательной')));
    });

    it('должен отклонять слишком большую сумму', () => {
      const result = validateTotal(50001);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('Максимальная сумма заказа')));
    });

    it('должен принимать ноль', () => {
      const result = validateTotal(0);
      
      assert.strictEqual(result.valid, true);
    });
  });

  describe('validatePaymentMethod', () => {
    it('должен принимать card', () => {
      const result = validatePaymentMethod('card');
      
      assert.strictEqual(result.valid, true);
    });

    it('должен принимать cash', () => {
      const result = validatePaymentMethod('cash');
      
      assert.strictEqual(result.valid, true);
    });

    it('должен отклонять undefined', () => {
      const result = validatePaymentMethod(undefined);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('Способ оплаты обязателен'));
    });

    it('должен отклонять неверный способ', () => {
      const result = validatePaymentMethod('crypto');
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('Неверный способ оплаты')));
    });
  });

  describe('validateDeliveryMethod', () => {
    it('должен принимать delivery', () => {
      const result = validateDeliveryMethod('delivery');
      
      assert.strictEqual(result.valid, true);
    });

    it('должен принимать pickup', () => {
      const result = validateDeliveryMethod('pickup');
      
      assert.strictEqual(result.valid, true);
    });

    it('должен отклонять undefined', () => {
      const result = validateDeliveryMethod(undefined);
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.includes('Способ доставки обязателен'));
    });

    it('должен отклонять неверный способ', () => {
      const result = validateDeliveryMethod('courier');
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('Неверный способ доставки')));
    });
  });

  describe('validateOrder (полная валидация)', () => {
    it('должен принимать полный валидный заказ', () => {
      const result = validateOrder({
        customer: {
          name: 'Иван Иванов',
          phone: '+7 (999) 123-45-67',
          address: 'ул. Пушкина, д. 10'
        },
        items: [
          { name: 'Пицца Пепперони', price: 500, quantity: 2 },
          { name: 'Пицца Маргарита', price: 450, quantity: 1 }
        ],
        total: 1450,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      });
      
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.errors.length, 0);
    });

    it('должен отклонять заказ без товаров', () => {
      const result = validateOrder({
        customer: { name: 'Иван', phone: '+7 (999) 123-45-67' },
        items: [],
        total: 0,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      });
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('хотя бы один товар')));
    });

    it('должен отклонять заказ с несколькими ошибками', () => {
      const result = validateOrder({
        customer: { name: '', phone: '' },
        items: [],
        total: -100,
        paymentMethod: 'crypto',
        deliveryMethod: 'courier'
      });
      
      assert.strictEqual(result.valid, false);
      assert.ok(result.errors.length > 5); // Множество ошибок
    });

    it('должен собирать все ошибки', () => {
      const result = validateOrder({
        customer: { name: '', phone: '123' },
        items: [{ name: '', price: -1 }],
        total: 100,
        paymentMethod: 'card',
        deliveryMethod: 'delivery'
      });
      
      assert.strictEqual(result.valid, false);
      // Должны быть ошибки: имя, телефон, название товара, цена, адрес
      assert.ok(result.errors.some(e => e.includes('Имя')));
      assert.ok(result.errors.some(e => e.includes('Телефон')));
      assert.ok(result.errors.some(e => e.includes('название')));
      assert.ok(result.errors.some(e => e.includes('цена')));
      assert.ok(result.errors.some(e => e.includes('Адрес')));
    });
  });
});
