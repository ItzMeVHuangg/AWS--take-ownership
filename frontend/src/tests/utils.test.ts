import { describe, it, expect } from 'vitest'
import { formatVND } from '../api'
import { getCart, setCart, cartCount } from '../cart'

describe('formatVND', () => {
  it('formats 190000 as Vietnamese dong', () => {
    const r = formatVND(190000)
    expect(r).toContain('190')
    expect(r).toContain('₫')
  })

  it('formats 0 as 0 dong', () => {
    const r = formatVND(0)
    expect(r).toContain('₫')
  })
})

describe('cartCount', () => {
  it('returns sum of quantities', () => {
    setCart([
      { product_id: 'd01', quantity: 2 },
      { product_id: 'd02', quantity: 3 },
    ])
    expect(cartCount()).toBe(5)
  })

  it('returns 0 for empty cart', () => {
    setCart([])
    expect(cartCount()).toBe(0)
  })
})
