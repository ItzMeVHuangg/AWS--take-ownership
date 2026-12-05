import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

// inline resolver — avoids @hookform/resolvers network install
function zodResolver(schema: z.ZodTypeAny) {
  return async (data: unknown) => {
    const result = schema.safeParse(data)
    if (result.success) return { values: result.data, errors: {} }
    const errors: Record<string, { message: string; type: string }> = {}
    for (const e of result.error.errors) {
      const key = e.path.join('.') || 'root'
      if (!errors[key]) errors[key] = { message: e.message, type: 'validate' }
    }
    return { values: {}, errors }
  }
}
import { apiFetch, formatVND, type QuoteResult } from '../api'
import { getCart, setCart } from '../cart'

const schema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập họ tên'),
  phone: z.string().regex(/^0\d{9}$/, 'Số điện thoại phải có 10 chữ số, bắt đầu bằng 0'),
  email: z.string().regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, 'Email không hợp lệ'),
  address: z.string().trim().min(1, 'Vui lòng nhập địa chỉ'),
})
type FormData = z.infer<typeof schema>

export default function CheckoutPage() {
  const navigate = useNavigate()
  const items = getCart()
  const [quote, setQuote] = useState<QuoteResult | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [serverErr, setServerErr] = useState('')

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (items.length === 0) return
    apiFetch<QuoteResult>('/api/cart/quote', { method: 'POST', body: JSON.stringify({ items }) }).then(setQuote)
  }, [])

  if (items.length === 0) return <div className="page-wrap empty-state"><p>Giỏ hàng trống.</p></div>

  const onSubmit = async (data: FormData) => {
    setSubmitting(true)
    setServerErr('')
    try {
      const res = await apiFetch<{ code: string; total: number }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ customer: data, items }),
      })
      setCart([])
      navigate('/xac-nhan', { state: res })
    } catch (e: any) {
      setServerErr(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-wrap" style={{ maxWidth: 600 }}>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem' }}>Đặt hàng</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group">
          <label>Họ tên</label>
          <input {...register('name')} data-testid="checkout-name" placeholder="Nguyễn Văn A" />
          {errors.name && <p className="error-msg">{errors.name.message}</p>}
        </div>
        <div className="form-group">
          <label>Số điện thoại</label>
          <input {...register('phone')} data-testid="checkout-phone" placeholder="0901234567" />
          {errors.phone && <p className="error-msg">{errors.phone.message}</p>}
        </div>
        <div className="form-group">
          <label>Email</label>
          <input {...register('email')} data-testid="checkout-email" placeholder="email@example.com" />
          {errors.email && <p className="error-msg">{errors.email.message}</p>}
        </div>
        <div className="form-group">
          <label>Địa chỉ giao hàng</label>
          <input {...register('address')} data-testid="checkout-address" placeholder="123 Đường ABC, Quận 1, TP.HCM" />
          {errors.address && <p className="error-msg">{errors.address.message}</p>}
        </div>

        {quote && (
          <div className="card" style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
              <span>Tạm tính</span><span className="mono">{formatVND(quote.subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
              <span>Phí ship</span><span className="mono">{quote.shipping_fee === 0 ? 'Miễn phí' : formatVND(quote.shipping_fee)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem', borderTop: '1px solid var(--bg)', paddingTop: '0.5rem', marginTop: '0.3rem' }}>
              <span>Tổng</span><span className="mono">{formatVND(quote.total)}</span>
            </div>
          </div>
        )}

        {serverErr && <p className="error-msg" style={{ marginBottom: '0.75rem' }}>{serverErr}</p>}

        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={submitting}>
          {submitting ? 'Đang xử lý…' : 'Xác nhận đặt hàng'}
        </button>
      </form>
    </div>
  )
}
