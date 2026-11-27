/**
 * Валидатор для заказов
 * Проверяет данные заказчика, товаров, суммы и способа оплаты
 */

// Регулярные выражения
const PHONE_REGEX = /^[\d\s\-\+\(\)]{10,}$/;
const NAME_REGEX = /^[a-zA-Zа-яА-ЯёЁ\s\-]{2,50}$/;

// Константы
const MAX_ITEMS = 50;
const MAX_ITEMS_PER_PRODUCT = 10;
const MAX_TOTAL = 50000;

/**
 * Валидирует данные заказчика
 * @param {Object} customer - Данные заказчика
 * @returns {Object} { valid, errors }
 */
export function validateCustomer(customer) {
  const errors = [];

  if (!customer) {
    return { valid: false, errors: ['Данные заказчика отсутствуют'] };
  }

  // Имя
  if (!customer.name || !customer.name.trim()) {
    errors.push('Имя обязательно');
  } else if (!NAME_REGEX.test(customer.name.trim())) {
    errors.push('Имя должно быть от 2 до 50 символов, только буквы');
  }

  // Телефон
  if (!customer.phone || !customer.phone.trim()) {
    errors.push('Телефон обязателен');
  } else if (!PHONE_REGEX.test(customer.phone.trim())) {
    errors.push('Телефон должен содержать минимум 10 цифр');
  }

  // Адрес (только для доставки)
  if (customer.deliveryMethod === 'delivery') {
    if (!customer.address || !customer.address.trim()) {
      errors.push('Адрес доставки обязателен');
    }
    if (!customer.house || !customer.house.trim()) {
      errors.push('Дом обязателен');
    }
    if (!customer.apartment || !customer.apartment.trim()) {
      errors.push('Квартира обязательна');
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Валидирует товары в заказе
 * @param {Array} items - Массив товаров
 * @returns {Object} { valid, errors }
 */
export function validateItems(items) {
  const errors = [];

  if (!Array.isArray(items)) {
    return { valid: false, errors: ['Товары должны быть массивом'] };
  }

  if (items.length === 0) {
    return { valid: false, errors: ['Заказ должен содержать хотя бы один товар'] };
  }

  // Общее количество товаров
  const totalQuantity = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  
  if (totalQuantity > MAX_ITEMS) {
    errors.push(`Максимальное количество товаров: ${MAX_ITEMS}`);
  }

  // Валидация каждого товара
  items.forEach((item, index) => {
    if (!item.name) {
      errors.push(`Товар #${index + 1}: название обязательно`);
    }
    if (item.price === undefined || item.price === null) {
      errors.push(`Товар #${index + 1}: цена обязательна`);
    } else if (typeof item.price !== 'number' || item.price < 0) {
      errors.push(`Товар #${index + 1}: цена должна быть положительным числом`);
    }
    if (item.quantity !== undefined) {
      if (typeof item.quantity !== 'number' || item.quantity < 1) {
        errors.push(`Товар #${index + 1}: количество должно быть от 1`);
      } else if (item.quantity > MAX_ITEMS_PER_PRODUCT) {
        errors.push(`Товар #${index + 1}: максимальное количество ${MAX_ITEMS_PER_PRODUCT}`);
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Валидирует общую сумму заказа
 * @param {number} total - Сумма заказа
 * @returns {Object} { valid, errors }
 */
export function validateTotal(total) {
  const errors = [];

  if (total === undefined || total === null) {
    errors.push('Сумма заказа обязательна');
  } else if (typeof total !== 'number') {
    errors.push('Сумма заказа должна быть числом');
  } else if (total < 0) {
    errors.push('Сумма заказа не может быть отрицательной');
  } else if (total > MAX_TOTAL) {
    errors.push(`Максимальная сумма заказа: ${MAX_TOTAL}₽`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Валидирует способ оплаты
 * @param {string} paymentMethod - Способ оплаты
 * @returns {Object} { valid, errors }
 */
export function validatePaymentMethod(paymentMethod) {
  const validMethods = ['card', 'cash'];
  
  if (!paymentMethod) {
    return { 
      valid: false, 
      errors: ['Способ оплаты обязателен'] 
    };
  }

  if (!validMethods.includes(paymentMethod)) {
    return {
      valid: false,
      errors: [`Неверный способ оплаты. Допустимые: ${validMethods.join(', ')}`]
    };
  }

  return { valid: true, errors: [] };
}

/**
 * Валидирует способ доставки
 * @param {string} deliveryMethod - Способ доставки
 * @returns {Object} { valid, errors }
 */
export function validateDeliveryMethod(deliveryMethod) {
  const validMethods = ['delivery', 'pickup'];
  
  if (!deliveryMethod) {
    return { 
      valid: false, 
      errors: ['Способ доставки обязателен'] 
    };
  }

  if (!validMethods.includes(deliveryMethod)) {
    return {
      valid: false,
      errors: [`Неверный способ доставки. Допустимые: ${validMethods.join(', ')}`]
    };
  }

  return { valid: true, errors: [] };
}

/**
 * Полная валидация заказа
 * @param {Object} orderData - Данные заказа
 * @returns {Object} { valid, errors }
 */
export function validateOrder(orderData) {
  const allErrors = [];

  // Валидация заказчика
  const customerResult = validateCustomer({
    ...orderData.customer,
    deliveryMethod: orderData.deliveryMethod
  });
  if (!customerResult.valid) {
    allErrors.push(...customerResult.errors);
  }

  // Валидация товаров
  const itemsResult = validateItems(orderData.items);
  if (!itemsResult.valid) {
    allErrors.push(...itemsResult.errors);
  }

  // Валидация суммы
  const totalResult = validateTotal(orderData.total);
  if (!totalResult.valid) {
    allErrors.push(...totalResult.errors);
  }

  // Валидация оплаты
  const paymentResult = validatePaymentMethod(orderData.paymentMethod);
  if (!paymentResult.valid) {
    allErrors.push(...paymentResult.errors);
  }

  // Валидация доставки
  const deliveryResult = validateDeliveryMethod(orderData.deliveryMethod);
  if (!deliveryResult.valid) {
    allErrors.push(...deliveryResult.errors);
  }

  return {
    valid: allErrors.length === 0,
    errors: allErrors
  };
}
