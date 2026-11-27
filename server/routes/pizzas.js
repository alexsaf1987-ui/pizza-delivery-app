import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

/**
 * @param {object} db - LowDB instance
 * @returns {Router}
 */
export default function pizzasRoutes(db) {
  /**
   * @swagger
   * /pizzas:
   *   get:
   *     summary: Получить все пиццы
   *     tags: [Pizzas]
   *     parameters:
   *       - in: query
   *         name: category
   *         schema:
   *           type: string
   *         description: Фильтр по категории
   *       - in: query
   *         name: available
   *         schema:
   *           type: boolean
   *         description: Фильтр по доступности
   *     responses:
   *       200:
   *         description: Список всех пицц
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Pizza'
   */
  router.get('/pizzas', (req, res) => {
    let pizzas = db.data.pizzas;
    const { category, available } = req.query;

    if (category) {
      pizzas = pizzas.filter(p => p.category === category);
    }

    if (available !== undefined) {
      const isAvailable = available === 'true';
      pizzas = pizzas.filter(p => p.available === isAvailable);
    }

    res.json(pizzas);
  });

  /**
   * @swagger
   * /pizzas/{id}:
   *   get:
   *     summary: Получить одну пиццу по ID
   *     tags: [Pizzas]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: Уникальный идентификатор пиццы
   *     responses:
   *       200:
   *         description: Данные пиццы
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Pizza'
   *       404:
   *         description: Пицца не найдена
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.get('/pizzas/:id', (req, res) => {
    const pizza = db.data.pizzas.find(p => p.id === req.params.id);
    if (!pizza) {
      return res.status(404).json({ error: 'Пицца не найдена' });
    }
    res.json(pizza);
  });

  /**
   * @swagger
   * /pizzas:
   *   post:
   *     summary: Создать новую пиццу
   *     tags: [Pizzas]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - name
   *               - price
   *             properties:
   *               name:
   *                 type: string
   *               description:
   *                 type: string
   *               price:
   *                 type: integer
   *               image:
   *                 type: string
   *               category:
   *                 type: string
   *               ingredients:
   *                 type: array
   *                 items:
   *                   type: string
   *               available:
   *                 type: boolean
   *               popular:
   *                 type: boolean
   *     responses:
   *       201:
   *         description: Пицца успешно создана
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                 pizza:
   *                   $ref: '#/components/schemas/Pizza'
   *       500:
   *         description: Внутренняя ошибка сервера
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.post('/pizzas', async (req, res) => {
    try {
      const { name, description, price, image, category, ingredients, available, popular } = req.body;

      const pizza = {
        id: uuidv4(),
        name: name || '',
        description: description || '',
        price: price || 0,
        image: image || '',
        category: category || 'other',
        ingredients: ingredients || [],
        available: available !== false,
        popular: popular || false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      db.data.pizzas.push(pizza);
      await db.write();

      res.status(201).json({ message: 'Пицца создана', pizza });
    } catch (err) {
      console.error('❌ Ошибка создания пиццы:', err);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  });

  /**
   * @swagger
   * /pizzas/{id}:
   *   put:
   *     summary: Обновить пиццу
   *     tags: [Pizzas]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: Уникальный идентификатор пиццы
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               name:
   *                 type: string
   *               description:
   *                 type: string
   *               price:
   *                 type: integer
   *               image:
   *                 type: string
   *               category:
   *                 type: string
   *               ingredients:
   *                 type: array
   *                 items:
   *                   type: string
   *               available:
   *                 type: boolean
   *               popular:
   *                 type: boolean
   *               sizes:
   *                 type: array
   *                 items:
   *                   type: object
   *     responses:
   *       200:
   *         description: Пицца успешно обновлена
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                 pizza:
   *                   $ref: '#/components/schemas/Pizza'
   *       404:
   *         description: Пицца не найдена
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       500:
   *         description: Внутренняя ошибка сервера
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.put('/pizzas/:id', async (req, res) => {
    try {
      const pizza = db.data.pizzas.find(p => p.id === req.params.id);
      if (!pizza) {
        return res.status(404).json({ error: 'Пицца не найдена' });
      }

      const { name, description, price, image, category, ingredients, available, popular, sizes } = req.body;

      if (name) pizza.name = name;
      if (description) pizza.description = description;
      if (price) pizza.price = price;
      if (image) pizza.image = image;
      if (category) pizza.category = category;
      if (ingredients) pizza.ingredients = ingredients;
      if (sizes) {
        pizza.sizes = sizes;
        // Синхронизируем price с ценой первого размера (S)
        pizza.price = sizes[0]?.price || price;
      }
      if (available !== undefined) pizza.available = available;
      if (popular !== undefined) pizza.popular = popular;

      pizza.updatedAt = new Date().toISOString();
      await db.write();

      res.json({ message: 'Пицца обновлена', pizza });
    } catch (err) {
      console.error('❌ Ошибка обновления пиццы:', err);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  });

  /**
   * @swagger
   * /pizzas/{id}:
   *   delete:
   *     summary: Удалить пиццу
   *     tags: [Pizzas]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: Уникальный идентификатор пиццы
   *     responses:
   *       200:
   *         description: Пицца успешно удалена
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *       404:
   *         description: Пицца не найдена
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       500:
   *         description: Внутренняя ошибка сервера
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.delete('/pizzas/:id', async (req, res) => {
    try {
      const index = db.data.pizzas.findIndex(p => p.id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ error: 'Пицца не найдена' });
      }

      db.data.pizzas.splice(index, 1);
      await db.write();

      res.json({ message: 'Пицца удалена' });
    } catch (err) {
      console.error('❌ Ошибка удаления пиццы:', err);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  });

  return router;
}
