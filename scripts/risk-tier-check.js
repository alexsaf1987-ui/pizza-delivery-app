#!/usr/bin/env node
// Risk Tier Check - проверка уровня риска изменений

import { execSync } from 'child_process';
import { readFileSync } from 'fs';

// Уровни риска файлов
const RISK_TIERS = {
  CRITICAL: {
    files: [
      'server/index.js',
      'src/App.jsx',
      '.github/workflows/',
      'package.json',
      'package-lock.json'
    ],
    color: '🔴',
    requiresManualReview: true
  },
  MEDIUM: {
    files: [
      'src/components/',
      'server/admin/',
      'src/data/'
    ],
    color: '🟡',
    requiresManualReview: false
  },
  LOW: {
    files: [
      '*.md',
      '*.css',
      '*.html',
      'server/db.json'
    ],
    color: '🟢',
    requiresManualReview: false
  }
};

function getRiskTier(filePath) {
  for (const [tier, config] of Object.entries(RISK_TIERS)) {
    for (const pattern of config.files) {
      if (pattern.endsWith('/')) {
        if (filePath.startsWith(pattern)) return tier;
      } else if (pattern.endsWith('*')) {
        const base = pattern.replace('*', '');
        if (filePath.endsWith(base)) return tier;
      } else {
        if (filePath === pattern) return tier;
      }
    }
  }
  return 'LOW';
}

function getChangedFiles() {
  try {
    const output = execSync('git diff --name-only HEAD~1', { encoding: 'utf8' });
    return output.trim().split('\n').filter(f => f.length > 0);
  } catch (error) {
    console.error('Ошибка получения списка файлов:', error.message);
    return [];
  }
}

function main() {
  console.log('═══════════════════════════════════════');
  console.log('🎯 RISK TIER CHECK');
  console.log('═══════════════════════════════════════\n');

  const files = getChangedFiles();
  
  if (files.length === 0) {
    console.log('ℹ️  Нет изменённых файлов');
    return;
  }

  const stats = { CRITICAL: 0, MEDIUM: 0, LOW: 0 };
  const requiresManualReview = false;

  console.log('Изменённые файлы:\n');
  
  for (const file of files) {
    const tier = getRiskTier(file);
    const config = RISK_TIERS[tier];
    stats[tier]++;
    
    if (config.requiresManualReview) {
      requiresManualReview = true;
    }
    
    console.log(`  ${config.color} ${file} → ${tier}`);
  }

  console.log('\n═══════════════════════════════════════');
  console.log('📊 СТАТИСТИКА');
  console.log('═══════════════════════════════════════');
  console.log(`  Критичные:  ${stats.CRITICAL}`);
  console.log(`  Средние:    ${stats.MEDIUM}`);
  console.log(`  Низкие:     ${stats.LOW}`);
  console.log(`  Всего:      ${files.length}`);
  
  console.log('\n═══════════════════════════════════════');
  console.log('📋 РЕКОМЕНДАЦИИ');
  console.log('═══════════════════════════════════════');
  
  if (requiresManualReview) {
    console.log('  ⚠️  Требуется ручное ревью!');
    console.log('  Причина: изменены критичные файлы control-plane');
  } else if (stats.MEDIUM > 0) {
    console.log('  ✅ Авто-ревью достаточно');
    console.log('  Рекомендуется: проверить тесты');
  } else {
    console.log('  ✅ Авто-мерж разрешён');
  }
  
  console.log('\n');

  // Exit code для CI
  if (requiresManualReview) {
    process.exit(1);
  }
}

main();
