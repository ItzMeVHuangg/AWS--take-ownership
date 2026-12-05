export const BASE = ''

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(BASE + path, { headers: { 'Content-Type': 'application/json' }, ...init })
  if (!r.ok) {
    const err = await r.json().catch(() => ({ detail: r.statusText }))
    throw new Error(err.detail || r.statusText)
  }
  return r.json()
}

export interface Product {
  id: string; name: string; category: string; grade: string
  battery: number | null; price: number; stock: number
  description: string | null; image: string | null
}

export interface OrderLine { product_id: string; product_name: string; quantity: number; unit_price: number; line_total: number }
export interface QuoteResult { lines: OrderLine[]; subtotal: number; shipping_fee: number; total: number; problems: string[] }
export interface Order { id: number; code: string; customer_name: string; phone: string; email: string; address: string; subtotal: number; shipping_fee: number; total: number; status: string; created_at: string }
export interface Meta { categories: {slug:string;name:string}[]; grades: {code:string;name:string}[]; statuses: {code:string;name:string}[] }

export const formatVND = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
