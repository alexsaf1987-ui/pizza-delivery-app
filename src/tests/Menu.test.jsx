import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Menu from '../components/Menu'
import { pizzas } from '../data/pizzaData'

const mockPizzas = [
  {
    id: 1,
    name: 'Пепперони',
    description: 'Классическая пицца с пикантными колбасками пепперони и моцареллой',
    price: 599,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&h=500&fit=crop',
    category: 'мясные',
    popular: true
  },
  {
    id: 2,
    name: 'Маргарита',
    description: 'Традиционная итальянская пицца с томатами, моцареллой и базиликом',
    price: 499,
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&h=500&fit=crop',
    category: 'вегетарианские',
    popular: true
  },
  {
    id: 3,
    name: 'Четыре сыра',
    description: 'Изысканное сочетание моцареллы, пармезана, горгонзолы и чеддера',
    price: 649,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop',
    category: 'вегетарианские',
    popular: false
  },
  {
    id: 4,
    name: 'Гавайская',
    description: 'Сочная ветчина и сладкий ананас под слоем моцареллы',
    price: 549,
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&h=500&fit=crop',
    category: 'мясные',
    popular: false
  },
  {
    id: 5,
    name: 'Мясная',
    description: 'Ассорти из курицы, ветчины, бекона и пепперони с моцареллой',
    price: 699,
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500&h=500&fit=crop',
    category: 'мясные',
    popular: true
  },
  {
    id: 6,
    name: 'Грибная',
    description: 'Шампиньоны, вешенки, моцарелла и ароматные травы',
    price: 529,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop',
    category: 'вегетарианские',
    popular: false
  },
  {
    id: 7,
    name: 'Диабло',
    description: 'Острая пицца с халапеньо, чоризо и острым соусом',
    price: 629,
    image: 'https://images.unsplash.com/photo-1588315029754-2dd089d39a1a?w=500&h=500&fit=crop',
    category: 'острые',
    popular: false
  },
  {
    id: 8,
    name: 'Морская',
    description: 'Креветки, мидии, кальмары с моцареллой и чесночным соусом',
    price: 799,
    image: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=500&h=500&fit=crop',
    category: 'морепродукты',
    popular: true
  },
  {
    id: 9,
    name: 'Овощная',
    description: 'Болгарский перец, помидоры, оливки, лук и моцарелла',
    price: 479,
    image: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=500&h=500&fit=crop',
    category: 'вегетарианские',
    popular: false
  },
  {
    id: 10,
    name: 'BBQ',
    description: 'Курица гриль, бекон, красный лук и соус барбекю',
    price: 649,
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&h=500&fit=crop',
    category: 'мясные',
    popular: false
  },
  {
    id: 11,
    name: 'Карбонара',
    description: 'Бекон, сливочный соус, пармезан и яичный желток',
    price: 599,
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500&h=500&fit=crop',
    category: 'мясные',
    popular: false
  },
  {
    id: 12,
    name: 'Трюфельная',
    description: 'Грибы, трюфельное масло, моцарелла и руккола',
    price: 749,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop',
    category: 'премиум',
    popular: true
  }
]

describe('Menu', () => {
  it('должен отображать заголовок меню', () => {
    render(<Menu pizzas={mockPizzas} onAddToCart={vi.fn()} />)

    expect(screen.getByText('Наше меню')).toBeInTheDocument()
  })

  it('должен отображать все категории', () => {
    render(<Menu pizzas={mockPizzas} onAddToCart={vi.fn()} />)

    expect(screen.getByText('Все')).toBeInTheDocument()
    expect(screen.getByText('Мясные')).toBeInTheDocument()
    expect(screen.getByText('Вегетарианские')).toBeInTheDocument()
    expect(screen.getByText('Острые')).toBeInTheDocument()
    expect(screen.getByText('Морепродукты')).toBeInTheDocument()
    expect(screen.getByText('Премиум')).toBeInTheDocument()
  })

  it('должен отображать все пиццы по умолчанию', () => {
    render(<Menu pizzas={mockPizzas} onAddToCart={vi.fn()} />)

    const pizzaCards = screen.getAllByTestId('pizza-card')
    expect(pizzaCards.length).toBeGreaterThanOrEqual(10)
  })

  it('должен фильтровать пиццы по категории "мясные"', () => {
    render(<Menu pizzas={mockPizzas} onAddToCart={vi.fn()} />)

    fireEvent.click(screen.getByText('Мясные'))

    // Должны остаться только мясные пиццы
    expect(screen.getByText('Пепперони')).toBeInTheDocument()
    expect(screen.getByText('Мясная')).toBeInTheDocument()
  })

  it('должен фильтровать пиццы по категории "вегетарианские"', () => {
    render(<Menu pizzas={mockPizzas} onAddToCart={vi.fn()} />)

    fireEvent.click(screen.getByText('Вегетарианские'))

    expect(screen.getByText('Маргарита')).toBeInTheDocument()
    expect(screen.getByText('Четыре сыра')).toBeInTheDocument()
  })

  it('должен передавать onAddToCart в PizzaCard', () => {
    const onAddToCart = vi.fn()
    render(<Menu pizzas={mockPizzas} onAddToCart={onAddToCart} />)

    const addToCartButtons = screen.getAllByText('В корзину')
    fireEvent.click(addToCartButtons[0])

    expect(onAddToCart).toHaveBeenCalledTimes(1)
  })

  it('должен иметь активную категорию "Все" по умолчанию', () => {
    render(<Menu pizzas={mockPizzas} onAddToCart={vi.fn()} />)

    const allButton = screen.getByText('Все')
    expect(allButton).toHaveClass('active')
  })
})
