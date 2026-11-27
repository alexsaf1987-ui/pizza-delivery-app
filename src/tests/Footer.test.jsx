import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import Footer from '../components/Footer'

describe('Footer', () => {
  it('должен рендерить футер с названием компании', () => {
    render(<Footer />)

    expect(screen.getByText('PizzaDelivery')).toBeInTheDocument()
  })

  it('должен отображать адрес', () => {
    render(<Footer />)

    expect(screen.getByText(/г. Москва, ул. Пиццерийная, д. 1/i)).toBeInTheDocument()
  })

  it('должен отображать номер телефона', () => {
    render(<Footer />)

    expect(screen.getByText('+7 (495) 689-98-59')).toBeInTheDocument()
  })

  it('должен отображать email', () => {
    render(<Footer />)

    expect(screen.getByText('info@pizzadelivery.ru')).toBeInTheDocument()
  })

  it('должен отображать время работы', () => {
    render(<Footer />)

    expect(screen.getByText(/Ежедневно с 10:00 до 23:00/i)).toBeInTheDocument()
  })

  it('должен отображать ссылки на соцсети', () => {
    render(<Footer />)

    expect(document.querySelector('.bi-telegram')).toBeInTheDocument()
    expect(document.querySelector('.bi-whatsapp')).toBeInTheDocument()
    expect(document.querySelector('.bi-instagram')).toBeInTheDocument()
    expect(document.querySelector('.bi-vk')).toBeInTheDocument()
  })

  it('должен отображать раздел Меню в футере', () => {
    render(<Footer />)

    expect(screen.getByText('Меню')).toBeInTheDocument()
    expect(screen.getByText('Все пиццы')).toBeInTheDocument()
    expect(screen.getByText('Мясные')).toBeInTheDocument()
    expect(screen.getByText('Вегетарианские')).toBeInTheDocument()
  })

  it('должен отображать раздел Компания в футере', () => {
    render(<Footer />)

    expect(screen.getByText('Компания')).toBeInTheDocument()
    expect(screen.getByText('О нас')).toBeInTheDocument()
    expect(screen.getByText('Доставка')).toBeInTheDocument()
    expect(screen.getByText('Вакансии')).toBeInTheDocument()
  })

  it('должен отображать раздел Контакты в футере', () => {
    render(<Footer />)

    expect(screen.getByText('Контакты')).toBeInTheDocument()
  })

  it('должен отображать копирайт', () => {
    render(<Footer />)

    expect(screen.getByText(/© 2024 PizzaDelivery/i)).toBeInTheDocument()
  })

  it('должен отображать ссылку на политику конфиденциальности', () => {
    render(<Footer />)

    expect(screen.getByText('Политика конфиденциальности')).toBeInTheDocument()
  })

  it('должен отображать ссылку на публичную оферту', () => {
    render(<Footer />)

    expect(screen.getByText('Публичная оферта')).toBeInTheDocument()
  })

  it('должен иметь ссылки с правильными href для телефона и email', () => {
    render(<Footer />)

    const phoneLink = screen.getByText('+7 (495) 689-98-59').closest('a')
    expect(phoneLink).toHaveAttribute('href', 'tel:+74956899859')

    const emailLink = screen.getByText('info@pizzadelivery.ru').closest('a')
    expect(emailLink).toHaveAttribute('href', 'mailto:info@pizzadelivery.ru')
  })
})
