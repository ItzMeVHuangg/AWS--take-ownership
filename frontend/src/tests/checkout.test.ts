import { describe, it, expect } from 'vitest'
import { z } from 'zod'

const checkoutSchema = z.object({
  name: z.string().trim().min(1),
  phone: z.string().regex(/^0\d{9}$/),
  email: z.string().regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/),
  address: z.string().trim().min(1),
})

describe('checkout schema', () => {
  it('accepts valid data', () => {
    const r = checkoutSchema.safeParse({
      name: 'Nguyen Van A', phone: '0901234567', email: 'a@b.com', address: 'HN',
    })
    expect(r.success).toBe(true)
  })

  it('rejects short phone', () => {
    const r = checkoutSchema.safeParse({
      name: 'A', phone: '090123456', email: 'a@b.com', address: 'HN',
    })
    expect(r.success).toBe(false)
  })

  it('rejects phone not starting with 0', () => {
    const r = checkoutSchema.safeParse({
      name: 'A', phone: '1901234567', email: 'a@b.com', address: 'HN',
    })
    expect(r.success).toBe(false)
  })

  it('rejects invalid email', () => {
    const r = checkoutSchema.safeParse({
      name: 'A', phone: '0901234567', email: 'notanemail', address: 'HN',
    })
    expect(r.success).toBe(false)
  })

  it('rejects empty name', () => {
    const r = checkoutSchema.safeParse({
      name: '  ', phone: '0901234567', email: 'a@b.com', address: 'HN',
    })
    expect(r.success).toBe(false)
  })
})
