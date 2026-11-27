import NodeCache from 'node-cache';

/**
 * Сервис кэширования
 * Использует node-cache для кэширования данных в памяти
 * @class
 */
class CacheService {
  constructor() {
    // Кэш с TTL 60 секунд, проверка каждые 120 секунд
    this.cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
  }

  /**
   * Получить значение из кэша
   * @param {string} key - Ключ кэша
   * @returns {*}
   */
  get(key) {
    return this.cache.get(key);
  }

  /**
   * Установить значение в кэш
   * @param {string} key - Ключ кэша
   * @param {*} value - Значение
   * @param {number} [ttl] - Время жизни в секундах (опционально)
   * @returns {boolean}
   */
  set(key, value, ttl) {
    return this.cache.set(key, value, ttl);
  }

  /**
   * Удалить значение из кэша
   * @param {string} key - Ключ кэша
   * @returns {boolean}
   */
  del(key) {
    return this.cache.del(key);
  }

  /**
   * Очистить весь кэш
   * @returns {boolean}
   */
  flush() {
    return this.cache.flushAll();
  }

  /**
   * Получить статистику кэша
   * @returns {object}
   */
  getStats() {
    return this.cache.getStats();
  }

  /**
   * Получить все ключи
   * @returns {string[]}
   */
  keys() {
    return this.cache.keys();
  }
}

// Singleton instance
const cacheService = new CacheService();

export default cacheService;
