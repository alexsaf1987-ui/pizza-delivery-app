/**
 * Модуль отправки уведомлений в Telegram
 * Отправляет сообщения менеджеру при новых заказах
 */

const TELEGRAM_API = 'https://api.telegram.org/bot';

/**
 * Форматирует заказ в сообщение для Telegram
 * @param {Object} order - Объект заказа
 * @returns {string} Форматированное сообщение
 */
function formatOrderMessage(order) {
  const { customer, items, total, paymentMethod, deliveryMethod, comment, createdAt } = order;

  // Форматируем дату
  const date = new Date(createdAt);
  const formattedDate = date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });

  // Короткий ID заказа (последние 6 символов)
  const shortId = order.id.slice(-6).toUpperCase();

  // Тип получения
  const isDelivery = deliveryMethod === 'delivery';
  const methodIcon = isDelivery ? '🚚' : '🏪';
  const methodText = isDelivery ? 'ДОСТАВКА' : 'САМОВЫВОЗ';

  // Адрес
  const addressLine = isDelivery
    ? `📍 <b>Адрес:</b> ${customer.address || 'Адрес не указан'}`
    : '📍 <b>Адрес:</b> г. Москва, ул. Пиццерийная, д. 1 (пиццерия)';

  // Детали доставки (подъезд, этаж)
  const deliveryDetails = [];
  if (customer.entrance) deliveryDetails.push(`подъезд ${customer.entrance}`);
  if (customer.floor) deliveryDetails.push(`этаж ${customer.floor}`);
  const deliveryInfo = deliveryDetails.length > 0
    ? `\n   └ ${deliveryDetails.join(', ')}`
    : '';

  // Способ оплаты
  const paymentIcon = paymentMethod === 'card' ? '💳' : '💵';
  const paymentText = paymentMethod === 'card'
    ? 'Картой онлайн'
    : 'Наличными при получении';

  // Список товаров с номерами
  const itemsList = items.map((item, index) => {
    const sizeInfo = item.sizeName ? `, ${item.sizeName}` : '';
    const diameter = item.diameter ? `, ${item.diameter}` : '';
    const itemTotal = item.price * item.quantity;
    return `${index + 1}. <b>${item.name}</b>${sizeInfo}${diameter}
   └ ${item.quantity} шт. × ${item.price} ₽ = <b>${itemTotal} ₽</b>`;
  }).join('\n\n');

  // Комментарий
  const commentText = comment ? `\n💬 <b>Комментарий:</b> ${comment}` : '';

  // Разделитель
  const separator = '━━━━━━━━━━━━━━━━━━━━';

  // Формируем итоговое сообщение
  return `━━━━━━━━━━━━━━━━━━━━
🍕 <b>НОВЫЙ ЗАКАЗ #${shortId}</b>
━━━━━━━━━━━━━━━━━━━━

👤 <b>Клиент:</b> ${customer.name || 'Не указан'}
📞 <b>Телефон:</b> <code>${customer.phone || 'Не указан'}</code>

${methodIcon} <b>${methodText}</b>
${addressLine}${deliveryInfo}

${paymentIcon} <b>Оплата:</b> ${paymentText}

${separator}
📋 <b>ЗАКАЗ:</b>
${separator}

${itemsList}

${separator}
💰 <b>ИТОГО: ${total} ₽</b>
${commentText}

🕐 <b>Время:</b> ${formattedDate}
━━━━━━━━━━━━━━━━━━━━`;
}

/**
 * Отправляет сообщение в Telegram
 * @param {string} botToken - Токен бота
 * @param {string} chatId - ID чата для уведомлений
 * @param {string} message - Текст сообщения
 * @returns {Promise<Object>} Ответ от Telegram API
 */
async function sendTelegramMessage(botToken, chatId, message) {
  const url = `${TELEGRAM_API}${botToken}/sendMessage`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML'
    })
  });

  const result = await response.json();
  
  if (!result.ok) {
    throw new Error(`Telegram API error: ${result.description || 'Unknown error'}`);
  }
  
  return result;
}

/**
 * Отправляет уведомление о новом заказе менеджеру в Telegram
 * @param {Object} order - Объект заказа
 * @param {Object} settings - Настройки Telegram из БД
 * @returns {Promise<boolean>} Успешность отправки
 */
export async function sendOrderNotification(order, settings = {}) {
  // Приоритет: .env > БД
  const botToken = process.env.TELEGRAM_BOT_TOKEN || settings.telegramBotToken;
  const chatId = process.env.TELEGRAM_CHAT_ID || settings.telegramChatId;
  const enabled = process.env.TELEGRAM_ENABLED !== undefined
    ? process.env.TELEGRAM_ENABLED === 'true'
    : settings.telegramEnabled;

  // Проверяем, включены ли уведомления
  if (!enabled) {
    console.log('[Telegram] Уведомления отключены');
    return false;
  }

  // Проверяем наличие токена и chat_id
  if (!botToken || !chatId) {
    console.log('[Telegram] Не настроен токен или chat_id');
    return false;
  }

  try {
    // Форматируем сообщение
    const message = formatOrderMessage(order);

    // Отправляем в Telegram
    console.log(`[Telegram] Отправка уведомления о заказе #${order.id.slice(-6)}`);
    const result = await sendTelegramMessage(botToken, chatId, message);

    console.log(`[Telegram] Уведомление успешно отправлено (message_id: ${result.result.message_id})`);
    return true;

  } catch (error) {
    console.error('[Telegram] Ошибка отправки уведомления:', error.message);
    // Не выбрасываем ошибку дальше, чтобы не ломать создание заказа
    return false;
  }
}

/**
 * Проверяет подключение к Telegram API
 * @param {string} botToken - Токен бота
 * @returns {Promise<Object>} Информация о боте
 */
export async function checkTelegramConnection(botToken) {
  try {
    const url = `${TELEGRAM_API}${botToken}/getMe`;
    const response = await fetch(url);
    const result = await response.json();
    
    if (result.ok) {
      return {
        success: true,
        botInfo: {
          username: result.result.username,
          firstName: result.result.first_name,
          id: result.result.id
        }
      };
    } else {
      return {
        success: false,
        error: result.description || 'Неизвестная ошибка'
      };
    }
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Отправляет тестовое сообщение
 * @param {string} botToken - Токен бота
 * @param {string} chatId - ID чата
 * @returns {Promise<boolean>} Успешность отправки
 */
export async function sendTestMessage(botToken, chatId) {
  const testMessage = `✅ <b>Тестовое сообщение от PizzaDelivery</b>

🎉 Интеграция с Telegram настроена правильно!

Теперь менеджер будет получать уведомления о новых заказах.

🕐 ${new Date().toLocaleString('ru-RU')}`;

  try {
    await sendTelegramMessage(botToken, chatId, testMessage);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
