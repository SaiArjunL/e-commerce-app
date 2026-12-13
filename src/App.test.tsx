import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'

afterEach(cleanup)

describe('ShopSphere storefront', () => {
  it('renders the product catalog and cart controls', () => {
    render(<App />)
    expect(screen.getByText('Popular products')).toBeInTheDocument()
    expect(screen.getAllByText('Add to cart').length).toBeGreaterThan(0)
  })

  it('opens the Amazon Pay hub and returns to the shop', () => {
    render(<App />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Amazon Pay' })[0])
    expect(screen.getByText('Manage demo funds, rewards, and recent activity.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Back to ShopSphere/i }))
    expect(screen.getByText('Popular products')).toBeInTheDocument()
  })

  it('requires a payment method before continuing checkout', () => {
    render(<App />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Add to cart' })[0])
    fireEvent.click(screen.getByRole('button', { name: /Cart with 1 items/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Proceed to Amazon Pay' }))

    expect(screen.getByRole('heading', { name: 'Review your order' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Choose payment method' }))

    const continueButton = screen.getByRole('button', { name: 'Review & continue' })
    expect(continueButton).toBeDisabled()
    fireEvent.click(screen.getByRole('radio', { name: /Amazon Pay balance/i }))
    expect(continueButton).toBeEnabled()
  })

  it('completes a demo Amazon Pay order and clears the cart', async () => {
    render(<App />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Add to cart' })[0])
    fireEvent.click(screen.getByRole('button', { name: /Cart with 1 items/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Proceed to Amazon Pay' }))
    fireEvent.click(screen.getByRole('button', { name: 'Choose payment method' }))
    fireEvent.click(screen.getByRole('radio', { name: /Demo card/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Review & continue' }))

    expect(screen.getByRole('heading', { name: 'Confirm payment' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Place demo order' }))

    expect(screen.getByRole('heading', { name: 'Processing Amazon Pay' })).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Thank you for your order' })).toBeInTheDocument()
    }, { timeout: 2000 })
    expect(screen.getByText(/SP-\d{6}/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Continue shopping' }))
    expect(screen.getByRole('button', { name: /Cart with 0 items/i })).toBeInTheDocument()
  })

  it('closes checkout with Escape and preserves the cart', () => {
    render(<App />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Add to cart' })[0])
    fireEvent.click(screen.getByRole('button', { name: /Cart with 1 items/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Proceed to Amazon Pay' }))

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('heading', { name: 'Review your order' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Cart with 1 items/i }))
    expect(screen.getAllByText('EchoSmart Mini Speaker').length).toBeGreaterThan(0)
  })

  it('removes an item by decrementing its quantity to zero', () => {
    render(<App />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Add to cart' })[0])
    fireEvent.click(screen.getByRole('button', { name: /Cart with 1 items/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Decrease EchoSmart Mini Speaker quantity' }))
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Cart with 0 items/i })).toBeInTheDocument()
  })

  it('supports arrow-key payment method selection', () => {
    render(<App />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Add to cart' })[0])
    fireEvent.click(screen.getByRole('button', { name: /Cart with 1 items/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Proceed to Amazon Pay' }))
    fireEvent.click(screen.getByRole('button', { name: 'Choose payment method' }))

    const balance = screen.getByRole('radio', { name: /Amazon Pay balance/i })
    fireEvent.keyDown(balance, { key: 'ArrowRight' })

    expect(screen.getByRole('radio', { name: /Demo card/i })).toHaveAttribute('aria-checked', 'true')
  })
})
