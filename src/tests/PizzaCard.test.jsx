import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import PizzaCard from '../components/PizzaCard'

const mockPizza = {
  id: 1,
  name: 'Пепперони',
  description: 'Классическая пицца с пикантными колбасками пепперони и моцареллой',
  price: 599,
  image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&h=500&fit=crop',
  category: 'мясные',
  popular: true
}

describe('PizzaCard', () => {
  it('должен отображать название пиццы', () => {
    render(<PizzaCard pizza={mockPizza} onAddToCart={vi.fn()} />)
    
    expect(screen.getByText('Пепперони')).toBeInTheDocument()
  })

  it('должен отображать описание пиццы', () => {
    render(<PizzaCard pizza={mockPizza} onAddToCart={vi.fn()} />)
    
    expect(screen.getByText(mockPizza.description)).toBeInTheDocument()
  })

  it('должен отображать изображение', () => {
    render(<PizzaCard pizza={mockPizza} onAddToCart={vi.fn()} />)
    
    const image = screen.getByAltText('Пепперони')
    expect(image).toBeInTheDocument()
  })

  it('должен отображать бейдж "Хит" для популярных пицц', () => {
    render(<PizzaCard pizza={mockPizza} onAddToCart={vi.fn()} />)
    
    expect(screen.getByText('Хит')).toBeInTheDocument()
  })

  it('не должен отображать бейдж "Хит" для непопулярных пицц', () => {
    const notPopularPizza = { ...mockPizza, popular: false }
    render(<PizzaCard pizza={notPopularPizza} onAddToCart={vi.fn()} />)
    
    expect(screen.queryByText('Хит')).not.toBeInTheDocument()
  })

  it('должен отображать селектор размеров', () => {
    render(<PizzaCard pizza={mockPizza} onAddToCart={vi.fn()} />)
    
    expect(screen.getByText('S')).toBeInTheDocument()
    expect(screen.getByText('M')).toBeInTheDocument()
    expect(screen.getByText('L')).toBeInTheDocument()
  })

  it('должен отображать диаметр для выбранного размера', () => {
    render(<PizzaCard pizza={mockPizza} onAddToCart={vi.fn()} />)
    
    expect(screen.getByText('32 см')).toBeInTheDocument()
  })

  it('должен отображать правильную цену для размера M', () => {
    render(<PizzaCard pizza={mockPizza} onAddToCart={vi.fn()} />)
    
    // 599 * 1.3 = 778.7 -> 779
    expect(screen.getByText('779 ₽')).toBeInTheDocument()
  })

  it('должен обновлять цену при выборе размера L', () => {
    render(<PizzaCard pizza={mockPizza} onAddToCart={vi.fn()} />)
    
    fireEvent.click(screen.getByText('L'))
    // 599 * 1.6 = 958.4 -> 958
    expect(screen.getByText('958 ₽')).toBeInTheDocument()
  })

  it('должен обновлять цену при выборе размера S', () => {
    render(<PizzaCard pizza={mockPizza} onAddToCart={vi.fn()} />)
    
    fireEvent.click(screen.getByText('S'))
    // 599 * 1 = 599
    expect(screen.getByText('599 ₽')).toBeInTheDocument()
  })

  it('должен вызывать onAddToCart при клике на кнопку', () => {
    const onAddToCart = vi.fn()
    render(<PizzaCard pizza={mockPizza} onAddToCart={onAddToCart} />)
    
    fireEvent.click(screen.getByText('В корзину'))
    expect(onAddToCart).toHaveBeenCalledTimes(1)
    expect(onAddToCart).toHaveBeenCalledWith(expect.objectContaining({
      id: 1,
      name: 'Пепперони',
      size: 'M',
      price: 779
    }))
  })

  it('должен передавать правильный размер в onAddToCart', () => {
    const onAddToCart = vi.fn()
    render(<PizzaCard pizza={mockPizza} onAddToCart={onAddToCart} />)
    
    fireEvent.click(screen.getByText('L'))
    fireEvent.click(screen.getByText('В корзину'))
    
    expect(onAddToCart).toHaveBeenCalledWith(expect.objectContaining({
      size: 'L',
      sizeName: 'Большая',
      diameter: '40 см'
    }))
  })
})
