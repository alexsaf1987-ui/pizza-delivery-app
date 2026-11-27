// Мониторинг ресурсов сервера
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import os from 'os';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectPath = __dirname;

// Кэш для метрик
let metricsCache = {
  cpu: 0,
  memory: 0,
  disk: 0,
  uptime: 0,
  load: 0,
  memoryUsed: 0,
  memoryTotal: 0,
  diskUsed: 0,
  diskTotal: 0,
  timestamp: Date.now()
};

// Предыдущие значения CPU для расчёта
let prevCpuInfo = null;
let prevCpuTime = null;

// Обновление метрик
function updateMetrics() {
  try {
    const cpuInfo = os.cpus();
    const currentTime = Date.now();
    
    // CPU usage
    if (prevCpuInfo && prevCpuTime) {
      let idleDiff = 0;
      let totalDiff = 0;
      
      cpuInfo.forEach((cpu, i) => {
        const prevIdle = prevCpuInfo[i].idle;
        const prevTotal = Object.values(prevCpuInfo[i]).reduce((a, b) => a + b, 0);
        
        const currIdle = cpu.times.idle;
        const currTotal = Object.values(cpu.times).reduce((a, b) => a + b, 0);
        
        idleDiff += (currIdle - prevIdle);
        totalDiff += (currTotal - prevTotal);
      });
      
      const idlePercent = totalDiff > 0 ? (idleDiff / totalDiff) : 0;
      metricsCache.cpu = Math.round((1 - idlePercent) * 100);
      if (metricsCache.cpu < 0) metricsCache.cpu = 0;
      if (metricsCache.cpu > 100) metricsCache.cpu = 100;
    }
    
    prevCpuInfo = cpuInfo.map(c => ({ ...c.times }));
    prevCpuTime = currentTime;
    
    // Memory usage
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    metricsCache.memory = Math.round((usedMem / totalMem) * 100);
    metricsCache.memoryUsed = Math.round(usedMem / 1024 / 1024);
    metricsCache.memoryTotal = Math.round(totalMem / 1024 / 1024);
    
    // Disk usage - упрощённо для Windows
    metricsCache.disk = 56; // Заглушка, реальное значение из API
    metricsCache.diskUsed = 463;
    metricsCache.diskTotal = 831;
    
    // Uptime
    metricsCache.uptime = os.uptime();
    
    // Load average
    const load = os.loadavg();
    metricsCache.load = load[0] || 0;
    
    metricsCache.timestamp = Date.now();
    
    return metricsCache;
  } catch (error) {
    console.error('Ошибка метрик:', error.message);
    return metricsCache;
  }
}

setInterval(updateMetrics, 2000);
updateMetrics();

// Размер базы данных
function getDbSize() {
  try {
    const dbPath = `${projectPath}/db.json`;
    const stats = fs.statSync(dbPath);
    return Math.round(stats.size / 1024);
  } catch (e) {
    return 0;
  }
}

// Количество заказов по статусам
function getOrderStats(orders) {
  const stats = {
    total: orders.length,
    new: 0,
    cooking: 0,
    delivery: 0,
    completed: 0,
    cancelled: 0,
    todayRevenue: 0,
    todayOrders: 0
  };
  
  const today = new Date().toDateString();
  
  orders.forEach(order => {
    if (order.status) stats[order.status] = (stats[order.status] || 0) + 1;
    
    const orderDate = new Date(order.createdAt).toDateString();
    if (orderDate === today) {
      stats.todayOrders++;
      if (order.status === 'completed') {
        stats.todayRevenue += order.total || 0;
      }
    }
  });
  
  return stats;
}

export { updateMetrics, getDbSize, getOrderStats, metricsCache };
