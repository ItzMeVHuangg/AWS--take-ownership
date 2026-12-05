import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { apiFetch, formatVND, type Product, type Meta } from '../api'

const GRADE_MEANING: Record<string, string> = { A: 'Như mới', B: 'Trầy nhẹ', C: 'Trầy rõ', Parts: 'Lấy linh kiện' }

export default function Home() {
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sort, setSort] = useState('')
  const [minBattery, setMinBattery] = useState('')

  const { data: meta } = useQuery<Meta>({ queryKey: ['meta'], queryFn: () => apiFetch('/api/meta') })

  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (category) params.set('category', category)
  if (grade) params.set('grade', grade)
  if (sort) params.set('sort', sort)
  if (minBattery) params.set('min_battery', minBattery)

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ['products', q, category, grade, sort, minBattery],
    queryFn: () => apiFetch(`/api/products?${params}`),
  })

  const title = [category && meta?.categories.find(c=>c.slug===category)?.name, grade && `Grade ${grade}`].filter(Boolean).join(' · ')

  return (
    <>
      <Helmet>
        <title>{title ? `${title} — Take Ownership` : 'Take Ownership — Thiết bị tân trang uy tín'}</title>
        <meta name="description" content="Mua laptop, điện thoại, máy tính bảng đã qua kiểm tra. Giá rõ ràng, tình trạng minh bạch." />
        <link rel="canonical" href={`${window.location.origin}/`} />
      </Helmet>
      <div className="page-wrap">
        <h1 style={{ fontSize: '1.7rem', fontWeight: 700, marginBottom: '1.25rem' }}>Cửa hàng</h1>

        {/* Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <input
            data-testid="search-input"
            value={q} onChange={e => setQ(e.target.value)}
            placeholder="Tìm theo tên…"
            style={{ padding: '0.5rem 0.75rem', borderRadius: 8, border: '1.5px solid var(--sea-mist)', flex: '1 1 180px', minWidth: 140 }}
          />
          <select value={category} onChange={e => setCategory(e.target.value)} data-testid="filter-category"
            style={{ padding: '0.5rem 0.75rem', borderRadius: 8, border: '1.5px solid var(--sea-mist)' }}>
            <option value="">Tất cả danh mục</option>
            {meta?.categories.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
          <select value={grade} onChange={e => setGrade(e.target.value)} data-testid="filter-grade"
            style={{ padding: '0.5rem 0.75rem', borderRadius: 8, border: '1.5px solid var(--sea-mist)' }}>
            <option value="">Tất cả grade</option>
            {meta?.grades.map(g => <option key={g.code} value={g.code}>{g.name}</option>)}
          </select>
          <select value={minBattery} onChange={e => setMinBattery(e.target.value)} data-testid="filter-battery"
            style={{ padding: '0.5rem 0.75rem', borderRadius: 8, border: '1.5px solid var(--sea-mist)' }}>
            <option value="">Pin từ: Tất cả</option>
            <option value="80">Pin từ 80%</option>
            <option value="90">Pin từ 90%</option>
          </select>
          <select value={sort} onChange={e => setSort(e.target.value)} data-testid="filter-sort"
            style={{ padding: '0.5rem 0.75rem', borderRadius: 8, border: '1.5px solid var(--sea-mist)' }}>
            <option value="">Sắp xếp</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
            <option value="battery_desc">Pin cao nhất</option>
            <option value="battery_asc">Pin thấp nhất</option>
          </select>
        </div>

        {isLoading && <p>Đang tải…</p>}
        {!isLoading && products?.length === 0 && (
          <div className="empty-state"><p>Không tìm thấy sản phẩm nào.</p></div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
          {products?.map(p => (
            <article key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link to={`/san-pham/${p.id}`}>
                {p.image
                  ? <img src={`/${p.image}`} alt={p.name} style={{ width: '100%', height: 160, objectFit: 'contain', borderRadius: 8 }} />
                  : <div style={{ width: '100%', height: 160, background: 'var(--bg)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>Không có ảnh</div>
                }
              </Link>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                <span className={`badge badge-${p.grade}`}>{GRADE_MEANING[p.grade] ?? p.grade}</span>
                {p.stock === 0 && <span className="badge badge-sold">Hết hàng</span>}
              </div>
              <Link to={`/san-pham/${p.id}`} style={{ fontWeight: 600 }}>{p.name}</Link>
              {p.battery !== null && p.category !== 'phu-kien' && (
                <span className="mono" style={{ fontSize: '0.85rem', color: '#4a7a8a' }}>Pin {p.battery}%</span>
              )}
              <span className="mono" style={{ fontWeight: 700, color: 'var(--ink)' }}>{formatVND(p.price)}</span>
            </article>
          ))}
        </div>
      </div>
    </>
  )
}
