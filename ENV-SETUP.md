# 🔐 Настройка Telegram через .env файл

## 📋 Что сделано

### 1. Установлен пакет `dotenv`
```bash
npm install dotenv
```

### 2. Создан файл `.env`
Расположение: `C:\Users\SummerMan\pizza-delivery\.env`

### 3. Обновлён код
- `server/index.js` — читает токен из `.env` (приоритет) или БД
- `server/telegram.js` — использует переменные окружения
- Добавлены helper-функции: `getTelegramToken()`, `getTelegramChatId()`, `isTelegramEnabled()`

---

## 🔑 Как настроить

### Шаг 1: Откройте `.env` файл

Файл: `C:\Users\SummerMan\pizza-delivery\.env`

```env
TELEGRAM_BOT_TOKEN=ваш_новый_токен_здесь
TELEGRAM_CHAT_ID=6685698753
TELEGRAM_ENABLED=true
```

### Шаг 2: Вставьте новый токен

1. Откройте Telegram
2. Найдите **@BotFather**
3. Отправьте `/token` (или `/newbot` для нового бота)
4. Выберите бота **@WBOfertabot**
5. BotFather выдаст новый токен (пример формата):
   ```
   1234567890:ABCdefGHIjklMNOpqrsTUVwxyz123456
   ```
6. Скопируйте токен
7. Вставьте в `.env` вместо `your_bot_token_here`

**Пример (НЕ используйте этот токен!):**
```env
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_CHAT_ID=your_chat_id_here
TELEGRAM_ENABLED=true
```

### Шаг 3: Сохраните файл

Просто сохраните `.env` (Ctrl+S)

### Шаг 4: Перезапустите сервер

```bash
# Остановите сервер (Ctrl+C)
# Запустите заново
cd C:\Users\SummerMan\pizza-delivery\server
npm start
```

Или просто перезапустите процесс сервера.

---

## ✅ Проверка работы

### 1. Проверьте, что сервер видит токен

Откройте в браузере:
```
http://localhost:3001/api/telegram/check
```

Должно вернуться:
```json
{
  "success": true,
  "botInfo": {
    "username": "WBOfertabot",
    "firstName": "...",
    "id": 123456789
  }
}
```

### 2. Отправьте тестовое сообщение

```
http://localhost:3001/api/telegram/test
```

Или через админ-панель:
1. http://localhost:3001/admin
2. Настройки → Telegram-уведомления
3. Нажмите **"Проверить подключение"**

### 3. Оформите тестовый заказ

1. Откройте http://localhost:3000
2. Добавьте пиццу в корзину
3. Оформите заказ
4. Проверьте Telegram — должно прийти уведомление

---

## 🔐 Безопасность

### ✅ .env добавлен в .gitignore

```gitignore
# .gitignore
.env
server/db.json
```

**Файл `.env` никогда не попадёт в Git!**

### 📁 Где хранится токен

| Файл | В Git? | Приоритет |
|------|--------|-----------|
| `.env` | ❌ Нет | ✅ Высокий |
| `server/db.json` | ❌ Нет | ⚠️ Низкий |

**Приоритет:** `.env` > `db.json`

---

## 🚀 Для продакшена

### 1. Создайте `.env.production`

```env
NODE_ENV=production
VITE_API_URL=https://api.yourdomain.com
TELEGRAM_BOT_TOKEN=your_production_token_here
TELEGRAM_CHAT_ID=your_chat_id_here
TELEGRAM_ENABLED=true
```

### 2. Настройте сервер

```bash
# На VPS добавьте переменные окружения
export TELEGRAM_BOT_TOKEN="your_token"
export TELEGRAM_CHAT_ID="123456789"
export TELEGRAM_ENABLED="true"

# Или используйте .env файл
```

### 3. Используйте PM2

```bash
pm2 start server/index.js --name pizza-api
pm2 save
pm2 startup
```

---

## ❓ Troubleshooting

### ⚠️ "Токен не найден"

**Проверьте:**
1. Файл `.env` существует?
2. Токен вставлен без кавычек и пробелов?
3. Сервер перезапущен после изменения `.env`?

```bash
# Проверка в коде
console.log('Token:', process.env.TELEGRAM_BOT_TOKEN);
```

### ⚠️ "Неверный токен"

1. Токен скопирован полностью?
2. Нет лишних символов?
3. Бот активен (напишите ему `/start`)?

### ⚠️ "Сообщение не приходит"

1. Проверьте `TELEGRAM_CHAT_ID`
2. Бот добавлен в чат (если это группа)?
3. Менеджер запустил бота (`/start`)?

---

## 📊 Архитектура

```
┌─────────────────────────────────────────┐
│           .env файл                     │
│  TELEGRAM_BOT_TOKEN=xxx                 │
│  TELEGRAM_CHAT_ID=123                   │
│  TELEGRAM_ENABLED=true                  │
└─────────────────┬───────────────────────┘
                  │ (приоритет)
                  ↓
┌─────────────────────────────────────────┐
│        server/index.js                  │
│  dotenv.config()                        │
│  process.env.TELEGRAM_BOT_TOKEN         │
└─────────────────┬───────────────────────┘
                  │
                  ↓
┌─────────────────────────────────────────┐
│       server/telegram.js                │
│  sendOrderNotification()                │
│  → Telegram API                         │
└─────────────────────────────────────────┘
```

---

## 📞 Чек-лист настройки

```
□ Получить новый токен: @BotFather → /token
□ Вставить токен в .env
□ Проверить TELEGRAM_CHAT_ID
□ Установить TELEGRAM_ENABLED=true
□ Перезапустить сервер
□ Проверить: http://localhost:3001/api/telegram/check
□ Отправить тест: http://localhost:3001/api/telegram/test
□ Оформить тестовый заказ
```

---

**Готово!** 🎉

Теперь токен хранится безопасно в `.env` и не попадёт в Git.

*Последнее обновление: 2026-03-08*
