#!/usr/bin/env node
/**
 * Pre-commit hook - автоматическая проверка перед коммитом
 * Работает на Windows, macOS, Linux
 */

import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

// Цвета для вывода
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[0;31m',
  green: '\x1b[0;32m',
  yellow: '\x1b[1;33m',
  cyan: '\x1b[0;36m'
};

function log(color, message) {
  console.log(`${color}${message}${colors.reset}`);
}

function runCommand(command) {
  try {
    execSync(command, { stdio: 'pipe', cwd: rootDir });
    return true;
  } catch (error) {
    return false;
  }
}

function getStagedFiles() {
  try {
    const output = execSync('git diff --cached --name-only --diff-filter=ACM', {
      encoding: 'utf8',
      cwd: rootDir
    });
    return output.trim().split('\n').filter(f => f.length > 0);
  } catch {
    return [];
  }
}

// Получаем список изменённых JS/JSX файлов
const stagedFiles = getStagedFiles();
const jsFiles = stagedFiles.filter(f => 
  /\.(js|jsx)$/.test(f) && 
  !f.includes('server/db.json') && 
  !f.includes('.husky/')
);

// Если нет JS/JSX файлов, пропускаем проверки
if (jsFiles.length === 0) {
  log(colors.green, '✅ Нет JS/JSX файлов для проверки');
  process.exit(0);
}

console.log('═══════════════════════════════════════');
log(colors.cyan, '🔍 PRE-COMMIT CHECK');
console.log('═══════════════════════════════════════');

// Проверка 1: ESLint
console.log('');
log(colors.yellow, '📋 Проверка ESLint...');
const lintResult = runCommand(`npm run lint -- --quiet ${jsFiles.join(' ')}`);
if (lintResult) {
  log(colors.green, '✅ ESLint пройден');
} else {
  log(colors.red, '❌ ESLint не пройден');
  log(colors.yellow, 'Запустите \'npm run lint:fix\' для авто-исправления');
  process.exit(1);
}

// Проверка 2: Сборка
console.log('');
log(colors.yellow, '🔨 Проверка сборки...');
const buildResult = runCommand('npm run build');
if (buildResult) {
  log(colors.green, '✅ Сборка успешна');
} else {
  log(colors.red, '❌ Ошибка сборки');
  process.exit(1);
}

// Проверка 3: Risk tier - критичные файлы
console.log('');
log(colors.yellow, '🎯 Проверка уровня риска...');
const criticalFiles = jsFiles.filter(f => 
  /server\/index\.js/.test(f) || /src\/App\.jsx/.test(f)
);
if (criticalFiles.length > 0) {
  log(colors.yellow, '⚠️  Изменены критичные файлы:');
  criticalFiles.forEach(f => console.log(`   ${f}`));
  log(colors.yellow, 'Требуется ручное ревью!');
} else {
  log(colors.green, '✅ Критичные файлы не изменены');
}

// Проверка 4: Нет console.log в продакшен коде
console.log('');
log(colors.yellow, '🔍 Проверка на console.log...');
let hasConsoleLog = false;
try {
  const diffOutput = execSync(`git diff --cached ${jsFiles.join(' ')}`, {
    encoding: 'utf8',
    cwd: rootDir
  });
  const lines = diffOutput.split('\n');
  const consoleLogLines = lines
    .filter(line => line.startsWith('+') && !line.startsWith('+++'))
    .filter(line => /console\.log/.test(line));
  
  if (consoleLogLines.length > 0) {
    hasConsoleLog = true;
    log(colors.yellow, '⚠️  Найден console.log:');
    consoleLogLines.forEach(line => console.log(`   ${line}`));
    log(colors.yellow, 'Удалите перед коммитом!');
    // Не блокируем, но предупреждаем
  } else {
    log(colors.green, '✅ Console.log не найден');
  }
} catch (error) {
  log(colors.green, '✅ Проверка console.log пропущена');
}

console.log('');
console.log('═══════════════════════════════════════');
log(colors.green, '✅ PRE-COMMIT ПРОВЕРКИ ПРОЙДЕНЫ');
console.log('═══════════════════════════════════════');

process.exit(0);
