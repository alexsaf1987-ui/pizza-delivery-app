# 🍕 PizzaDelivery — Состояние проекта

**Дата:** 2026-03-08  
**Последний коммит:** `2022ee8`

---

## ✅ Что сделано (сегодня)

### Code Review исправления:
- [x] Удалены `console.log` из `src/App.jsx`
- [x] Установлен ESLint + плагины
- [x] Добавлены `isLoading`/`error` состояния в `Cart.jsx`
- [x] Добавлен `isLoading` в `Header.jsx`
- [x] Вынесен `API_URL` в `.env` файл
- [x] Настроен `.eslintrc.cjs`
- [x] Pre-commit hook работает

### Исправления багов:
- [x] Исправлено переключение радио-кнопок (Доставка/Самовывоз)

### Инфраструктура:
- [x] Code Factory настроена (AI-агенты, workflows)
- [x] Risk Policy Gate работает
- [x] Browser Evidence Harness готов

---

## 📊 Текущий статус

| Компонент | Статус | Примечание |
|-----------|--------|------------|
| **Frontend** | ✅ Готов | React + Vite |
| **Backend** | ✅ Готов | Node.js + Express |
| **База данных** | ✅ Работает | LowDB (JSON) |
| **Админ-панель** | ✅ Готова | /admin/ |
| **Аналитика** | ✅ Готово | /admin/analytics.html |
| **Мониторинг** | ✅ Готово | /admin/monitoring.html |
| **Редактор цен** | ✅ Готово | /admin/prices.html |
| **Выбор получения** | ✅ Готово | Доставка/Самовывоз |
| **ESLint** | ✅ Настроен | 7 предупреждений (некритично) |
| **Code Factory** | ✅ Настроена | AI-агенты, workflows |

---

## 🔜 План на следующую разработку

### 1. Telegram-бот для заказов
**Файлы для изменения:**
- `server/index.js` — добавить отправку в Telegram
- `.env` — добавить `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`
- `server/admin/settings.html` — админка для настройки

**Что нужно сделать:**
1. Создать бота через @BotFather
2. Получить токен и chat_id
3. Добавить функцию `sendToTelegram(order)`
4. Вызывать после создания заказа

---

### 2. Улучшение тестов (покрытие до 70%)
**Файлы:**
- `src/tests/*.test.jsx` — добавить тесты
- `server/tests/*.test.js` — тесты API

**Текущее покрытие:** ~15%  
**Цель:** 70%

---

### 3. PostgreSQL вместо JSON
**Файлы для изменения:**
- `server/index.js` — заменить LowDB на pg
- `.env` — добавить `DATABASE_URL`
- `server/db/migrations/` — миграции

**Когда:** При 10,000+ заказов

---

### 4. Деплой на VPS
**Нужно:**
- Арендовать VPS (Ubuntu 22.04, 1 CPU, 1 GB RAM)
- Настроить домен
- Установить Node.js, PM2, Nginx
- Настроить SSL (Let's Encrypt)

**Инструкция:** См. `CODE_FACTORY.md`

---

## 📁 Важные файлы

### Конфигурация:
```
.env                      # Переменные окружения (НЕ коммитить!)
.env.example              # Пример .env
.eslintrc.cjs             # Конфиг ESLint
.gitignore                # Игноры для git
package.json              # Зависимости
```

### Документация:
```
README.md                 # Основная документация
CODE_FACTORY.md           # Code Factory (AI-агенты)
DOCKER-TEST.md            # Docker тестирование
TICKETS.md                # Задачи и тикеты
```

### Критичные файлы (требуют ручного review):
```
server/index.js           # Главный сервер
src/App.jsx               # Главный компонент
.github/workflows/*       # CI/CD
```

---

## 🚀 Команды для разработки

```bash
# Запуск разработки
npm run dev                    # Frontend (порт 3000)
cd server && npm start         # Backend (порт 3001)

# Проверки
npm run lint                   # ESLint проверка
npm run lint:fix               # Авто-исправление
npm run build                  # Продакшен сборка
npm run build:ci               # CI сборка (lint + build)

# Code Factory
npm run harness:risk-tier      # Проверка уровня риска
npm run harness:weekly-metrics # Метрики качества

# Тесты
npm test                       # Запуск тестов
```

---

## 📞 Telegram-бот (следующая задача)

### Что нужно подготовить:
1. **Создать бота:**
   - Найти @BotFather в Telegram
   - Отправить `/newbot`
   - Получить `BOT_TOKEN`

2. **Получить Chat ID:**
   - Найти @userinfobot
   - Узнать свой `CHAT_ID`

3. **Добавить в .env:**
   ```
   TELEGRAM_BOT_TOKEN=your_bot_token_here
   TELEGRAM_CHAT_ID=your_chat_id_here
   ```

### Формат сообщения:
```
🍕 Новый заказ!

📞 Телефон: +7 (999) 123-45-67
👤 Имя: Иван Иванов
🏠 Адрес: ул. Пушкина, д. 10
💰 Сумма: 1299 ₽

Заказ:
- Пепперони (M) - 2 шт.
- Маргарита (L) - 1 шт.
```

---

## 🎯 SLO Метрики

| Метрика | Цель | Факт | Статус |
|---------|------|------|--------|
| Время до мержа | < 24 ч | N/A | ⚪ |
| Авто-мерж | > 80% | N/A | ⚪ |
| Покрытие тестами | > 70% | ~15% | ❌ |
| Lint ошибок | 0 | 0 | ✅ |
| Build ошибок | 0 | 0 | ✅ |

---

## 📝 Чек-лист перед следующим запуском

```
□ npm install (если клонировали заново)
□ Скопировать .env.example → .env
□ Заполнить .env (API_URL, TELEGRAM_*)
□ npm run dev (frontend)
□ cd server && npm start (backend)
□ Проверить http://localhost:3000
□ Проверить http://localhost:3001/api/pizzas
```

---

## 🐛 Известные проблемы

| Проблема | Приоритет | Решение |
|----------|-----------|---------|
| Низкое покрытие тестами | Средний | Добавить тесты |
| JSON БД (не для продакшена) | Низкий | Перейти на PostgreSQL |
| Нет реального деплоя | Средний | Развернуть на VPS |

---

## 💡 Идеи на будущее

1. **SMS уведомления** — Twilio / SMS.ru
2. **Email рассылки** — SendGrid / Mailgun
3. **Онлайн оплата** — Stripe / CloudPayments
4. **Мобильное приложение** — React Native
5. **Система лояльности** — бонусы, скидки
6. **Трекинг заказа** — карта с курьером

---

## 📞 Контакты для деплоя

**VPS провайдеры:**
- Hetzner — €4.50/мес (Германия)
- DigitalOcean — $6/мес (Амстердам)
- Vultr — $6/мес (Варшава)
- hoster.by — 15 BYN/мес (Минск)

**Требования:**
- Ubuntu 22.04
- 1 CPU, 1 GB RAM
- 10 GB SSD
- Домен (опционально)

---

**Готово к продолжению разработки!** 🚀

Следующий шаг: **Telegram-бот для уведомлений о заказах**
