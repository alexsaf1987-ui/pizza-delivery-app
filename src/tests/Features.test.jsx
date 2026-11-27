import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import Features from '../components/Features'

describe('Features', () => {
  it('должен рендерить секцию преимуществ', () => {
    render(<Features />)

    expect(screen.getByText('Быстрая доставка')).toBeInTheDocument()
    expect(screen.getByText('Гарантия качества')).toBeInTheDocument()
    expect(screen.getByText('Бесплатная доставка')).toBeInTheDocument()
    expect(screen.getByText('Поддержка 24/7')).toBeInTheDocument()
  })

  it('должен отображать текст о доставке за 30 минут', () => {
    render(<Features />)

    expect(screen.getByText(/Доставим за 30 минут/i)).toBeInTheDocument()
  })

  it('должен отображать текст о бесплатной доставке от 1000₽', () => {
    render(<Features />)

    expect(screen.getByText(/При заказе от 1000/i)).toBeInTheDocument()
  })

  it('должен отображать иконки для каждой карточки', () => {
    render(<Features />)

    const icons = document.querySelectorAll('.feature-icon')
    expect(icons.length).toBe(4)
  })

  it('должен отображать 4 карточки преимуществ', () => {
    render(<Features />)

    const cards = document.querySelectorAll('.feature-card')
    expect(cards.length).toBe(4)
  })

  it('должен отображать текст о свежих ингредиентах', () => {
    render(<Features />)

    expect(screen.getByText(/Только свежие ингредиенты/i)).toBeInTheDocument()
  })

  it('должен отображать текст о поддержке 24/7', () => {
    render(<Features />)

    expect(screen.getByText(/Отвечаем на звонки/i)).toBeInTheDocument()
  })
})
