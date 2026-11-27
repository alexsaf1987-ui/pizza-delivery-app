# 🛡 Git Workflow — Защита от поломок

## Проблема
> "Делаем review код, потом запускаем исправления и ломаем сайт"

## 🔧 Pre-commit хук

**Автоматическая проверка перед каждым коммитом:**

```
✅ ESLint — находит ошибки в коде
✅ Сборка — проверяет что код компилируется
✅ Критичные файлы — предупреждает об изменениях
✅ Console.log — напоминает удалить отладочные логи
```

**Работает на Windows, macOS, Linux!**

---

## Решение — Правильный Workflow

### 1️⃣ Никогда не работай в `main`/master

```bash
# ❌ ПЛОХО: Изменения напрямую в main
git checkout main
# ... правим файлы ...
git commit -m "fix: analytics"
git push

# ✅ ХОРОШО: Ветка для каждого изменения
git checkout -b fix/analytics-revenue main
# ... правим файлы ...
git commit -m "fix: analytics revenue calculation"
git push -u origin fix/analytics-revenue
```

### 2️⃣ Pre-commit хук — автоматическая проверка

**Уже настроен!** Запускается автоматически при `git commit`:

```bash
git commit -m "fix: analytics"
# 🚀 Автоматически запустит (через Node.js):
# ✅ ESLint проверку
# ✅ Сборку (build)
# ✅ Проверку на console.log
# ✅ Проверку критичных файлов
```

**Если проверка не прошла:**
```
❌ ESLint не пройден
Запустите 'npm run lint:fix' для авто-исправления
```

**Решение:**
```bash
npm run lint:fix  # Авто-исправление
git add .         # Добавить исправления
git commit -m "..."  # Повторить коммит
```

**Пример работы хука:**
```
═══════════════════════════════════════
🔍 PRE-COMMIT CHECK
═══════════════════════════════════════

📋 Проверка ESLint...
✅ ESLint пройден

🔨 Проверка сборки...
✅ Сборка успешна

🎯 Проверка уровня риска...
⚠️  Изменены критичные файлы:
   src/App.jsx
Требуется ручное ревью!

🔍 Проверка на console.log...
✅ Console.log не найден

═══════════════════════════════════════
✅ PRE-COMMIT ПРОВЕРКИ ПРОЙДЕНЫ
═══════════════════════════════════════
```

### 3️⃣ Ручная проверка перед коммитом

```bash
# Полная проверка локально
npm run build:ci

# То же самое что:
npm run lint && npm run build
```

### 4️⃣ Создание Pull Request

```bash
# 1. Запушить ветку
git push -u origin fix/analytics-revenue

# 2. Создать PR на GitHub
# Перейти на https://github.com/your-repo/pulls
# Click "New Pull Request"
# Base: main, Compare: fix/analytics-revenue

# 3. GitHub Actions автоматически запустит:
#    🚦 Risk Policy Gate
#    - ESLint
#    - Build
#    - Tests
#    - Проверка критичных файлов
#    - Проверка размера PR
```

### 5️⃣ Code Review

**Уровни риска файлов:**

| Файл | Уровень | Review | Мерж |
|------|---------|--------|------|
| `server/index.js`, `src/App.jsx`, `.github/workflows/` | 🔴 Critical | **Ручное** | После approval |
| `src/components/`, `server/admin/` | 🟡 Medium | Авто | После CI |
| `*.md`, `*.css`, `server/db.json` | 🟢 Low | Авто | Авто |

### 6️⃣ Мерж и деплой

```bash
# После approval на GitHub:
# Click "Merge pull request"
# Click "Delete branch" (опционально)

# Обновить main локально:
git checkout main
git pull origin main
```

---

## 📋 Чек-лист перед коммитом

```
□ Ветка создана от main (не работаю в main!)
□ npm run lint:fix (авто-исправление ошибок)
□ npm run build:ci (полная проверка)
□ Проверил что нет console.log в коде
□ Критичные файлы (server/index.js, src/App.jsx) — готов к ручному review
```

---

## 🚀 Быстрые команды

```bash
# Создать новую ветку
git checkout -b feature/name main

# Полная проверка
npm run build:ci

# Авто-исправление ошибок
npm run lint:fix

# Запустить pre-commit вручную
./.husky/pre-commit

# Проверка уровня риска файлов
npm run harness:risk-tier
```

---

## 🆘 Если что-то пошло не так

### "Сломал main"

```bash
# 1. Найти последний хороший коммит
git log --oneline -10

# 2. Откатить (осторожно!)
git revert HEAD  # Отменяет последний коммит
git push

# ИЛИ (если никто ещё не забрал изменения)
git reset --hard HEAD~1
git push --force
```

### "Pre-commit не проходит"

```bash
# Посмотреть что именно не так
npm run lint

# Авто-исправление
npm run lint:fix

# Если проблема со сборкой
npm run build
# Читать ошибки, исправлять

# Повторить коммит
git add .
git commit -m "..."
```

### "Забыл закоммитить, уже сделал push"

```bash
# Добавить исправления
git add .
git commit -m "fix: исправления"

# Запушить в ту же ветку
git push

# PR обновится автоматически
```

---

## 📊 Визуальная схема

```
┌─────────────────────────────────────────────────────────────┐
│                    ПРАВИЛЬНЫЙ WORKFLOW                       │
└─────────────────────────────────────────────────────────────┘

1. git checkout -b fix/analytics main     # Ветка от main
         │
2. # ... делаем изменения ...
         │
3. npm run lint:fix                       # Авто-исправление
         │
4. npm run build:ci                       # Проверка
         │
5. git add . && git commit -m "fix: ..."  # Pre-commit запустится!
         │
         ├─❌ Ошибка → Исправить → Повторить
         │
         └─✅ Успех → git push
                  │
6.                Создать PR на GitHub
                  │
7.                GitHub Actions:
                  ├─ ESLint ✅
                  ├─ Build ✅
                  ├─ Tests ✅
                  └─ Risk Check ✅
                  │
8.                Code Review (для 🔴 Critical)
                  │
9.                Merge → Deploy


┌─────────────────────────────────────────────────────────────┐
│                    НЕПРАВИЛЬНЫЙ WORKFLOW                     │
└─────────────────────────────────────────────────────────────┘

1. git checkout main
2. # ... правим файлы ...
3. git commit -m "fix"
4. git push
   │
   └─❌ ЛОМАЕМ MAIN → Сайт упал!
```

---

## 🎯 Главное правило

> **Никогда не работай напрямую в `main`!**
> 
> Ветка → Проверка → PR → Review → Мерж

---

**Версия:** 1.0.0  
**Обновлено:** 2026-03-11
