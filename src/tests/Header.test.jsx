import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Header from '../components/Header'

describe('Header', () => {
  it('должен отображать логотип и название бренда', () => {
    render(<Header cartCount={0} onCartClick={vi.fn()} />)
    
    expect(screen.getByText('PizzaDelivery')).toBeInTheDocument()
    expect(screen.getByTestId('pizza-icon')).toBeInTheDocument()
  })

  it('должен отображать номер телефона', () => {
    render(<Header cartCount={0} onCartClick={vi.fn()} />)
    
    expect(screen.getByText('+7 (495) 689-98-59')).toBeInTheDocument()
  })

  it('должен отображать кнопку корзины', () => {
    const onCartClick = vi.fn()
    render(<Header cartCount={0} onCartClick={onCartClick} />)
    
    const cartButton = screen.getByTestId('cart-button')
    fireEvent.click(cartButton)
    expect(onCartClick).toHaveBeenCalledTimes(1)
  })

  it('должен отображать бейдж с количеством товаров в корзине', () => {
    render(<Header cartCount={5} onCartClick={vi.fn()} />)
    
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('5')
  })

  it('не должен отображать бейдж когда корзина пуста', () => {
    render(<Header cartCount={0} onCartClick={vi.fn()} />)
    
    expect(screen.queryByTestId('cart-badge')).not.toBeInTheDocument()
  })

  it('должен иметь навигационные ссылки', () => {
    render(<Header cartCount={0} onCartClick={vi.fn()} />)

    expect(screen.getByText('Меню')).toHaveAttribute('href', expect.stringContaining('#menu'))
    expect(screen.getByText('О нас')).toHaveAttribute('href', expect.stringContaining('#about'))
    expect(screen.getByText('Доставка')).toHaveAttribute('href', expect.stringContaining('#about'))
    expect(screen.getByText('Контакты')).toHaveAttribute('href', expect.stringContaining('#contacts'))
  })
})
