import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { apiFetch, formatVND, type Product } from '../../api'

interface Overview { revenue: number; order_count: number; low_stock: Product[] }

export default function AdminOverview() {
  const { data } = useQuery<Overview>({ queryKey: ['admin-overview'], queryFn: () => apiFetch('/api/admin/overview') })

  return (
    <div className="page-wrap">
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem' }}>Tổng quan</h1>
      <nav style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <Link to="/admin/san-pham" className="btn btn-secondary">Sản phẩm</Link>
        <Link to="/admin/don-hang" className="btn btn-secondary">Đơn hàng</Link>
      </nav>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '0.85rem', color: '#6b8899', marginBottom: '0.3rem' }}>Doanh thu</p>
          <p className="mono" style={{ fontSize: '1.6rem', fontWeight: 700 }}>{data ? formatVND(data.revenue) : '…'}</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '0.85rem', color: '#6b8899', marginBottom: '0.3rem' }}>Số đơn</p>
          <p className="mono" style={{ fontSize: '1.6rem', fontWeight: 700 }}>{data?.order_count ?? '…'}</p>
        </div>
      </div>
      {data && data.low_stock.length > 0 && (
        <div>
          <h2 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.75rem' }}>Sắp hết hàng</h2>
          <div className="card">
            {data.low_stock.map(p => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--bg)' }}>
                <span>{p.name}</span>
                <span className="mono" style={{ color: p.stock === 0 ? 'var(--raspberry)' : 'var(--marigold)', fontWeight: 600 }}>
                  {p.stock === 0 ? 'Hết hàng' : `Còn ${p.stock}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
