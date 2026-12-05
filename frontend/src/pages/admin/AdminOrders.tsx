import { useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch, formatVND, type Order, type Meta } from '../../api'

const STATUS_LABEL: Record<string, string> = { New: 'Mới', Shipping: 'Đang giao', Completed: 'Hoàn tất', Cancelled: 'Đã huỷ' }

export default function AdminOrders() {
  const qc = useQueryClient()
  const { data: orders } = useQuery<Order[]>({ queryKey: ['admin-orders'], queryFn: () => apiFetch('/api/admin/orders') })
  const { data: meta } = useQuery<Meta>({ queryKey: ['meta'], queryFn: () => apiFetch('/api/meta') })

  const changeStatus = async (id: number, status: string) => {
    await apiFetch(`/api/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
    qc.invalidateQueries({ queryKey: ['admin-orders'] })
    qc.invalidateQueries({ queryKey: ['products'] })
  }

  return (
    <div className="page-wrap">
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem' }}>Đơn hàng</h1>
      {(!orders || orders.length === 0)
        ? <div className="empty-state"><p>Chưa có đơn hàng nào.</p></div>
        : (
          <div className="card">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--bg)' }}>
                  <th style={{ padding: '0.5rem 0.75rem' }}>Mã đơn</th>
                  <th style={{ padding: '0.5rem 0.75rem' }}>Khách</th>
                  <th style={{ padding: '0.5rem 0.75rem' }}>Tổng</th>
                  <th style={{ padding: '0.5rem 0.75rem' }}>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} style={{ borderBottom: '1px solid var(--bg)' }}>
                    <td style={{ padding: '0.5rem 0.75rem' }} className="mono">{o.code}</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>{o.customer_name}</td>
                    <td style={{ padding: '0.5rem 0.75rem' }} className="mono">{formatVND(o.total)}</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>
                      <select value={o.status} onChange={e => changeStatus(o.id, e.target.value)}
                        style={{ border: '1.5px solid var(--sea-mist)', borderRadius: 6, padding: '0.25rem 0.4rem', fontSize: '0.85rem' }}>
                        {meta?.statuses.map(s => <option key={s.code} value={s.code}>{s.name}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }
    </div>
  )
}
