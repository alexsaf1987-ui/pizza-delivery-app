/**
 * Тесты для модуля мониторинга
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { updateMetrics, getDbSize, getOrderStats, metricsCache } from '../monitor.js';
import fs from 'fs';
import os from 'os';

describe('Monitor Module', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('updateMetrics', () => {
    it('должен обновить метрики CPU', () => {
      // Мокаем os.cpus для тестирования
      const mockCpus = [
        {
          times: {
            user: 1000,
            nice: 0,
            sys: 500,
            idle: 8500,
            irq: 0
          }
        }
      ];

      vi.spyOn(os, 'cpus').mockReturnValue(mockCpus);
      vi.spyOn(os, 'totalmem').mockReturnValue(16 * 1024 * 1024 * 1024); // 16GB
      vi.spyOn(os, 'freemem').mockReturnValue(8 * 1024 * 1024 * 1024); // 8GB free
      vi.spyOn(os, 'uptime').mockReturnValue(3600); // 1 hour
      vi.spyOn(os, 'loadavg').mockReturnValue([0.5, 0.5, 0.5]);

      const metrics = updateMetrics();

      expect(metrics).toHaveProperty('cpu');
      expect(metrics).toHaveProperty('memory');
      expect(metrics).toHaveProperty('disk');
      expect(metrics).toHaveProperty('uptime');
      expect(metrics).toHaveProperty('load');
      expect(metrics.cpu).toBeGreaterThanOrEqual(0);
      expect(metrics.cpu).toBeLessThanOrEqual(100);
    });

    it('должен обработать ошибку при обновлении метрик', () => {
      vi.spyOn(os, 'cpus').mockImplementation(() => {
        throw new Error('Test error');
      });

      const metrics = updateMetrics();

      // Должен вернуть кэшированные значения (не undefined)
      expect(metrics).toBeDefined();
      expect(metrics).toHaveProperty('timestamp');
    });
  });

  describe('getDbSize', () => {
    it('должен вернуть размер базы данных', () => {
      // Мокаем fs.statSync
      const mockStats = {
        size: 10240 // 10KB
      };

      vi.spyOn(fs, 'statSync').mockReturnValue(mockStats);

      const size = getDbSize();

      expect(size).toBe(10); // 10KB
      expect(fs.statSync).toHaveBeenCalledWith(expect.stringContaining('db.json'));
    });

    it('должен вернуть 0 если файл не существует', () => {
      vi.spyOn(fs, 'statSync').mockImplementation(() => {
        throw new Error('File not found');
      });

      const size = getDbSize();

      expect(size).toBe(0);
    });
  });

  describe('getOrderStats', () => {
    it('должен вернуть статистику по заказам', () => {
      const orders = [
        {
          id: '1',
          status: 'new',
          total: 1000,
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          status: 'cooking',
          total: 500,
          createdAt: new Date().toISOString()
        },
        {
          id: '3',
          status: 'completed',
          total: 750,
          createdAt: new Date().toISOString()
        },
        {
          id: '4',
          status: 'completed',
          total: 1200,
          createdAt: new Date(Date.now() - 86400000).toISOString() // Вчера
        }
      ];

      const stats = getOrderStats(orders);

      expect(stats.total).toBe(4);
      expect(stats.new).toBe(1);
      expect(stats.cooking).toBe(1);
      expect(stats.completed).toBe(2);
      expect(stats.todayOrders).toBe(3);
      expect(stats.todayRevenue).toBe(750); // Только completed за сегодня (order #3)
    });

    it('должен вернуть нулевую статистику для пустого массива', () => {
      const stats = getOrderStats([]);

      expect(stats.total).toBe(0);
      expect(stats.new).toBe(0);
      expect(stats.cooking).toBe(0);
      expect(stats.completed).toBe(0);
      expect(stats.todayOrders).toBe(0);
      expect(stats.todayRevenue).toBe(0);
    });

    it('должен обработать заказы без total', () => {
      const orders = [
        {
          id: '1',
          status: 'completed',
          createdAt: new Date().toISOString()
          // total отсутствует
        }
      ];

      const stats = getOrderStats(orders);

      expect(stats.todayRevenue).toBe(0);
    });
  });

  describe('metricsCache', () => {
    it('должен иметь начальную структуру', () => {
      expect(metricsCache).toHaveProperty('cpu');
      expect(metricsCache).toHaveProperty('memory');
      expect(metricsCache).toHaveProperty('disk');
      expect(metricsCache).toHaveProperty('uptime');
      expect(metricsCache).toHaveProperty('load');
      expect(metricsCache).toHaveProperty('memoryUsed');
      expect(metricsCache).toHaveProperty('memoryTotal');
      expect(metricsCache).toHaveProperty('diskUsed');
      expect(metricsCache).toHaveProperty('diskTotal');
      expect(metricsCache).toHaveProperty('timestamp');
    });

    it('должен обновляться после updateMetrics', () => {
      vi.spyOn(os, 'cpus').mockReturnValue([
        { times: { user: 1000, nice: 0, sys: 500, idle: 8500, irq: 0 } }
      ]);
      vi.spyOn(os, 'totalmem').mockReturnValue(16 * 1024 * 1024 * 1024);
      vi.spyOn(os, 'freemem').mockReturnValue(8 * 1024 * 1024 * 1024);
      vi.spyOn(os, 'uptime').mockReturnValue(3600);
      vi.spyOn(os, 'loadavg').mockReturnValue([0.5, 0.5, 0.5]);

      updateMetrics();

      expect(metricsCache.timestamp).toBeGreaterThan(Date.now() - 1000);
    });
  });
});
