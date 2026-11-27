import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Сервис работы с базой данных (LowDB JSON)
 * @class
 */
class DatabaseService {
  constructor() {
    this.db = null;
    // Путь к db.json: server/db.json (не server/services/db.json)
    this.dbFile = join(__dirname, '..', 'db.json');
  }

  /**
   * Инициализация базы данных
   * @param {object} defaultData - Данные по умолчанию
   * @returns {Promise<Low>}
   */
  async initialize(defaultData = {}) {
    const adapter = new JSONFile(this.dbFile);
    this.db = new Low(adapter, defaultData);

    await this.db.read();

    // Инициализация полей по умолчанию
    if (!this.db.data.orders) this.db.data.orders = [];
    if (!this.db.data.pizzas) this.db.data.pizzas = [];
    if (!this.db.data.settings) this.db.data.settings = {};

    // Инициализация новых полей настроек
    if (this.db.data.settings.phone === undefined) {
      this.db.data.settings.phone = '+7 (999) 123-45-67';
    }
    if (this.db.data.settings.pickup === undefined) {
      this.db.data.settings.pickup = true;
    }
    if (this.db.data.settings.delivery === undefined) {
      this.db.data.settings.delivery = true;
    }
    // SEC-001: Telegram токены больше не хранятся в БД, используем .env
    if (this.db.data.settings.telegramEnabled === undefined) {
      this.db.data.settings.telegramEnabled = false;
    }

    await this.db.write();

    return this.db;
  }

  /**
   * Получить экземпляр базы данных
   * @returns {Low}
   */
  getDb() {
    return this.db;
  }

  /**
   * Получить путь к файлу БД
   * @returns {string}
   */
  getDbFile() {
    return this.dbFile;
  }
}

// Singleton instance
const dbService = new DatabaseService();

export default dbService;
