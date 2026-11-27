import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Hero from '../components/Hero'

describe('Hero', () => {
  it('должен отображать заголовок', () => {
    render(<Hero onScrollToMenu={vi.fn()} />)
    
    expect(screen.getByText(/Горячая пицца/i)).toBeInTheDocument()
  })

  it('должен отображать подзаголовок', () => {
    render(<Hero onScrollToMenu={vi.fn()} />)
    
    expect(screen.getByText(/Свежие ингредиенты/i)).toBeInTheDocument()
  })

  it('должен отображать кнопку призыва к действию', () => {
    render(<Hero onScrollToMenu={vi.fn()} />)
    
    expect(screen.getByText(/Заказать сейчас/i)).toBeInTheDocument()
  })

  it('должен вызывать onScrollToMenu при клике на кнопку', () => {
    const onScrollToMenu = vi.fn()
    render(<Hero onScrollToMenu={onScrollToMenu} />)
    
    fireEvent.click(screen.getByText(/Заказать сейчас/i))
    expect(onScrollToMenu).toHaveBeenCalledTimes(1)
  })

  it('должен отображать изображение пиццы', () => {
    render(<Hero onScrollToMenu={vi.fn()} />)
    
    const image = screen.getByAltText('Вкусная пицца')
    expect(image).toBeInTheDocument()
    expect(image).toHaveAttribute('src', expect.stringContaining('unsplash'))
  })
})
