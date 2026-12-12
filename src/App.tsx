import { useMemo, useState } from 'react'
import { ChevronDown, Menu, Search, MapPin, ShoppingCart, Star, X } from 'lucide-react'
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

  const filtered = useMemo(() => products.filter((product) => {
    const matchesQuery = product.title.toLowerCase().includes(query.toLowerCase())
    const matchesCategory = category === 'All' || product.category === category
    return matchesQuery && matchesCategory
  }), [query, category])

  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)
  const cartItems = products.filter((product) => cart[product.id])
  const subtotal = cartItems.reduce((sum, product) => sum + product.price * cart[product.id], 0)

  const addToCart = (id: number) => setCart((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }))

  return (
    <div className="store">
      <header>
        <div className="topbar">
          <button className="brand" aria-label="ShopSphere home" onClick={() => { setQuery(''); setCategory('All') }}>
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
          {['Today’s Deals', 'Best Sellers', 'New Releases', 'Customer Service', 'Home', 'Electronics', 'Fashion', 'Gift Cards'].map((item) => (
            <button key={item} onClick={() => setCategory(item === 'Home' ? 'Home' : item === 'Electronics' ? 'Electronics' : item === 'Fashion' ? 'Fashion' : 'All')}>{item}</button>
          ))}
        </nav>
      </header>

      <main>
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
      </main>

      {cartOpen && (
        <div className="cart-overlay" onMouseDown={() => setCartOpen(false)}>
          <aside className="cart-drawer" onMouseDown={(event) => event.stopPropagation()}>
            <div className="drawer-head"><h2>Your cart</h2><button onClick={() => setCartOpen(false)} aria-label="Close cart"><X/></button></div>
            {cartItems.length ? <>
              <div className="cart-items">{cartItems.map((product) => (
                <div className="cart-item" key={product.id}><img src={product.image} alt=""/><div><h3>{product.title}</h3><p>${product.price.toFixed(2)}</p><div className="quantity"><button onClick={() => setCart((current) => ({ ...current, [product.id]: Math.max(0, current[product.id] - 1) }))}>−</button><span>{cart[product.id]}</span><button onClick={() => addToCart(product.id)}>+</button></div></div></div>
              ))}</div>
              <div className="subtotal"><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
              <button className="checkout">Proceed to checkout</button>
            </> : <div className="cart-empty"><ShoppingCart size={48}/><h3>Your cart is empty</h3><button onClick={() => setCartOpen(false)}>Continue shopping</button></div>}
          </aside>
        </div>
      )}
    </div>
  )
}

export default App
