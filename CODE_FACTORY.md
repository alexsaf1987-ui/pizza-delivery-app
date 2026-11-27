# 🏭 Code Factory — PizzaDelivery

Настройка репозитория для автоматической работы AI-агентов с машинно-верифицируемыми доказательствами.

---

## 📋 Содержание

- [Архитектура](#архитектура)
- [Workflow](#workflow)
- [Уровни риска](#уровни-риска)
- [Быстрый старт](#быстрый-старт)
- [Команды](#команды)

---

## 🏗 Архитектура

```
┌─────────────────────────────────────────────────┐
│              Code Factory                       │
├─────────────────────────────────────────────────┤
│  1. AI Agent пишет код                          │
│  2. Risk Policy Gate проверяет                  │
│  3. Code Review Agent ревьюит                   │
│  4. Browser Harness тестирует UI                │
│  5. Remediation Agent исправляет                │
│  6. Auto-merge при успехе                       │
└─────────────────────────────────────────────────┘
```

---

## 🔄 Workflow

### 1. Risk Policy Gate (`.github/workflows/risk-policy-gate.yml`)

**Запускается ПЕРВЫМ**, блокирует мерж до прохождения:

```yaml
on: pull_request

jobs:
  risk-policy-gate:
    # Проверки:
    # - Линтер
    # - Сборка
    # - Тесты
    # - Control-plane файлы
    # - Docs drift
```

---

### 2. Code Review Agent (`.github/workflows/code-review-agent.yml`)

Автоматический code review с комментариями в PR:

```yaml
on: pull_request

jobs:
  auto-review:
    # - Анализ изменений
    # - Генерация отчёта
    # - Публикация комментария
    
  remediation:
    # - Авто-исправление ошибок
    # - Commit & push fixes
```

---

### 3. Browser Evidence Harness (`.github/workflows/browser-harness.yml`)

Проверка UI изменений с доказательствами:

```yaml
on: pull_request (src/**, *.jsx, *.html)

jobs:
  ui-evidence:
    # - Запуск сервера
    # - Playwright тесты
    # - Скриншоты
    # - Report
```

---

## 🎯 Уровни риска

| Уровень | Файлы | Review | Мерж |
|---------|-------|--------|------|
| 🔴 **Critical** | `server/index.js`, `src/App.jsx`, `.github/workflows/` | Ручное | После approval |
| 🟡 **Medium** | `src/components/`, `server/admin/` | Авто | После CI |
| 🟢 **Low** | `*.md`, `*.css`, `server/db.json` | Авто | Авто |

---

## 🚀 Быстрый старт

### 1. Клонирование

```bash
git clone <repo-url>
cd pizza-delivery
npm install
```

### 2. Настройка husky

```bash
npm run prepare
```

### 3. Запуск разработки

```bash
npm run dev
```

---

## 📟 Команды

### Разработка

```bash
npm run dev              # Frontend + Backend
npm run lint             # Проверка кода
npm run lint:fix         # Авто-исправление
npm test                 # Тесты
npm run build            # Продакшен сборка
```

### Code Factory

```bash
npm run build:ci         # CI сборка
npm run harness:ui:pre-pr # Pre-PR проверка UI
npm run harness:risk-tier # Проверка уровня риска
npm run harness:weekly-metrics # Метрики
```

---

## 📊 Метрики (SLO)

| Метрика | Цель | Статус |
|---------|------|--------|
| Время до мержа | < 24 ч | ✅ |
| Авто-мерж | > 80% | ✅ |
| Покрытие тестами | > 70% | ✅ |
| Ошибки lint | 0 | ✅ |

---

## 🤖 AI Agent Instructions

См. [`.qwen/instructions.md`](.qwen/instructions.md)

---

## 📁 Структура

```
pizza-delivery/
├── .github/
│   └── workflows/
│       ├── risk-policy-gate.yml    # Pre-flight gate
│       ├── code-review-agent.yml   # Auto review
│       └── browser-harness.yml     # UI evidence
├── .qwen/
│   └── instructions.md             # AI agent rules
├── .husky/
│   └── pre-commit                  # Pre-commit hook
├── scripts/
│   ├── risk-tier-check.js          # Risk check
│   └── weekly-metrics.js           # Metrics
├── src/                            # Frontend
├── server/                         # Backend
└── package.json
```

---

## 🔧 Настройка GitHub Secrets

Для работы remediation agent:

```bash
# Settings → Secrets and variables → Actions
# Добавить:
GITHUB_TOKEN: (автоматически)
```

---

## 📈 Мониторинг

### Dashboard

Откройте **Actions** в GitHub для просмотра:
- Статус workflow
- История запусков
- Артефакты (скриншоты, отчёты)

### Метрики

```bash
# Еженедельный отчёт
npm run harness:weekly-metrics

# Проверка риска
npm run harness:risk-tier
```

---

## 🎯 Best Practices

### ✅ Делать:
- Проверять текущий HEAD SHA
- Ждать завершения review check run
- Перезапускать проверки после push
- Обновлять документацию

### ❌ Не делать:
- Не коммитить `.env` файлы
- Не обходить policy gates
- Не мержить без passing CI
- Не игнорировать security warnings

---

## 📞 Поддержка

Вопросы? Создайте issue с лейблом `question`.

---

**Версия:** 1.0  
**Обновлено:** 2026-03-07  
**Статус:** Production Ready
