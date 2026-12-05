import { test, expect } from '@playwright/test'

test('place an order end to end', async ({ page }) => {
  const errors: string[] = []
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text())
  })

  // Home page - find a product in stock
  await page.goto('/')
  await expect(page.locator('article')).toHaveCount(10)

  // Click first product card that is NOT sold out
  const cards = page.locator('article')
  let productLink: any = null
  for (let i = 0; i < 10; i++) {
    const card = cards.nth(i)
    const isSoldOut = await card.locator('.badge-sold').count() > 0
    if (!isSoldOut) {
      productLink = card.locator('a').first()
      break
    }
  }
  expect(productLink).not.toBeNull()
  await productLink.click()

  // Product page - add to cart
  await expect(page.locator('[data-testid="add-to-cart"]')).toBeVisible()
  await page.locator('[data-testid="add-to-cart"]').click()

  // Cart page
  await page.goto('/gio-hang')
  await expect(page.locator('text=Giỏ hàng')).toBeVisible()

  // Checkout
  await page.locator('text=Đặt hàng').click()
  await page.fill('[data-testid="checkout-name"]', 'Test Buyer')
  await page.fill('[data-testid="checkout-phone"]', '0901234567')
  await page.fill('[data-testid="checkout-email"]', 'test@example.com')
  await page.fill('[data-testid="checkout-address"]', '123 Test Street, Ho Chi Minh City')
  await page.locator('text=Xác nhận đặt hàng').click()

  // Confirmation
  await expect(page.locator('[data-testid="order-code"]')).toBeVisible()
  const code = await page.locator('[data-testid="order-code"]').textContent()
  expect(code).toMatch(/^TO-/)

  // No console errors
  expect(errors.filter(e => !e.includes('favicon'))).toHaveLength(0)
})
