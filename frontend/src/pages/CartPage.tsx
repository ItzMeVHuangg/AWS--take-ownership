import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { apiFetch, formatVND, type QuoteResult } from '../api'
import { getCart, setCart } from '../cart'

export default function CartPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState(getCart())

  useEffect(() => {
    const update = () => setItems(getCart())
    window.addEventListener('cart-updated', update)
    return () => window.removeEventListener('cart-updated', update)
  }, [])

  const { data: quote, isLoading } = useQuery<QuoteResult>({
    queryKey: ['quote', JSON.stringify(items)],
    queryFn: () => apiFetch('/api/cart/quote', { method: 'POST', body: JSON.stringify({ items }) }),
    enabled: items.length > 0,
  })

  const changeQty = (pid: string, qty: number) => {
    const updated = items.map(i => i.product_id === pid ? { ...i, quantity: qty } : i).filter(i => i.quantity > 0)
    setCart(updated)
    setItems(updated)
  }

  const remove = (pid: string) => {
    const updated = items.filter(i => i.product_id !== pid)
    setCart(updated)
    setItems(updated)
  }

  if (items.length === 0) return (
    <div className="page-wrap empty-state">
      <p>Giỏ hàng trống.</p>
      <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>Xem sản phẩm</Link>
    </div>
  )

  const lines = quote?.lines ?? []

  return (
    <div className="page-wrap" style={{ maxWidth: 700 }}>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem' }}>Giỏ hàng</h1>
      <div className="card" style={{ marginBottom: '1rem' }}>
        {lines.map(line => (
          <div key={line.product_id} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--bg)' }}>
            <div style={{ flex: 1, fontWeight: 500 }}>
              <Link to={`/san-pham/${line.product_id}`}>{line.product_name}</Link>
              <div className="mono" style={{ fontSize: '0.85rem', color: '#6b8899' }}>{formatVND(line.unit_price)} / cái</div>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
              <button className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem' }} onClick={() => changeQty(line.product_id, (items.find(i=>i.product_id===line.product_id)?.quantity??1) - 1)}>−</button>
              <span className="mono" style={{ minWidth: 28, textAlign: 'center' }}>{items.find(i=>i.product_id===line.product_id)?.quantity}</span>
              <button className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem' }} onClick={() => changeQty(line.product_id, (items.find(i=>i.product_id===line.product_id)?.quantity??1) + 1)}>+</button>
            </div>
            <span className="mono" style={{ minWidth: 100, textAlign: 'right' }}>{formatVND(line.line_total)}</span>
            <button className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }} onClick={() => remove(line.product_id)}>Xoá</button>
          </div>
        ))}
      </div>
      {quote && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span>Tạm tính</span><span className="mono">{formatVND(quote.subtotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span>Phí giao hàng</span>
            <span className="mono">{quote.shipping_fee === 0 ? 'Miễn phí' : formatVND(quote.shipping_fee)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', marginTop: '0.5rem', borderTop: '1px solid var(--bg)', paddingTop: '0.5rem' }}>
            <span>Tổng</span><span className="mono">{formatVND(quote.total)}</span>
          </div>
          {quote.problems.map((p, i) => <p key={i} className="error-msg">{p}</p>)}
        </div>
      )}
      <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}
        onClick={() => navigate('/dat-hang')} disabled={!quote || quote.lines.length === 0}>
        Đặt hàng
      </button>
    </div>
  )
}
