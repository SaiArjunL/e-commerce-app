import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('ShopSphere storefront', () => {
  it('renders the product catalog and cart controls', () => {
    render(<App />)
    expect(screen.getByText('Popular products')).toBeInTheDocument()
    expect(screen.getAllByText('Add to cart').length).toBeGreaterThan(0)
  })
})
