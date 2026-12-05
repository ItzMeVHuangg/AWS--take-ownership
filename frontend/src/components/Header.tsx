import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { cartCount } from '../cart'

export default function Header() {
  const [count, setCount] = useState(cartCount())

  useEffect(() => {
    const update = () => setCount(cartCount())
    window.addEventListener('cart-updated', update)
    return () => window.removeEventListener('cart-updated', update)
  }, [])

  return (
    <header style={{ background: 'white', borderBottom: 'none', boxShadow: '0 1px 8px rgba(7,59,76,0.07)' }}>
      <nav style={{ maxWidth: 1200, margin: '0 auto', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <Link to="/" style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--ink)', letterSpacing: '-0.02em' }}>
          Take Ownership
        </Link>
        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.95rem', marginLeft: 'auto', alignItems: 'center' }}>
          <Link to="/">Cửa hàng</Link>
          <Link to="/tra-don">Tra đơn</Link>
          <Link to="/admin">Quản trị</Link>
          <Link to="/gio-hang" data-testid="header-cart" style={{ position: 'relative' }}>
            🛒
            {count > 0 && (
              <span data-testid="cart-count" style={{
                position: 'absolute', top: -8, right: -8,
                background: 'var(--raspberry)', color: 'white',
                borderRadius: '50%', width: 18, height: 18,
                fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-mono)', fontWeight: 700
              }}>{count}</span>
            )}
          </Link>
        </div>
      </nav>
    </header>
  )
}
