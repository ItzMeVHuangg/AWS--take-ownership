import { useLocation, Link } from 'react-router-dom'
import { formatVND } from '../api'

export default function ConfirmationPage() {
  const { state } = useLocation() as { state: { code: string; total: number } | null }
  if (!state) return <div className="page-wrap"><p>Không tìm thấy đơn hàng.</p></div>

  return (
    <div className="page-wrap" style={{ maxWidth: 500, textAlign: 'center' }}>
      <div className="card" style={{ padding: '2.5rem', marginTop: '2rem' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>✅</div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.5rem' }}>Đặt hàng thành công</h1>
        <p style={{ color: '#4a7a8a', marginBottom: '1.25rem' }}>Chúng tôi sẽ liên hệ xác nhận đơn hàng sớm nhất.</p>
        <div style={{ background: 'var(--bg)', borderRadius: 8, padding: '1rem', marginBottom: '1.25rem' }}>
          <p style={{ fontSize: '0.85rem', color: '#6b8899', marginBottom: '0.3rem' }}>Mã đơn hàng</p>
          <p className="mono" style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '0.05em' }} data-testid="order-code">{state.code}</p>
          <p style={{ marginTop: '0.75rem', fontSize: '0.9rem' }}>Tổng: <span className="mono" style={{ fontWeight: 700 }}>{formatVND(state.total)}</span></p>
        </div>
        <Link to="/" className="btn btn-primary" style={{ display: 'inline-block' }}>Tiếp tục mua</Link>
      </div>
    </div>
  )
}
