import swaggerJsdoc from 'swagger-jsdoc';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Конфигурация Swagger для Pizza Delivery API
 * @see https://swagger.io/specification/
 */
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Pizza Delivery API',
      version: '1.0.0',
      description: `
# API для системы заказа и управления пиццерией

## Возможности
- 🍕 **Меню** — просмотр и управление ассортиментом пицц
- 📦 **Заказы** — создание и отслеживание заказов
- ⚙️ **Настройки** — конфигурация доставки и времени работы
- 📊 **Статистика** — метрики и аналитика
- ✉️ **Telegram** — отправка уведомлений

## Аутентификация
В настоящее время API не требует аутентификации.

## Статусы заказов
| Статус | Описание |
|--------|----------|
| new | Новый заказ |
| preparing | В приготовлении |
| delivering | Доставка |
| ready | Готов / Доставлен |
      `,
      contact: {
        name: 'Pizza Delivery Support',
      },
      license: {
        name: 'MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001/api',
        description: 'Development server',
      },
    ],
    tags: [
      {
        name: 'Orders',
        description: 'Управление заказами клиентов',
      },
      {
        name: 'Pizzas',
        description: 'Меню пицц (каталог товаров)',
      },
      {
        name: 'Settings',
        description: 'Настройки доставки и работы',
      },
      {
        name: 'Stats',
        description: 'Статистика и метрики',
      },
      {
        name: 'Telegram',
        description: 'Telegram уведомления',
      },
    ],
    components: {
      schemas: {
        Pizza: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'Уникальный идентификатор пиццы',
              example: 1,
            },
            name: {
              type: 'string',
              description: 'Название пиццы',
              example: 'Пепперони',
            },
            description: {
              type: 'string',
              description: 'Описание состава',
              example: 'Классическая пицца с пепперони и моцареллой',
            },
            price: {
              type: 'integer',
              description: 'Базовая цена в рублях',
              example: 590,
            },
            category: {
              type: 'string',
              description: 'Категория пиццы',
              example: 'мясные',
              enum: ['мясные', 'вегетарианские', 'сырные', 'острые'],
            },
            image: {
              type: 'string',
              description: 'URL изображения',
              example: '/images/pepperoni.jpg',
            },
            sizes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  size: {
                    type: 'string',
                    enum: ['S', 'M', 'L'],
                  },
                  weight: {
                    type: 'integer',
                    description: 'Вес в граммах',
                  },
                  price: {
                    type: 'integer',
                    description: 'Цена для этого размера',
                  },
                },
              },
            },
            ingredients: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Список ингредиентов',
            },
            available: {
              type: 'boolean',
              description: 'Доступна ли для заказа',
            },
          },
        },
        Order: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'Уникальный номер заказа',
              example: 12345,
            },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  pizzaId: { type: 'integer' },
                  size: { type: 'string', enum: ['S', 'M', 'L'] },
                  quantity: { type: 'integer' },
                  price: { type: 'integer' },
                },
              },
            },
            customer: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                phone: { type: 'string' },
                address: { type: 'string' },
              },
            },
            deliveryType: {
              type: 'string',
              enum: ['delivery', 'pickup'],
            },
            paymentType: {
              type: 'string',
              enum: ['card', 'cash'],
            },
            total: {
              type: 'integer',
              description: 'Общая сумма заказа',
            },
            status: {
              type: 'string',
              enum: ['new', 'preparing', 'delivering', 'ready'],
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Settings: {
          type: 'object',
          properties: {
            deliveryEnabled: {
              type: 'boolean',
              description: 'Доступна ли доставка',
            },
            pickupEnabled: {
              type: 'boolean',
              description: 'Доступен ли самовывоз',
            },
            minDeliveryAmount: {
              type: 'integer',
              description: 'Минимальная сумма для доставки',
            },
            deliveryFee: {
              type: 'integer',
              description: 'Стоимость доставки',
            },
            workingHours: {
              type: 'object',
              properties: {
                start: { type: 'string' },
                end: { type: 'string' },
              },
            },
          },
        },
        Stats: {
          type: 'object',
          properties: {
            totalOrders: {
              type: 'integer',
              description: 'Всего заказов',
            },
            revenue: {
              type: 'object',
              properties: {
                today: { type: 'integer' },
                week: { type: 'integer' },
                month: { type: 'integer' },
              },
            },
            popularPizzas: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  count: { type: 'integer' },
                },
              },
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Описание ошибки',
            },
          },
        },
      },
      responses: {
        UnauthorizedError: {
          description: 'Требуется аутентификация',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
            },
          },
        },
        NotFoundError: {
          description: 'Ресурс не найден',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
            },
          },
        },
      },
    },
  },
  apis: [
    join(__dirname, '../routes/*.js'),
    join(__dirname, '../app.js'),
  ],
};

/**
 * Генерирует Swagger спецификацию
 * @returns {object} Swagger spec object
 */
export const swaggerSpec = swaggerJsdoc(swaggerOptions);

export default swaggerSpec;
