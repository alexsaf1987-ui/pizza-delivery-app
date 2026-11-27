import express from 'express';
import cors from 'cors';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { getDbSize, getOrderStats, metricsCache } from './monitor.js';
import { sendOrderNotification, checkTelegramConnection, sendTestMessage } from './telegram.js';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';

// Загрузка переменных окружения из .env
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// ============ RATE LIMITING (Безопасность) ============
// Ограничение на частоту запросов для защиты от DDoS и брутфорса
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // макс 100 запросов с одного IP
  message: { error: 'Слишком много запросов, попробуйте позже' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/', limiter);

// Раздача статических файлов админ-панели
const adminPath = join(__dirname, 'admin');
app.use('/admin', express.static(adminPath));
app.get('/admin/*', (req, res) => {
  res.sendFile(join(adminPath, 'index.html'));
});

// База данных (JSON файл)
const dbFile = join(__dirname, 'db.json');
const adapter = new JSONFile(dbFile);
const db = new Low(adapter, {
  orders: [],
  pizzas: [],
  settings: {
    deliveryFee: 199,
    freeDeliveryThreshold: 1000,
    workingHours: { open: '10:00', close: '23:00' },
    phone: '+7 (999) 123-45-67',
    pickup: true,
    delivery: true
  }
});

// Инициализация БД
await db.read();
if (!db.data.orders) db.data.orders = [];
if (!db.data.pizzas) db.data.pizzas = [];
if (!db.data.settings) db.data.settings = {};
// Инициализация новых полей настроек
if (db.data.settings.phone === undefined) db.data.settings.phone = '+7 (999) 123-45-67';
if (db.data.settings.pickup === undefined) db.data.settings.pickup = true;
if (db.data.settings.delivery === undefined) db.data.settings.delivery = true;
// SEC-001: Telegram токены больше не хранятся в БД, используем .env
// Эти поля оставлены для обратной совместимости, но не используются
if (db.data.settings.telegramEnabled === undefined) db.data.settings.telegramEnabled = false;
await db.write();

// ============ API для ЗАКАЗОВ ============

// Получить все заказы
app.get('/api/orders', (req, res) => {
  const { status } = req.query;
  let orders = db.data.orders;
  
  if (status) {
    orders = orders.filter(o => o.status === status);
  }
  
  // Сортировка: новые сверху
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  res.json(orders);
});

// Получить один заказ
app.get('/api/orders/:id', (req, res) => {
  const order = db.data.orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Заказ не найден' });
  }
  res.json(order);
});

// Создать заказ (из клиентского приложения)
app.post('/api/orders', async (req, res) => {
  try {
    const { customer, items, total, deliveryAddress, paymentMethod, comment, deliveryMethod } = req.body;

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

// Обновить статус заказа
app.patch('/api/orders/:id/status', async (req, res) => {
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

// Удалить заказ
app.delete('/api/orders/:id', async (req, res) => {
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

// ============ API для МЕНЮ (ПИЦЦЫ) ============

// Получить все пиццы
app.get('/api/pizzas', (req, res) => {
  let pizzas = db.data.pizzas;
  const { category, available } = req.query;
  
  if (category) {
    pizzas = pizzas.filter(p => p.category === category);
  }
  
  if (available !== undefined) {
    const isAvailable = available === 'true';
    pizzas = pizzas.filter(p => p.available === isAvailable);
  }
  
  res.json(pizzas);
});

// Получить одну пиццу
app.get('/api/pizzas/:id', (req, res) => {
  const pizza = db.data.pizzas.find(p => p.id === req.params.id);
  if (!pizza) {
    return res.status(404).json({ error: 'Пицца не найдена' });
  }
  res.json(pizza);
});

// Создать пиццу
app.post('/api/pizzas', async (req, res) => {
  try {
    const { name, description, price, image, category, ingredients, available, popular } = req.body;

    const pizza = {
      id: uuidv4(),
      name: name || '',
      description: description || '',
      price: price || 0,
      image: image || '',
      category: category || 'other',
      ingredients: ingredients || [],
      available: available !== false,
      popular: popular || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.data.pizzas.push(pizza);
    await db.write();

    res.status(201).json({ message: 'Пицца создана', pizza });
  } catch (err) {
    console.error('❌ Ошибка создания пиццы:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// Обновить пиццу
app.put('/api/pizzas/:id', async (req, res) => {
  try {
    const pizza = db.data.pizzas.find(p => p.id === req.params.id);
    if (!pizza) {
      return res.status(404).json({ error: 'Пицца не найдена' });
    }

    const { name, description, price, image, category, ingredients, available, popular, sizes } = req.body;

    if (name) pizza.name = name;
    if (description) pizza.description = description;
    if (price) pizza.price = price;
    if (image) pizza.image = image;
    if (category) pizza.category = category;
    if (ingredients) pizza.ingredients = ingredients;
    if (sizes) {
      pizza.sizes = sizes;
      // Синхронизируем price с ценой первого размера (S)
      pizza.price = sizes[0]?.price || price;
    }
    if (available !== undefined) pizza.available = available;
    if (popular !== undefined) pizza.popular = popular;

    pizza.updatedAt = new Date().toISOString();
    await db.write();

    res.json({ message: 'Пицца обновлена', pizza });
  } catch (err) {
    console.error('❌ Ошибка обновления пиццы:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// Удалить пиццу
app.delete('/api/pizzas/:id', async (req, res) => {
  try {
    const index = db.data.pizzas.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Пицца не найдена' });
    }

    db.data.pizzas.splice(index, 1);
    await db.write();

    res.json({ message: 'Пицца удалена' });
  } catch (err) {
    console.error('❌ Ошибка удаления пиццы:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// ============ API для НАСТРОЕК ============

app.get('/api/settings', (req, res) => {
  res.json(db.data.settings);
});

app.put('/api/settings', async (req, res) => {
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

// ============ TELEGRAM API ============

// SEC-001: Токены Telegram берутся ТОЛЬКО из .env (безопасно)
function getTelegramToken() {
  return process.env.TELEGRAM_BOT_TOKEN || null;
}

function getTelegramChatId() {
  return process.env.TELEGRAM_CHAT_ID || null;
}

function isTelegramEnabled() {
  // Включаем только если задано в .env
  return process.env.TELEGRAM_ENABLED === 'true' && process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID;
}

// Проверка подключения к Telegram
app.get('/api/telegram/check', async (req, res) => {
  try {
    const { token } = req.query;
    const botToken = token || getTelegramToken();

    if (!botToken) {
      return res.json({ success: false, error: 'Токен бота не указан' });
    }

    const result = await checkTelegramConnection(botToken);
    res.json(result);
  } catch (err) {
    console.error('❌ Ошибка проверки Telegram:', err);
    res.status(500).json({ success: false, error: 'Ошибка проверки подключения' });
  }
});

// Тестовое сообщение
app.post('/api/telegram/test', async (req, res) => {
  try {
    const { token, chatId } = req.body;
    const botToken = token || getTelegramToken();
    const targetChatId = chatId || getTelegramChatId();

    if (!botToken || !targetChatId) {
      return res.json({ success: false, error: 'Токен бота или chat_id не указаны' });
    }

    const result = await sendTestMessage(botToken, targetChatId);
    res.json(result);
  } catch (err) {
    console.error('❌ Ошибка отправки тестового сообщения:', err);
    res.status(500).json({ success: false, error: 'Ошибка отправки сообщения' });
  }
});

// ============ СТАТИСТИКА ============

app.get('/api/stats', (req, res) => {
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

// ============ МОНИТОРИНГ ============

app.get('/api/monitor', (req, res) => {
  const stats = getOrderStats(db.data.orders);
  const dbSize = getDbSize();

  res.json({
    ...metricsCache,
    dbSize,
    orderStats: stats
  });
});

// Раздача корневых файлов проекта (menu-weights.html и др.) - ПОСЛЕ всех API маршрутов
const rootPath = join(__dirname, '..');
app.use(express.static(rootPath));

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🍕 Сервер пиццерии запущен на http://localhost:${PORT}`);
  console.log(`📊 Админ-панель: http://localhost:${PORT}/admin`);
  console.log(`🔍 Мониторинг: http://localhost:${PORT}/api/monitor`);
  console.log(`🍕 Меню с граммовками: http://localhost:${PORT}/menu-weights.html`);
});
