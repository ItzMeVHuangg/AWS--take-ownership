import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer style={{ marginTop: '3rem', background: 'white', padding: '1.5rem 1rem', textAlign: 'center', fontSize: '0.85rem', color: '#6b8899' }}>
      <p>Take Ownership — thiết bị đã kiểm tra, giá minh bạch.</p>
      <p style={{ marginTop: '0.4rem' }}>
        <Link to="/credits" style={{ color: 'var(--cerulean)' }}>Nguồn ảnh</Link>
      </p>
    </footer>
  )
}
