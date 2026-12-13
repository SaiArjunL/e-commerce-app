import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, Banknote, CheckCircle2, ChevronDown, CreditCard, Menu, PackageCheck, Search, MapPin, ShieldCheck, ShoppingCart, Star, Wallet, X } from 'lucide-react'
import './App.css'

type Product = {
  id: number
  title: string
  price: number
  oldPrice?: number
  image: string
  rating: number
  reviews: number
  category: string
  badge?: string
}

type StoreView = 'shop' | 'amazon-pay'
type CheckoutStep = 'closed' | 'review' | 'payment' | 'confirm' | 'processing' | 'success'
type PaymentMethod = 'balance' | 'card' | 'cod'

const products: Product[] = [
  { id: 1, title: 'EchoSmart Mini Speaker', price: 49.99, oldPrice: 59.99, image: 'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=700&q=85', rating: 4.7, reviews: 28641, category: 'Electronics', badge: 'Top Deal' },
  { id: 2, title: 'Noise Cancelling Headphones', price: 129.99, oldPrice: 179.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85', rating: 4.6, reviews: 18209, category: 'Electronics', badge: 'Save 28%' },
  { id: 3, title: 'Modern Ceramic Table Lamp', price: 38.49, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=85', rating: 4.5, reviews: 8942, category: 'Home' },
  { id: 4, title: 'Classic Leather Sneaker', price: 74.95, oldPrice: 94.95, image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=700&q=85', rating: 4.4, reviews: 12388, category: 'Fashion', badge: 'Limited time' },
  { id: 5, title: 'Automatic Espresso Machine', price: 289.00, oldPrice: 349.00, image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=85', rating: 4.8, reviews: 6371, category: 'Kitchen', badge: 'Editors choice' },
  { id: 6, title: 'Fitness Smartwatch Series 8', price: 199.99, oldPrice: 249.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85', rating: 4.6, reviews: 22056, category: 'Electronics', badge: 'Deal' },
  { id: 7, title: 'Minimal Leather Backpack', price: 64.50, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85', rating: 4.7, reviews: 7815, category: 'Fashion' },
  { id: 8, title: 'Compact Home Projector', price: 159.99, oldPrice: 219.99, image: 'https://images.unsplash.com/photo-1572177812156-58036aae439c?auto=format&fit=crop&w=700&q=85', rating: 4.3, reviews: 4291, category: 'Electronics', badge: 'Save 27%' },
]

function App() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [cart, setCart] = useState<Record<number, number>>({})
  const [cartOpen, setCartOpen] = useState(false)
  const [storeView, setStoreView] = useState<StoreView>('shop')
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>('closed')
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null)
  const [orderReference, setOrderReference] = useState('')
  const [hubNotice, setHubNotice] = useState('')
  const checkoutPanelRef = useRef<HTMLElement>(null)
  const cartDrawerRef = useRef<HTMLElement>(null)
  const paymentTimerRef = useRef<number | null>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)

  const filtered = useMemo(() => products.filter((product) => {
    const matchesQuery = product.title.toLowerCase().includes(query.toLowerCase())
    const matchesCategory = category === 'All' || product.category === category
    return matchesQuery && matchesCategory
  }), [query, category])

  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)
  const cartItems = products.filter((product) => cart[product.id])
  const subtotal = cartItems.reduce((sum, product) => sum + product.price * cart[product.id], 0)
  const shipping = subtotal >= 100 || subtotal === 0 ? 0 : 7.99
  const checkoutTotal = subtotal + shipping
  const checkoutOpen = checkoutStep !== 'closed'

  const addToCart = (id: number) => setCart((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }))

  const openAmazonPay = () => {
    setCartOpen(false)
    setCheckoutStep('closed')
    setStoreView('amazon-pay')
    setQuery('')
  }

  const openCheckout = () => {
    if (!cartItems.length) return
    setCartOpen(false)
    setSelectedPaymentMethod(null)
    setCheckoutStep('review')
  }

  const closeCheckout = () => {
    if (checkoutStep === 'processing') return
    setCheckoutStep('closed')
  }

  const continueShopping = () => {
    setCheckoutStep('closed')
    setStoreView('shop')
  }

  const submitPayment = () => {
    if (!selectedPaymentMethod) return
    setCheckoutStep('processing')
    paymentTimerRef.current = window.setTimeout(() => {
      setOrderReference(`SP-${Math.floor(100000 + Math.random() * 900000)}`)
      setCart({})
      setCheckoutStep('success')
      paymentTimerRef.current = null
    }, 900)
  }

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (checkoutStep !== 'closed' && checkoutStep !== 'processing') setCheckoutStep('closed')
      else if (cartOpen) setCartOpen(false)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [cartOpen, checkoutStep])

  useEffect(() => {
    if (!cartOpen && !checkoutOpen) return

    restoreFocusRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
    const panel = checkoutOpen ? checkoutPanelRef.current : cartDrawerRef.current
    const focusable = panel?.querySelector<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
    focusable?.focus()

    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !panel) return
      const controls = Array.from(panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ))
      if (!controls.length) return

      const first = controls[0]
      const last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', trapFocus)
    return () => {
      document.removeEventListener('keydown', trapFocus)
      restoreFocusRef.current?.focus()
    }
  }, [cartOpen, checkoutOpen])

  useEffect(() => () => {
    if (paymentTimerRef.current !== null) {
      window.clearTimeout(paymentTimerRef.current)
    }
  }, [])

  return (
    <div className="store">
      <header>
        <div className="topbar">
          <button className="brand" aria-label="ShopSphere home" onClick={() => { setStoreView('shop'); setQuery(''); setCategory('All') }}>
            Shop<span>Sphere</span>
          </button>
          <button className="deliver"><MapPin size={18}/><span><small>Deliver to</small><strong>New York 10001</strong></span></button>
          <form className="search" onSubmit={(event) => event.preventDefault()}>
            <button type="button" className="search-category">All <ChevronDown size={14}/></button>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ShopSphere" aria-label="Search products"/>
            <button type="submit" className="search-button" aria-label="Search"><Search size={21}/></button>
          </form>
          <button className="account"><small>Hello, sign in</small><strong>Account & Lists</strong></button>
          <button className="orders"><small>Returns</small><strong>& Orders</strong></button>
          <button className="cart" onClick={() => setCartOpen(true)} aria-label={`Cart with ${cartCount} items`}>
            <span className="cart-count">{cartCount}</span><ShoppingCart size={28}/><strong>Cart</strong>
          </button>
        </div>
        <nav className="navstrip">
          <button className="menu"><Menu size={20}/> All</button>
          <button className="amazon-pay-nav" onClick={openAmazonPay}>Amazon Pay</button>
          {['Today’s Deals', 'Best Sellers', 'New Releases', 'Customer Service', 'Home', 'Electronics', 'Fashion', 'Gift Cards'].map((item) => (
            <button key={item} onClick={() => { setStoreView('shop'); setCategory(item === 'Home' ? 'Home' : item === 'Electronics' ? 'Electronics' : item === 'Fashion' ? 'Fashion' : 'All') }}>{item}</button>
          ))}
        </nav>
      </header>

      <main>
        {storeView === 'shop' ? <>
        <section className="hero-banner">
          <div className="hero-copy">
            <p>SPRING EDIT</p>
            <h1>Refresh your everyday</h1>
            <button onClick={() => setCategory('All')}>Shop the collection</button>
          </div>
        </section>

        <section className="category-grid" aria-label="Shop by category">
          {[
            ['Electronics', 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=500&q=80'],
            ['Home', 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=500&q=80'],
            ['Fashion', 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=500&q=80'],
            ['Kitchen', 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=500&q=80'],
          ].map(([name, image]) => (
            <button className="category-card" key={name} onClick={() => setCategory(name)}>
              <h2>{name}</h2><img src={image} alt={name}/><span>Shop now</span>
            </button>
          ))}
          <button className="amazon-pay-card" onClick={openAmazonPay}>
            <div className="amazon-pay-card-brand">Amazon <strong>Pay</strong></div>
            <h2>One wallet. Every checkout.</h2>
            <p>Use a saved demo method or balance for a fast, secure-feeling checkout.</p>
            <span>Explore Amazon Pay</span>
          </button>
        </section>

        <section className="products-section">
          <div className="section-heading"><div><p>Featured today</p><h2>{category === 'All' ? 'Popular products' : category}</h2></div><span>{filtered.length} items</span></div>
          {filtered.length ? (
            <div className="product-grid">
              {filtered.map((product) => (
                <article className="product-card" key={product.id}>
                  {product.badge && <div className="deal-badge">{product.badge}</div>}
                  <div className="product-image"><img src={product.image} alt={product.title}/></div>
                  <h3>{product.title}</h3>
                  <div className="rating"><span>{product.rating}</span>{[1,2,3,4,5].map((star) => <Star key={star} size={13} fill={star <= Math.round(product.rating) ? '#f4a900' : 'none'} />)}<span>({product.reviews.toLocaleString()})</span></div>
                  <div className="price"><span>$</span>{product.price.toFixed(2)}{product.oldPrice && <del>${product.oldPrice.toFixed(2)}</del>}</div>
                  <button className="add-button" onClick={() => addToCart(product.id)}>Add to cart</button>
                </article>
              ))}
            </div>
          ) : <div className="empty-results"><h2>No products found</h2><p>Try another search or category.</p></div>}
        </section>
        </> : (
          <section className="amazon-pay-hub" aria-label="Amazon Pay">
            <div className="amazon-pay-toolbar">
              <button className="back-button" onClick={() => setStoreView('shop')}><ArrowLeft size={18}/> Back to ShopSphere</button>
              <span className="demo-pill">Demo experience</span>
            </div>
            <div className="amazon-pay-heading">
              <div className="amazon-pay-logo">Amazon <strong>Pay</strong></div>
              <p>Manage demo funds, rewards, and recent activity.</p>
            </div>
            {hubNotice && <div className="hub-notice" role="status">{hubNotice}</div>}
            <div className="amazon-pay-summary-grid">
              <article className="pay-summary-card">
                <span>Your balance</span>
                <strong>$250.00</strong>
                <small>Demo balance</small>
              </article>
              <article className="pay-summary-card">
                <span>Reward points</span>
                <strong>1,250</strong>
                <small>Worth $12.50 on this demo</small>
              </article>
              <article className="pay-summary-card cashback">
                <span>Cashback</span>
                <strong>$18.42</strong>
                <small>Available this month</small>
              </article>
            </div>
            <div className="amazon-pay-actions" aria-label="Amazon Pay actions">
              <button onClick={() => cartItems.length ? openCheckout() : setHubNotice('Add an item to your cart before starting payment.')}>
                <Wallet size={22}/><span><strong>Pay</strong><small>Checkout with Pay</small></span>
              </button>
              <button onClick={() => setHubNotice('Adding money is unavailable in this demo.')}>
                <CreditCard size={22}/><span><strong>Add money</strong><small>View demo methods</small></span>
              </button>
              <button onClick={() => setHubNotice('Gift card balances are not available in this demo.')}>
                <Banknote size={22}/><span><strong>Gift cards</strong><small>View balance</small></span>
              </button>
            </div>
            <article className="transaction-panel">
              <div className="transaction-heading"><h2>Recent activity</h2><button onClick={() => setHubNotice('All demo transactions are shown below.')}>View all</button></div>
              <div className="transaction-list">
                <div className="transaction-row"><span className="transaction-icon"><ShoppingCart size={18}/></span><div><strong>Spring essentials</strong><small>Completed · Demo order SP-102841</small></div><b>-$84.50</b></div>
                <div className="transaction-row"><span className="transaction-icon"><CreditCard size={18}/></span><div><strong>Demo balance top-up</strong><small>Completed · Account credit</small></div><b className="positive">+$100.00</b></div>
              </div>
            </article>
          </section>
        )}
      </main>

      {cartOpen && (
        <div className="cart-overlay" onMouseDown={() => setCartOpen(false)}>
          <aside ref={cartDrawerRef} className="cart-drawer" onMouseDown={(event) => event.stopPropagation()}>
            <div className="drawer-head"><h2>Your cart</h2><button onClick={() => setCartOpen(false)} aria-label="Close cart"><X/></button></div>
            {cartItems.length ? <>
              <div className="cart-items">{cartItems.map((product) => (
                <div className="cart-item" key={product.id}><img src={product.image} alt=""/><div><h3>{product.title}</h3><p>${product.price.toFixed(2)}</p><div className="quantity"><button aria-label={`Decrease ${product.title} quantity`} onClick={() => setCart((current) => ({ ...current, [product.id]: Math.max(0, current[product.id] - 1) }))}>−</button><span>{cart[product.id]}</span><button aria-label={`Increase ${product.title} quantity`} onClick={() => addToCart(product.id)}>+</button></div></div></div>
              ))}</div>
              <div className="subtotal"><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
              <button className="checkout" onClick={openCheckout}>Proceed to Amazon Pay</button>
            </> : <div className="cart-empty"><ShoppingCart size={48}/><h3>Your cart is empty</h3><button onClick={() => setCartOpen(false)}>Continue shopping</button></div>}
          </aside>
        </div>
      )}

      {checkoutStep !== 'closed' && (
        <div className="checkout-overlay" role="dialog" aria-modal="true" aria-label="Amazon Pay checkout" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeCheckout()
        }}>
          <section ref={checkoutPanelRef} className="checkout-panel" tabIndex={-1}>
            {checkoutStep !== 'success' && checkoutStep !== 'processing' && (
              <div className="checkout-head">
                <button className="checkout-back" onClick={closeCheckout} aria-label="Close checkout"><X size={20}/></button>
                <div className="checkout-logo">Amazon <strong>Pay</strong></div>
                <span>Secure demo checkout</span>
              </div>
            )}

            {checkoutStep !== 'processing' && checkoutStep !== 'success' && (
              <div className="checkout-progress" aria-label="Checkout progress">
                {['review', 'payment', 'confirm'].map((step, index) => {
                  const activeIndex = checkoutStep === 'review' ? 0 : checkoutStep === 'payment' ? 1 : 2
                  return <div className={index <= activeIndex ? 'active' : ''} key={step}><span>{index + 1}</span><small>{step}</small></div>
                })}
              </div>
            )}

            {checkoutStep === 'review' && (
              <div className="checkout-content">
                <p className="checkout-eyebrow">Step 1 of 3</p>
                <h1>Review your order</h1>
                <div className="review-items">
                  {cartItems.map((product) => (
                    <div className="review-item" key={product.id}>
                      <img src={product.image} alt="" />
                      <div><strong>{product.title}</strong><small>Qty: {cart[product.id]}</small></div>
                      <b>${(product.price * cart[product.id]).toFixed(2)}</b>
                    </div>
                  ))}
                </div>
                <div className="checkout-totals">
                  <div><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
                  <div><span>Shipping</span><strong>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</strong></div>
                  <div className="checkout-total"><span>Total</span><strong>${checkoutTotal.toFixed(2)}</strong></div>
                </div>
                <button className="checkout-primary" onClick={() => setCheckoutStep('payment')}>Choose payment method</button>
              </div>
            )}

            {checkoutStep === 'payment' && (
              <div className="checkout-content">
                <p className="checkout-eyebrow">Step 2 of 3</p>
                <h1>Choose payment method</h1>
                <div className="payment-options" role="radiogroup" aria-label="Payment method">
                  {([
                    ['balance', 'Amazon Pay balance', '$250.00 available', <Wallet key="balance" size={21}/>],
                    ['card', 'Demo card', 'Visa ending in 4242', <CreditCard key="card" size={21}/>],
                    ['cod', 'Cash on delivery', 'Pay when your order arrives', <Banknote key="cod" size={21}/>],
                  ] as [PaymentMethod, string, string, ReactNode][]).map(([id, title, detail, icon]) => (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selectedPaymentMethod === id}
                      className={`payment-option ${selectedPaymentMethod === id ? 'selected' : ''}`}
                      key={id}
                      onClick={() => setSelectedPaymentMethod(id)}
                      onKeyDown={(event) => {
                        if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(event.key)) return
                        event.preventDefault()
                        const methods: PaymentMethod[] = ['balance', 'card', 'cod']
                        const currentIndex = methods.indexOf(id)
                        const delta = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1
                        const nextIndex = (currentIndex + delta + methods.length) % methods.length
                        setSelectedPaymentMethod(methods[nextIndex])
                        const options = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('.payment-option')
                        options?.[nextIndex]?.focus()
                      }}
                    >
                      <span className="payment-icon">{icon}</span>
                      <span><strong>{title}</strong><small>{detail}</small></span>
                      <span className="radio-mark">{selectedPaymentMethod === id && <span/>}</span>
                    </button>
                  ))}
                </div>
                <div className="checkout-actions">
                  <button className="checkout-secondary" onClick={() => setCheckoutStep('review')}>Back</button>
                  <button className="checkout-primary" disabled={!selectedPaymentMethod} onClick={() => setCheckoutStep('confirm')}>Review & continue</button>
                </div>
              </div>
            )}

            {checkoutStep === 'confirm' && (
              <div className="checkout-content">
                <p className="checkout-eyebrow">Step 3 of 3</p>
                <h1>Confirm payment</h1>
                <div className="confirm-card">
                  <div className="confirm-row"><span>Payment method</span><strong>{selectedPaymentMethod === 'balance' ? 'Amazon Pay balance' : selectedPaymentMethod === 'card' ? 'Demo card · 4242' : 'Cash on delivery'}</strong></div>
                  <div className="confirm-row"><span>Deliver to</span><strong>New York 10001</strong></div>
                  <div className="confirm-row"><span>Order total</span><strong>${checkoutTotal.toFixed(2)}</strong></div>
                </div>
                <div className="demo-warning"><ShieldCheck size={18}/><span>No real payment will be charged. This is a mock checkout.</span></div>
                <div className="checkout-actions">
                  <button className="checkout-secondary" onClick={() => setCheckoutStep('payment')}>Back</button>
                  <button className="checkout-primary" onClick={submitPayment}>Place demo order</button>
                </div>
              </div>
            )}

            {checkoutStep === 'processing' && (
              <div className="checkout-processing" aria-live="polite">
                <span className="processing-spinner"/>
                <h1>Processing Amazon Pay</h1>
                <p>Confirming your demo order…</p>
              </div>
            )}

            {checkoutStep === 'success' && (
              <div className="checkout-success" aria-live="polite">
                <div className="success-icon"><CheckCircle2 size={42}/></div>
                <p className="checkout-eyebrow">Order confirmed</p>
                <h1>Thank you for your order</h1>
                <p>Your demo payment was approved.</p>
                <div className="success-details">
                  <div><PackageCheck size={20}/><span><small>Order reference</small><strong>{orderReference}</strong></span></div>
                  <div><MapPin size={20}/><span><small>Estimated delivery</small><strong>3–5 business days</strong></span></div>
                </div>
                <button className="checkout-primary" onClick={continueShopping}>Continue shopping</button>
                <button className="checkout-success-link" onClick={openAmazonPay}>View Amazon Pay activity</button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

export default App
