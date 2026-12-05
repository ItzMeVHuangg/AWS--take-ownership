import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch, type Product, type Meta } from '../../api'

export default function AdminProductForm() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const isEdit = !!id

  const { data: existing } = useQuery<Product>({
    queryKey: ['product', id],
    queryFn: () => apiFetch(`/api/products/${id}`),
    enabled: isEdit,
  })
  const { data: meta } = useQuery<Meta>({ queryKey: ['meta'], queryFn: () => apiFetch('/api/meta') })
  const { data: images } = useQuery<string[]>({ queryKey: ['images'], queryFn: () => apiFetch('/api/images') })

  const [form, setForm] = useState({
    name: '', category: 'laptop', grade: 'A', battery: '', price: '', stock: '', description: '', image: '',
  })
  const [err, setErr] = useState('')

  useEffect(() => {
    if (existing) setForm({
      name: existing.name, category: existing.category, grade: existing.grade,
      battery: existing.battery !== null ? String(existing.battery) : '',
      price: String(existing.price), stock: String(existing.stock),
      description: existing.description ?? '', image: existing.image ?? '',
    })
  }, [existing])

  const isPhuKien = form.category === 'phu-kien'

  const save = async () => {
    setErr('')
    const payload = {
      name: form.name.trim(), category: form.category, grade: form.grade,
      battery: isPhuKien ? null : form.battery === '' ? null : Number(form.battery),
      price: Number(form.price), stock: Number(form.stock),
      description: form.description.trim() || null,
      image: form.image || null,
    }
    try {
      if (isEdit) await apiFetch(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
      else await apiFetch('/api/products', { method: 'POST', body: JSON.stringify(payload) })
      qc.invalidateQueries({ queryKey: ['products'] })
      qc.invalidateQueries({ queryKey: ['admin-products'] })
      navigate('/admin/san-pham')
    } catch (e: any) { setErr(e.message) }
  }

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="page-wrap" style={{ maxWidth: 560 }}>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem' }}>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
      <div className="card">
        <div className="form-group"><label>Tên</label><input value={form.name} onChange={e => set('name', e.target.value)} /></div>
        <div className="form-group">
          <label>Danh mục</label>
          <select value={form.category} onChange={e => set('category', e.target.value)}>
            {meta?.categories.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Grade</label>
          <select value={form.grade} onChange={e => set('grade', e.target.value)}>
            {meta?.grades.map(g => <option key={g.code} value={g.code}>{g.name}</option>)}
          </select>
        </div>
        {!isPhuKien && (
          <div className="form-group">
            <label>Pin (%)</label>
            <input type="number" min={0} max={100} value={form.battery} onChange={e => set('battery', e.target.value)} />
          </div>
        )}
        <div className="form-group"><label>Giá (VND)</label><input type="number" value={form.price} onChange={e => set('price', e.target.value)} /></div>
        <div className="form-group"><label>Tồn kho</label><input type="number" value={form.stock} onChange={e => set('stock', e.target.value)} /></div>
        <div className="form-group">
          <label>Mô tả</label>
          <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Ảnh</label>
          <select value={form.image} onChange={e => set('image', e.target.value)}>
            <option value="">Không có ảnh</option>
            {images?.map(img => <option key={img} value={img}>{img.replace('images/', '')}</option>)}
          </select>
        </div>
        {err && <p className="error-msg" style={{ marginBottom: '0.5rem' }}>{err}</p>}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/admin/san-pham')}>Huỷ</button>
          <button className="btn btn-primary" onClick={save}>Lưu</button>
        </div>
      </div>
    </div>
  )
}
