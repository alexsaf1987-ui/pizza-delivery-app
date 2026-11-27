import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Cart from '../components/Cart'

const mockCartItems = [
  {
    id: 1,
    name: 'Пепперони',
    size: 'M',
    sizeName: 'Средняя',
    diameter: '32 см',
    price: 779,
    quantity: 2,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&h=500&fit=crop'
  },
  {
    id: 2,
    name: 'Маргарита',
    size: 'L',
    sizeName: 'Большая',
    diameter: '40 см',
    price: 798,
    quantity: 1,
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&h=500&fit=crop'
  }
]

describe('Cart', () => {
  it('должен отображаться когда show=true', () => {
    render(
      <Cart 
        show={true} 
        onHide={vi.fn()} 
        cart={[]} 
        onUpdateQuantity={vi.fn()}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    )
    
    expect(screen.getByText('Корзина')).toBeInTheDocument()
  })

  it('не должен отображаться когда show=false', () => {
    render(
      <Cart 
        show={false} 
        onHide={vi.fn()} 
        cart={[]} 
        onUpdateQuantity={vi.fn()}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    )
    
    expect(screen.queryByText('Корзина')).not.toBeInTheDocument()
  })

  it('должен отображать пустую корзину', () => {
    render(
      <Cart 
        show={true} 
        onHide={vi.fn()} 
        cart={[]} 
        onUpdateQuantity={vi.fn()}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    )
    
    expect(screen.getByText('Корзина пуста')).toBeInTheDocument()
  })

  it('должен отображать товары в корзине', () => {
    render(
      <Cart 
        show={true} 
        onHide={vi.fn()} 
        cart={mockCartItems} 
        onUpdateQuantity={vi.fn()}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    )
    
    expect(screen.getByText('Пепперони')).toBeInTheDocument()
    expect(screen.getByText('Маргарита')).toBeInTheDocument()
  })

  it('должен отображать правильную сумму', () => {
    render(
      <Cart
        show={true}
        onHide={vi.fn()}
        cart={mockCartItems}
        onUpdateQuantity={vi.fn()}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    )

    // 779 * 2 + 798 * 1 = 2356
    // Сумма отображается в "Подытог" и "Итого" - проверяем что есть хотя бы один элемент
    const totalElements = screen.getAllByText((content, element) => {
      return element?.tagName === 'SPAN' && content.includes('2356')
    })
    expect(totalElements.length).toBeGreaterThanOrEqual(1)
  })

  it('должен показывать платную доставку для заказов меньше 1000₽', () => {
    const smallCart = [{
      ...mockCartItems[0],
      quantity: 1
    }]
    
    render(
      <Cart 
        show={true} 
        onHide={vi.fn()} 
        cart={smallCart} 
        onUpdateQuantity={vi.fn()}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    )
    
    expect(screen.getByText('199 ₽')).toBeInTheDocument()
  })

  it('должен показывать бесплатную доставку для заказов больше 1000₽', () => {
    render(
      <Cart 
        show={true} 
        onHide={vi.fn()} 
        cart={mockCartItems} 
        onUpdateQuantity={vi.fn()}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    )
    
    expect(screen.getByText('Бесплатно')).toBeInTheDocument()
  })

  it('должен вызывать onUpdateQuantity при увеличении количества', () => {
    const onUpdateQuantity = vi.fn()
    render(
      <Cart 
        show={true} 
        onHide={vi.fn()} 
        cart={mockCartItems} 
        onUpdateQuantity={onUpdateQuantity}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    )
    
    const plusButtons = screen.getAllByTestId('qty-plus')
    fireEvent.click(plusButtons[0])
    
    expect(onUpdateQuantity).toHaveBeenCalledWith(1, 'M', 1)
  })

  it('должен вызывать onUpdateQuantity при уменьшении количества', () => {
    const onUpdateQuantity = vi.fn()
    render(
      <Cart 
        show={true} 
        onHide={vi.fn()} 
        cart={mockCartItems} 
        onUpdateQuantity={onUpdateQuantity}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    )
    
    const minusButtons = screen.getAllByTestId('qty-minus')
    fireEvent.click(minusButtons[0])
    
    expect(onUpdateQuantity).toHaveBeenCalledWith(1, 'M', -1)
  })

  it('должен вызывать onRemove при удалении товара', () => {
    const onRemove = vi.fn()
    render(
      <Cart 
        show={true} 
        onHide={vi.fn()} 
        cart={mockCartItems} 
        onUpdateQuantity={vi.fn()}
        onRemove={onRemove}
        onCheckout={vi.fn()}
      />
    )
    
    const removeButtons = screen.getAllByTestId('remove-item')
    fireEvent.click(removeButtons[0])
    
    expect(onRemove).toHaveBeenCalledWith(1, 'M')
  })

  it('должен показывать форму оформления заказа при клике', async () => {
    render(
      <Cart 
        show={true} 
        onHide={vi.fn()} 
        cart={mockCartItems} 
        onUpdateQuantity={vi.fn()}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    )
    
    fireEvent.click(screen.getByText('Оформить заказ'))
    
    await waitFor(() => {
      expect(screen.getByText('Оформление заказа')).toBeInTheDocument()
    })
  })

  it('должен иметь поля формы заказа', async () => {
    render(
      <Cart 
        show={true} 
        onHide={vi.fn()} 
        cart={mockCartItems} 
        onUpdateQuantity={vi.fn()}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    )
    
    fireEvent.click(screen.getByText('Оформить заказ'))
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Иван Иванов')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('+7 (___) ___-__-__')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('Улица, дом, квартира')).toBeInTheDocument()
    })
  })
})
