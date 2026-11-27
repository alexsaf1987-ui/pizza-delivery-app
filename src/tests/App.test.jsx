import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import App from '../App'
import { pizzas } from '../data/pizzaData'

// Мокаем localStorage
const localStorageMock = (() => {
  let store = {}
  return {
    getItem: vi.fn((key) => store[key] || null),
    setItem: vi.fn((key, value) => { store[key] = value }),
    removeItem: vi.fn((key) => { delete store[key] }),
    clear: vi.fn(() => { store = {} })
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
})

// Мокаем fetch запросы
const mockFetch = vi.fn()
global.fetch = mockFetch

describe('App Integration', () => {
  beforeEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
    mockFetch.mockClear()
    
    // Мокаем успешный ответ с пиццами
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => pizzas
    })
  })

  it('должен рендерить все основные секции', () => {
    render(<App />)
    
    expect(screen.getAllByText('PizzaDelivery').length).toBeGreaterThan(0)
    expect(screen.getByText(/Горячая пицца/i)).toBeInTheDocument()
    expect(screen.getByText('Наше меню')).toBeInTheDocument()
  })

  it('должен добавлять товар в корзину', async () => {
    render(<App />)

    // Ждём загрузки пицц
    await waitFor(() => {
      expect(screen.getByText('Пепперони')).toBeInTheDocument()
    })

    const addToCartButtons = screen.getAllByText('В корзину')
    fireEvent.click(addToCartButtons[0])

    await waitFor(() => {
      expect(screen.getByTestId('cart-badge')).toBeInTheDocument()
    })
  })

  it('должен показывать уведомление при добавлении в корзину', async () => {
    render(<App />)

    // Ждём загрузки пицц
    await waitFor(() => {
      expect(screen.getByText('Пепперони')).toBeInTheDocument()
    })

    const addToCartButtons = screen.getAllByText('В корзину')
    fireEvent.click(addToCartButtons[0])

    await waitFor(() => {
      expect(screen.getByText(/добавлена в корзину/i)).toBeInTheDocument()
    })
  })

  it('должен открывать корзину при клике на кнопку корзины', async () => {
    render(<App />)

    // Ждём загрузки пицц
    await waitFor(() => {
      expect(screen.getByText('Пепперони')).toBeInTheDocument()
    })

    // Сначала добавим товар
    const addToCartButtons = screen.getAllByText('В корзину')
    fireEvent.click(addToCartButtons[0])

    await waitFor(() => {
      const cartButton = screen.getByTestId('cart-button')
      fireEvent.click(cartButton)
    })

    await waitFor(() => {
      expect(screen.getByText('Корзина')).toBeInTheDocument()
    })
  })

  it('должен загружать корзину из localStorage', () => {
    const savedCart = JSON.stringify([{
      id: 1,
      name: 'Пепперони',
      size: 'M',
      quantity: 2,
      price: 779
    }])
    localStorageMock.getItem.mockReturnValue(savedCart)
    
    render(<App />)
    
    expect(localStorageMock.getItem).toHaveBeenCalledWith('pizzaCart')
  })

  it('должен иметь работающую навигацию к меню', () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    
    render(<App />)
    
    const orderButton = screen.getByText(/Заказать сейчас/i)
    fireEvent.click(orderButton)
    
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' })
  })

  it('должен фильтровать пиццы по категориям', async () => {
    render(<App />)
    
    // Используем getAllByText и берём первый элемент (кнопку категории)
    const vegButtons = screen.getAllByText('Вегетарианские')
    fireEvent.click(vegButtons[0]) // Кликаем на кнопку категории в меню
    
    await waitFor(() => {
      expect(screen.getByText('Маргарита')).toBeInTheDocument()
    })
  })

  it('должен показывать футер с контактами', () => {
    render(<App />)
    
    // Телефон есть в хедере и футере - проверяем что хотя бы один существует
    expect(screen.getAllByText('+7 (495) 689-98-59').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText(/ул. Пиццерийная/i)).toBeInTheDocument()
  })
})
