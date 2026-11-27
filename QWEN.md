# 🍕 PizzaDelivery — Контекст проекта

**Полноценная система заказа и управления пиццерией** с клиентским React-приложением, backend на Express и админ-панелью.

---

## 📋 Обзор проекта

| Параметр | Значение |
|----------|----------|
| **Тип** | Full-stack веб-приложение |
| **Frontend** | React 18 + Vite + Bootstrap 5 |
| **Backend** | Node.js + Express + LowDB (JSON) |
| **Порты** | Frontend: 3000, Backend: 3001 |
| **Node** | >=18.0.0, npm >=9.0.0 |

### Основные возможности

**Для клиентов:**
- Просмотр меню с фильтрами по категориям
- Выбор размера пиццы (S/M/L)
- Корзина с сохранением в localStorage
- Оформление заказа с доставкой или самовывозом
- Оплата картой или наличными

**Для администраторов:**
- Дашборд со статистикой заказов и выручки
- Управление статусами заказов (новый → в приготовлении → доставка → готов)
- Редактирование меню (добавление, изменение цен, ингредиентов)
- Настройки доставки и времени работы

---

## 🚀 Запуск и разработка

### Установка зависимостей

```bash
npm install
```

### Запуск в режиме разработки

```bash
# Frontend (порт 3000)
npm run dev

# Backend (порт 3001) — в отдельном терминале
npm run server:dev
# или
cd server && npm start
```

### Сборка для продакшена

```bash
npm run build
```

### Проверка кода

```bash
npm run lint           # ESLint проверка
npm run lint:fix       # Авто-исправление
```

### Docker

```bash
docker-compose up --build
```

---

## 📁 Структура проекта

```
pizza-delivery/
├── src/                    # Клиентское приложение (React)
│   ├── components/         # React компоненты
│   │   ├── Header.jsx
│   │   ├── Hero.jsx
│   │   ├── Features.jsx
│   │   ├── Menu.jsx
│   │   ├── Cart.jsx
│   │   └── Footer.jsx
│   ├── data/               # Данные (меню по умолчанию)
│   ├── styles/             # Стили
│   ├── tests/              # Тесты
│   ├── App.jsx             # Главный компонент
│   └── main.jsx            # Точка входа
├── server/                 # Backend сервер
│   ├── admin/              # Админ-панель (HTML/CSS/JS)
│   │   ├── css/
│   │   ├── js/
│   │   └── index.html
│   ├── index.js            # Сервер Express (API)
│   ├── db.json             # База данных (JSON)
│   ├── monitor.js          # Мониторинг и метрики
│   └── package.json
├── .github/workflows/      # CI/CD пайплайны
│   ├── risk-policy-gate.yml
│   ├── code-review-agent.yml
│   ├── browser-harness.yml
│   └── test.yml
├── scripts/                # Скрипты для Code Factory
│   ├── risk-tier-check.js
│   └── weekly-metrics.js
├── .env                    # Переменные окружения (не коммитить!)
├── .env.example            # Пример .env
├── .eslintrc.cjs           # Конфиг ESLint
├── docker-compose.yml      # Docker конфигурация
├── Dockerfile
├── package.json
├── vite.config.js
└── README.md
```

---

## 🔌 API Endpoints

### Заказы (`/api/orders`)

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/orders` | Получить все заказы |
| GET | `/api/orders?status=new` | Фильтр по статусу |
| GET | `/api/orders/:id` | Получить один заказ |
| POST | `/api/orders` | Создать заказ |
| PATCH | `/api/orders/:id/status` | Обновить статус |
| DELETE | `/api/orders/:id` | Удалить заказ |

### Меню (`/api/pizzas`)

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/pizzas` | Получить все пиццы |
| GET | `/api/pizzas?category=мясные` | Фильтр по категории |
| GET | `/api/pizzas/:id` | Получить одну пиццу |
| POST | `/api/pizzas` | Добавить пиццу |
| PUT | `/api/pizzas/:id` | Обновить пиццу |
| DELETE | `/api/pizzas/:id` | Удалить пиццу |

### Настройки (`/api/settings`)

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/settings` | Получить настройки |
| PUT | `/api/settings` | Обновить настройки |

### Статистика

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/stats` | Статистика по заказам |
| GET | `/api/monitor` | Мониторинг и метрики |

---

## 🔧 Переменные окружения

### `.env` (разработка)

```env
VITE_API_URL=http://localhost:3001/api
```

### Для Telegram-уведомлений (будущая функция)

```env
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
```

---

## 🏗 Code Factory — AI-агенты

Проект настроен для автоматической работы AI-агентов с верифицируемыми доказательствами.

### Workflow

1. **Risk Policy Gate** — проверка перед мержем (линтер, сборка, тесты)
2. **Code Review Agent** — автоматический code review с комментариями
3. **Browser Evidence Harness** — UI тесты со скриншотами
4. **Remediation Agent** — авто-исправление ошибок

### Уровни риска

| Уровень | Файлы | Review | Мерж |
|---------|-------|--------|------|
| 🔴 **Critical** | `server/index.js`, `src/App.jsx`, `.github/workflows/` | Ручное | После approval |
| 🟡 **Medium** | `src/components/`, `server/admin/` | Авто | После CI |
| 🟢 **Low** | `*.md`, `*.css`, `server/db.json` | Авто | Авто |

### Команды Code Factory

```bash
npm run build:ci              # CI сборка (lint + build)
npm run harness:ui:pre-pr     # Pre-PR проверка UI
npm run harness:risk-tier     # Проверка уровня риска
npm run harness:weekly-metrics # Метрики качества
```

---

## 🧪 Тестирование

### Текущее покрытие: ~15%
### Цель: 70%

```bash
npm test              # Запуск тестов
npm run test:watch    # Тесты в режиме наблюдения
```

### Структура тестов

```
src/tests/
├── setup.js          # Настройка тестового окружения
└── *.test.jsx        # Тесты компонентов
```

---

## 📊 Состояние проекта

| Компонент | Статус |
|-----------|--------|
| Frontend | ✅ Готов |
| Backend | ✅ Готов |
| База данных | ✅ Работает (LowDB) |
| Админ-панель | ✅ Готова |
| Аналитика | ✅ Готово |
| Мониторинг | ✅ Готово |
| ESLint | ✅ Настроен |
| Code Factory | ✅ Настроена |
| Docker | ✅ Готов |
| Тесты | ⚠️ Низкое покрытие |

---

## 📝 Известные проблемы

| Проблема | Приоритет | Решение |
|----------|-----------|---------|
| Низкое покрытие тестами | Средний | Добавить тесты |
| JSON БД (не для продакшена) | Низкий | Перейти на PostgreSQL |
| Нет реального деплоя | Средний | Развернуть на VPS |

---

## 🎯 План развития

### Ближайшие задачи

1. **Telegram-бот для уведомлений** — отправка заказов в Telegram
2. **Улучшение тестов** — покрытие до 70%
3. **PostgreSQL** — замена JSON БД на полноценную СУБД
4. **Деплой на VPS** — Ubuntu + Node.js + PM2 + Nginx + SSL

### Идеи на будущее

- SMS уведомления (Twilio / SMS.ru)
- Email рассылки (SendGrid / Mailgun)
- Онлайн оплата (Stripe / CloudPayments)
- Мобильное приложение (React Native)
- Система лояльности (бонусы, скидки)
- Трекинг заказа (карта с курьером)

---

## 📞 Полезные ссылки

- **Сайт для заказов:** http://localhost:3000
- **Админ-панель:** http://localhost:3001/admin
- **Мониторинг:** http://localhost:3001/api/monitor
- **Меню с граммовками:** http://localhost:3001/menu-weights.html

---

## 🛠 Чек-лист перед запуском

```
□ npm install (если клонировали заново)
□ Скопировать .env.example → .env
□ Заполнить .env (VITE_API_URL)
□ npm run dev (frontend)
□ cd server && npm start (backend)
□ Проверить http://localhost:3000
□ Проверить http://localhost:3001/api/pizzas
```

---

## 📋 Процесс спринтов

### Завершение спринта — ОБЯЗАТЕЛЬНАЯ ПРОВЕРКА:

```
□ 1. npm run build:ci — успешно (0 errors)
□ 2. Git commit + push — успешно
□ 3. ОТКРЫТЬ БРАУЗЕР ← ВАЖНО!
□ 4. Проверить страницы:
   - http://localhost:3000 (клиент)
   - http://localhost:3001/admin (админка)
   - http://localhost:3001/admin/monitoring.html (мониторинг)
□ 5. Открыть консоль (F12) → Console
□ 6. Нет красных ошибок ✅
□ 7. Только потом → СПРИНТ ЗАВЕРШЁН
```

**⚠️ Не забывай проверять консоль браузера после пуша!**

См. [`SPRINT_CHECKLIST.md`](./SPRINT_CHECKLIST.md) для деталей.

---

**Версия:** 1.0.0
**Последнее обновление:** 2026-03-12
**Статус:** Production Ready (с оговорками)
