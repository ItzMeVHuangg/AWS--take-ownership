export interface CartItem { product_id: string; quantity: number }

const KEY = 'to_cart'

export function getCart(): CartItem[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
}

export function setCart(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items))
  window.dispatchEvent(new Event('cart-updated'))
}

export function addToCart(product_id: string, quantity: number, maxStock: number) {
  const cart = getCart()
  const existing = cart.find(i => i.product_id === product_id)
  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, maxStock)
  } else {
    cart.push({ product_id, quantity: Math.min(quantity, maxStock) })
  }
  setCart(cart)
}

export function cartCount(): number {
  return getCart().reduce((s, i) => s + i.quantity, 0)
}
