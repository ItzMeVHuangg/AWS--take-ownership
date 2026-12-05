import { useState } from 'react'
import { apiFetch, formatVND, type Order } from '../api'

const STATUS_LABEL: Record<string, string> = { New: 'Mới', Shipping: 'Đang giao', Completed: 'Hoàn tất', Cancelled: 'Đã huỷ' }

export default function OrderLookup() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [loading, setLoading] = useState(false)

  const lookup = async () => {
    setLoading(true)
    const res = await apiFetch<Order[]>(`/api/orders/lookup?phone=${encodeURIComponent(phone)}`)
    setOrders(res)
    setLoading(false)
  }

  return (
    <div className="page-wrap" style={{ maxWidth: 600 }}>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem' }}>Tra đơn hàng</h1>
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Nhập số điện thoại…"
          style={{ flex: 1, padding: '0.5rem 0.75rem', borderRadius: 8, border: '1.5px solid var(--sea-mist)' }}
          data-testid="lookup-phone" />
        <button className="btn btn-primary" onClick={lookup} disabled={!phone || loading}>Tra</button>
      </div>
      {orders !== null && (
        orders.length === 0
          ? <div className="empty-state"><p>Không tìm thấy đơn hàng nào.</p></div>
          : orders.map(o => (
            <div key={o.id} className="card" style={{ marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <span className="mono" style={{ fontWeight: 700 }}>{o.code}</span>
                <span style={{ fontSize: '0.85rem', color: '#6b8899' }}>{STATUS_LABEL[o.status] ?? o.status}</span>
              </div>
              <span className="mono">{formatVND(o.total)}</span>
            </div>
          ))
      )}
    </div>
  )
}
