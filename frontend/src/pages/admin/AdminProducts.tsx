import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch, formatVND, type Product } from '../../api'

const GRADE_COLOR: Record<string, string> = { A: 'badge-A', B: 'badge-B', C: 'badge-C', Parts: 'badge-Parts' }

export default function AdminProducts() {
  const qc = useQueryClient()
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const { data: products } = useQuery<Product[]>({
    queryKey: ['admin-products'],
    queryFn: () => apiFetch('/api/products'),
  })

  const doDelete = async (id: string) => {
    await apiFetch(`/api/products/${id}`, { method: 'DELETE' })
    qc.invalidateQueries({ queryKey: ['admin-products'] })
    qc.invalidateQueries({ queryKey: ['products'] })
    setConfirmId(null)
  }

  return (
    <div className="page-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Quản lý sản phẩm</h1>
        <Link to="/admin/san-pham/them" className="btn btn-primary">+ Thêm sản phẩm</Link>
      </div>
      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--bg)' }}>
              <th style={{ padding: '0.5rem 0.75rem' }}>Tên</th>
              <th style={{ padding: '0.5rem 0.75rem' }}>Grade</th>
              <th style={{ padding: '0.5rem 0.75rem' }}>Pin</th>
              <th style={{ padding: '0.5rem 0.75rem' }}>Giá</th>
              <th style={{ padding: '0.5rem 0.75rem' }}>Tồn</th>
              <th style={{ padding: '0.5rem 0.75rem' }}></th>
            </tr>
          </thead>
          <tbody>
            {products?.map(p => (
              <tr key={p.id} style={{ borderBottom: '1px solid var(--bg)' }}>
                <td style={{ padding: '0.5rem 0.75rem', fontWeight: 500 }}>{p.name}</td>
                <td style={{ padding: '0.5rem 0.75rem' }}><span className={`badge ${GRADE_COLOR[p.grade]}`}>{p.grade}</span></td>
                <td style={{ padding: '0.5rem 0.75rem' }} className="mono">{p.battery !== null ? `${p.battery}%` : '—'}</td>
                <td style={{ padding: '0.5rem 0.75rem' }} className="mono">{formatVND(p.price)}</td>
                <td style={{ padding: '0.5rem 0.75rem' }} className="mono">{p.stock}</td>
                <td style={{ padding: '0.5rem 0.75rem', display: 'flex', gap: '0.4rem' }}>
                  <Link to={`/admin/san-pham/${p.id}`} className="btn btn-secondary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.8rem' }}>Sửa</Link>
                  <button className="btn btn-danger" style={{ padding: '0.25rem 0.6rem', fontSize: '0.8rem' }} onClick={() => setConfirmId(p.id)}>Xoá</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {confirmId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
          <div className="card" style={{ maxWidth: 360, padding: '1.5rem', textAlign: 'center' }}>
            <p style={{ marginBottom: '1rem', fontWeight: 600 }}>Xác nhận xoá sản phẩm?</p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setConfirmId(null)}>Huỷ</button>
              <button className="btn btn-danger" onClick={() => doDelete(confirmId)}>Xoá</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
