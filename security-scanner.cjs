#!/usr/bin/env node
/**
 * Security Scanner для проекта PizzaDelivery
 * Проверяет файлы на наличие токенов, секретов и чувствительных данных
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Паттерны для поиска
const PATTERNS = [
  {
    name: 'Telegram Bot Token',
    regex: /\b\d{8,10}:[A-Za-z0-9_-]{30,50}\b/,
    severity: 'CRITICAL'
  },
  {
    name: 'Telegram Token in .env format',
    regex: /TELEGRAM_BOT_TOKEN\s*=\s*[A-Za-z0-9_-]{20,}/,
    severity: 'CRITICAL'
  },
  {
    name: 'Telegram Token in JSON',
    regex: /"telegramBotToken"\s*:\s*"[A-Za-z0-9_-]{20,}"/,
    severity: 'CRITICAL'
  },
  {
    name: 'API Key',
    regex: /api[_-]?key\s*[=:]\s*["']?[A-Za-z0-9_-]{20,}/i,
    severity: 'HIGH'
  },
  {
    name: 'Secret',
    regex: /secret\s*[=:]\s*["']?[A-Za-z0-9_-]{16,}/i,
    severity: 'HIGH'
  },
  {
    name: 'Password',
    regex: /password\s*[=:]\s*["']?[A-Za-z0-9_-]{8,}/i,
    severity: 'MEDIUM'
  }
];

// Файлы для исключения
const EXCLUDE_FILES = [
  '.env.example',
  '.env.local',
  '.env',
  'security-scanner.cjs',
  '.git/hooks/pre-commit',
  'ENV-SETUP.md',
  'TELEGRAM-SETUP.md',
  'SECURITY.md'
];

// Директории для исключения
const EXCLUDE_DIRS = [
  'node_modules',
  'dist',
  'build',
  '.git',
  'test-results',
  'playwright-report'
];

let issuesFound = 0;
let filesScanned = 0;

function shouldExclude(filePath) {
  // Исключаем файлы
  if (EXCLUDE_FILES.some(ex => filePath.includes(ex))) {
    return true;
  }
  
  // Исключаем директории
  if (EXCLUDE_DIRS.some(dir => filePath.includes(dir))) {
    return true;
  }
  
  return false;
}

function scanFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const fileIssues = [];
    
    for (const pattern of PATTERNS) {
      const matches = content.match(pattern.regex);
      if (matches) {
        fileIssues.push({
          pattern: pattern.name,
          severity: pattern.severity,
          match: matches[0].substring(0, 50) + (matches[0].length > 50 ? '...' : ''),
          line: content.substring(0, matches.index).split('\n').length
        });
      }
    }
    
    if (fileIssues.length > 0) {
      issuesFound += fileIssues.length;
      console.log(`\n❌ ${filePath}`);
      for (const issue of fileIssues) {
        console.log(`   [${issue.severity}] ${issue.pattern}`);
        console.log(`   Строка ${issue.line}: ${issue.match}`);
      }
    }
    
    filesScanned++;
  } catch (err) {
    // Пропускаем бинарные файлы
  }
}

function scanDirectory(dirPath) {
  const files = fs.readdirSync(dirPath);
  
  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const stat = fs.statSync(filePath);
    
    if (shouldExclude(filePath)) {
      continue;
    }
    
    if (stat.isDirectory()) {
      scanDirectory(filePath);
    } else if (stat.isFile()) {
      scanFile(filePath);
    }
  }
}

function checkGitHistory() {
  console.log('\n📜 Проверка Git истории на наличие ТЕКУЩЕГО токена...');
  
  try {
    // Проверяем только текущий токен из .env
    const envPath = path.join(__dirname, '.env');
    let currentToken = null;
    
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, 'utf8');
      const match = envContent.match(/TELEGRAM_BOT_TOKEN\s*=\s*([A-Za-z0-9_-]+)/);
      if (match && match[1].length > 20) {
        currentToken = match[1];
      }
    }
    
    if (!currentToken) {
      console.log('   ℹ️  TELEGRAM_BOT_TOKEN не найден в .env');
      return;
    }
    
    // Ищем только текущий токен в истории
    const result = execSync('git log --all -p', { encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 });
    const tokenPattern = new RegExp(currentToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    
    if (tokenPattern.test(result)) {
      console.log(`\n⚠️  ВНИМАНИЕ: ТЕКУЩИЙ токен найден в Git истории!`);
      console.log('   Срочно отзовите токен через @BotFather (/revoke)');
      console.log('   Используйте git filter-branch для очистки истории.');
      issuesFound++;
    } else {
      console.log('   ✅ Текущий токен НЕ найден в истории Git');
    }
  } catch (err) {
    console.log('   Не удалось проверить Git историю');
  }
}

function checkGitignore() {
  console.log('\n📋 Проверка .gitignore...');
  
  const gitignorePath = path.join(__dirname, '.gitignore');
  if (!fs.existsSync(gitignorePath)) {
    console.log('   ⚠️  .gitignore не найден!');
    return;
  }
  
  const gitignore = fs.readFileSync(gitignorePath, 'utf8');
  
  const requiredIgnores = ['.env', 'db.json', 'node_modules'];
  for (const ignore of requiredIgnores) {
    if (gitignore.includes(ignore)) {
      console.log(`   ✅ ${ignore} в .gitignore`);
    } else {
      console.log(`   ❌ ${ignore} НЕ в .gitignore`);
    }
  }
}

// Запуск сканера
console.log('🔒 Security Scanner для PizzaDelivery');
console.log('=' .repeat(50));
console.log(`Дата: ${new Date().toISOString().split('T')[0]}`);
console.log('');

scanDirectory(path.join(__dirname));
checkGitHistory();
checkGitignore();

console.log('');
console.log('=' .repeat(50));
console.log(`📊 Результаты:`);
console.log(`   Файлов проверено: ${filesScanned}`);
console.log(`   Проблем найдено: ${issuesFound}`);
console.log('');

if (issuesFound > 0) {
  console.log('❌ НАЙДЕНЫ УЯЗВИМОСТИ БЕЗОПАСНОСТИ');
  console.log('');
  console.log('Рекомендации:');
  console.log('1. Удалите токены из файлов');
  console.log('2. Переместите токены в .env');
  console.log('3. Добавьте файлы в .gitignore');
  console.log('4. Очистите Git историю если токены были закоммичены');
  console.log('');
  process.exit(1);
} else {
  console.log('✅ Уязвимостей не найдено');
  process.exit(0);
}
