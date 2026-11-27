import { describe, it, expect } from 'vitest'
import { pizzas, categories, sizes } from '../data/pizzaData'

describe('pizzaData', () => {
  describe('pizzas', () => {
    it('должен быть массивом', () => {
      expect(Array.isArray(pizzas)).toBe(true)
    })

    it('должен содержать более 5 пицц', () => {
      expect(pizzas.length).toBeGreaterThan(5)
    })

    it('каждая пицца должна иметь обязательные поля', () => {
      pizzas.forEach(pizza => {
        expect(pizza).toHaveProperty('id')
        expect(pizza).toHaveProperty('name')
        expect(pizza).toHaveProperty('description')
        expect(pizza).toHaveProperty('price')
        expect(pizza).toHaveProperty('image')
        expect(pizza).toHaveProperty('category')
        expect(pizza).toHaveProperty('popular')
      })
    })

    it('все id пицц должны быть уникальными', () => {
      const ids = pizzas.map(p => p.id)
      const uniqueIds = [...new Set(ids)]
      expect(ids.length).toBe(uniqueIds.length)
    })

    it('цена должна быть положительным числом', () => {
      pizzas.forEach(pizza => {
        expect(typeof pizza.price).toBe('number')
        expect(pizza.price).toBeGreaterThan(0)
      })
    })

    it('изображение должно быть валидным URL', () => {
      pizzas.forEach(pizza => {
        expect(pizza.image).toMatch(/^https?:\/\//)
      })
    })

    it('категории пицц должны соответствовать списку категорий', () => {
      const categoryNames = categories.map(c => c.id).filter(c => c !== 'all')
      pizzas.forEach(pizza => {
        expect(categoryNames).toContain(pizza.category)
      })
    })

    it('должны быть популярные пиццы', () => {
      const popularPizzas = pizzas.filter(p => p.popular)
      expect(popularPizzas.length).toBeGreaterThan(0)
    })

    it('Пепперони должна быть в меню', () => {
      const pepperoni = pizzas.find(p => p.name === 'Пепперони')
      expect(pepperoni).toBeDefined()
      expect(pepperoni.popular).toBe(true)
    })

    it('Маргарита должна быть в меню', () => {
      const margherita = pizzas.find(p => p.name === 'Маргарита')
      expect(margherita).toBeDefined()
    })

    it('Овощная должна иметь валидное изображение', () => {
      const vegetable = pizzas.find(p => p.name === 'Овощная')
      expect(vegetable).toBeDefined()
      expect(vegetable.image).toMatch(/^https?:\/\//)
    })
  })

  describe('categories', () => {
    it('должен быть массивом', () => {
      expect(Array.isArray(categories)).toBe(true)
    })

    it('должен содержать категорию "Все"', () => {
      const allCategory = categories.find(c => c.id === 'all')
      expect(allCategory).toBeDefined()
    })

    it('каждая категория должна иметь id, name и icon', () => {
      categories.forEach(category => {
        expect(category).toHaveProperty('id')
        expect(category).toHaveProperty('name')
        expect(category).toHaveProperty('icon')
      })
    })

    it('иконки должны быть классами Bootstrap Icons', () => {
      categories.forEach(category => {
        expect(category.icon).toMatch(/^bi-/)
      })
    })
  })

  describe('sizes', () => {
    it('должен быть массивом из 3 размеров', () => {
      expect(Array.isArray(sizes)).toBe(true)
      expect(sizes.length).toBe(3)
    })

    it('должен содержать размеры S, M, L', () => {
      const sizeIds = sizes.map(s => s.id)
      expect(sizeIds).toContain('S')
      expect(sizeIds).toContain('M')
      expect(sizeIds).toContain('L')
    })

    it('каждый размер должен иметь обязательные поля', () => {
      sizes.forEach(size => {
        expect(size).toHaveProperty('id')
        expect(size).toHaveProperty('name')
        expect(size).toHaveProperty('diameter')
        expect(size).toHaveProperty('multiplier')
      })
    })

    it('множители должны быть валидными', () => {
      expect(sizes.find(s => s.id === 'S').multiplier).toBe(1)
      expect(sizes.find(s => s.id === 'M').multiplier).toBe(1.3)
      expect(sizes.find(s => s.id === 'L').multiplier).toBe(1.6)
    })

    it('диаметры должны быть указаны в см', () => {
      sizes.forEach(size => {
        expect(size.diameter).toMatch(/\d+\s*см/)
      })
    })
  })
})
