---
name: 🔄 CI/CD Pipeline для тестов
description: Добавить автоматический запуск тестов при commit/push
title: "[CI/CD] Настроить GitHub Actions для тестов"
labels: ["enhancement", "ci/cd", "priority-medium"]
---

## Задача
Автоматизировать запуск юнит-тестов при каждом commit/push в репозиторий.

## Требования
- [ ] Создать `.github/workflows/test.yml`
- [ ] Настроить запуск тестов на GitHub Actions
- [ ] Добавить проверку coverage threshold (минимум 80%)
- [ ] Настроить отчёт о покрытии в PR

## Пример workflow

```yaml
name: Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm run test
      
      - name: Upload coverage
        uses: actions/upload-artifact@v4
        with:
          name: coverage-report
          path: coverage/
```

## Критерии приёмки
- ✅ Тесты запускаются автоматически при push
- ✅ Результаты тестов отображаются в PR
- ✅ При падении тестов merge блокируется

## Ссылки
- [Vitest GitHub Actions](https://vitest.dev/guide/features.html#github-actions-ci)
- [GitHub Actions Docs](https://docs.github.com/en/actions)
