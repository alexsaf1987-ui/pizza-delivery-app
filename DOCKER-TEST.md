# 🐳 Тестирование в Docker (изолированная среда)

Docker создаёт изолированный контейнер с ограничениями ресурсов — как настоящий VPS.

## 📦 Запуск проекта в Docker

### 1. Установка Docker
Скачай и установи: https://www.docker.com/products/docker-desktop

### 2. Сборка и запуск
```bash
cd C:\Users\SummerMan\pizza-delivery

# Сборка образа и запуск
docker-compose up --build -d

# Просмотр логов
docker-compose logs -f

# Остановка
docker-compose down
```

### 3. Проверка работы
- API: http://localhost:3001/api/stats
- Админка: http://localhost:3001/admin
- Аналитика: http://localhost:3001/admin/analytics.html
- Мониторинг: http://localhost:3001/admin/monitoring.html

---

## 🔧 Тестирование с разными лимитами

### Изменение конфигурации

Открой `docker-compose.yml` и измени лимиты:

```yaml
deploy:
  resources:
    limits:
      cpus: '1.0'      # 1 ядро CPU (попробуй 0.5, 1.0, 2.0)
      memory: 512M     # RAM (попробуй 256M, 512M, 1G, 2G)
```

### Тестовые конфигурации

| Конфигурация | CPU | RAM | Для чего |
|--------------|-----|-----|----------|
| **Минимум** | 0.5 | 256M | До 20 заказов/день |
| **Базовый** | 1.0 | 512M | До 100 заказов/день ✅ |
| **Оптимальный** | 2.0 | 1G | До 300 заказов/день |
| **Максимум** | 4.0 | 2G | До 1000 заказов/день |

### Применение изменений
```bash
# После изменения docker-compose.yml
docker-compose down
docker-compose up --build -d
```

---

## 📊 Мониторинг ресурсов контейнера

### Просмотр использования ресурсов
```bash
# Статистика в реальном времени
docker stats pizza-delivery

# Детальная информация
docker inspect pizza-delivery
```

### Нагрузочное тестирование
```bash
# Запуск теста (создаст 100 заказов)
node load-test.js

# Проверь CPU/RAM в docker stats
```

---

## 🎯 Как определить нужный VPS

1. **Запусти с лимитами "Базовый"** (1 CPU / 512M)
2. **Открой мониторинг**: http://localhost:3001/admin/monitoring.html
3. **Запусти нагрузочный тест**: `node load-test.js`
4. **Смотри метрики**:
   - CPU < 80% ✅ | CPU > 90% ⚠️ нужно больше CPU
   - Память стабильна ✅ | Память растёт ⚠️ нужно больше RAM

5. **Если всё хорошо** → бери VPS с такими же характеристиками
6. **Если плохо** → увеличь лимиты и перепроверь

---

## ⚠️ Проблемы и решения

### Контейнер падает с ошибкой "OOMKilled"
→ Мало RAM. Увеличь до 1G в docker-compose.yml

### API медленно отвечает (>500ms)
→ Мало CPU. Увеличь до 2.0 ядер

### Ошибка "Cannot find module"
→ Пересобери контейнер:
```bash
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

---

## 🚀 Деплой на реальный VPS

Когда определишься с конфигурацией:

```bash
# На VPS с установленным Docker
git clone <твой-репозиторий>
cd pizza-delivery
docker-compose up -d
```

Всё! Проект работает на VPS с теми же лимитами, что ты тестировал.
