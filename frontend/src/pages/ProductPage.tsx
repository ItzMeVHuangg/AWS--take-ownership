import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch, formatVND, type Product } from '../api'
import { addToCart, getCart } from '../cart'

const GRADE_MEANING: Record<string, string> = {
  A: 'Như mới — gần như không có vết xước.',
  B: 'Trầy nhẹ — một vài vết xước nhỏ.',
  C: 'Trầy rõ — vết trầy thấy được.',
  Parts: 'Lấy linh kiện — bán để lấy phụ tùng.',
}

const CREDITS: Record<string, { author: string; license: string; url: string }> = {
  'images/macbook-air-m1.jpg': { author: 'L', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Macbook_Air_M1_Silver_PNG.png' },
  'images/thinkpad-t14.jpg': { author: 'Edvard10', license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:ThinkPad_T14.jpg' },
  'images/dell-xps-13.jpg': { author: 'Green-Curtain', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Dell_XPS_13_9350.jpg' },
  'images/iphone-13-pro.jpg': { author: 'Hajoon0102', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Back_of_the_iPhone_13_Pro.jpg' },
  'images/pixel-6.jpg': { author: 'IXTA9839', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Google_Pixel_6_Sorta_Seafoam_rear_bottom-left.jpg' },
  'images/fairphone-4.jpg': { author: 'Mirko Grünenthal', license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Fairphone_r%C3%BCckseite.jpg' },
  'images/ipad-9th-generation.jpg': { author: 'Piscopro', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:IPad_10.2%E2%80%91inch.png' },
  'images/galaxy-tab-s8-ultra.jpg': { author: 'Dylan240', license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Samsung_Galaxy_Tab_S8_Ultra.jpg' },
  'images/usb-c-charger-20w.jpg': { author: 'Imgrenb', license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Baseus_CCCP20UE_20W_USB_charger-0.jpg' },
  'images/airpods-pro.jpg': { author: 'Hajoon0102', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:AirPods_Pro_(2nd_generation).jpg' },
}

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [qty, setQty] = useState(1)
  const [toast, setToast] = useState('')

  const { data: p, isLoading } = useQuery<Product>({
    queryKey: ['product', id],
    queryFn: () => apiFetch(`/api/products/${id}`),
  })

  if (isLoading) return <div className="page-wrap"><p>Đang tải…</p></div>
  if (!p) return <div className="page-wrap"><p>Không tìm thấy sản phẩm.</p></div>

  const inCart = getCart().find(i => i.product_id === p.id)?.quantity ?? 0
  const remaining = p.stock - inCart
  const credit = p.image ? CREDITS[p.image] : null

  const handleAdd = () => {
    addToCart(p.id, qty, p.stock)
    setToast(`Đã thêm ${qty} ${p.name} vào giỏ`)
    setTimeout(() => setToast(''), 2500)
    window.dispatchEvent(new Event('cart-updated'))
  }

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description,
    image: p.image ? `${window.location.origin}/${p.image}` : undefined,
    offers: {
      '@type': 'Offer',
      price: p.price,
      priceCurrency: 'VND',
      availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <title>{p.name} — Take Ownership</title>
      <meta name="description" content={p.description ?? `${p.name}, grade ${p.grade}, giá ${formatVND(p.price)}`} />
      <meta property="og:title" content={`${p.name} — Take Ownership`} />
      <meta property="og:description" content={p.description ?? ''} />
      {p.image && <meta property="og:image" content={`${window.location.origin}/${p.image}`} />}
      <link rel="canonical" href={`${window.location.origin}/san-pham/${p.id}`} />

      <div className="page-wrap" style={{ maxWidth: 800 }}>
        <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '1rem' }}>← Quay lại</button>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div>
            {p.image
              ? <img src={`/${p.image}`} alt={p.name} style={{ width: '100%', borderRadius: 12 }} />
              : <div style={{ width: '100%', height: 280, background: 'var(--bg)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>Không có ảnh</div>
            }
            {credit && (
              <p style={{ fontSize: '0.75rem', color: '#8aabb5', marginTop: '0.4rem' }}>
                Ảnh: {credit.author} · <a href={credit.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cerulean)' }}>{credit.license}</a> (Wikimedia Commons)
              </p>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>{p.name}</h1>
            <span className={`badge badge-${p.grade}`} style={{ alignSelf: 'flex-start' }}>{p.grade}</span>
            <p style={{ fontSize: '0.9rem', color: '#4a7a8a' }}>{GRADE_MEANING[p.grade]}</p>
            {p.battery !== null && p.category !== 'phu-kien' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
                  <span>Pin</span>
                  <span className="mono" style={{ fontWeight: 600 }}>{p.battery}%</span>
                </div>
                <div style={{ background: 'var(--bg)', borderRadius: 8, height: 8 }}>
                  <div style={{ width: `${p.battery}%`, background: p.battery >= 80 ? 'var(--sea-green)' : p.battery >= 50 ? 'var(--marigold)' : 'var(--raspberry)', height: 8, borderRadius: 8 }} />
                </div>
              </div>
            )}
            <p className="mono" style={{ fontSize: '1.5rem', fontWeight: 700 }}>{formatVND(p.price)}</p>
            <p style={{ fontSize: '0.9rem' }}>
              {p.stock === 0 ? <span style={{ color: 'var(--raspberry)', fontWeight: 600 }}>Hết hàng</span> : `Còn ${p.stock} máy`}
            </p>
            {p.stock > 0 && (
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button className="btn btn-secondary" onClick={() => setQty(q => Math.max(1, q - 1))} data-testid="qty-dec">−</button>
                <span className="mono" data-testid="qty-value" style={{ minWidth: 32, textAlign: 'center' }}>{qty}</span>
                <button className="btn btn-secondary" onClick={() => setQty(q => Math.min(remaining, q + 1))} data-testid="qty-inc">+</button>
              </div>
            )}
            {p.stock > 0 && (
              <button className="btn btn-primary" onClick={handleAdd} data-testid="add-to-cart" disabled={remaining <= 0}>
                Thêm vào giỏ
              </button>
            )}
            {p.description && <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: '#3a5a68' }}>{p.description}</p>}
          </div>
        </div>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </>
  )
}
