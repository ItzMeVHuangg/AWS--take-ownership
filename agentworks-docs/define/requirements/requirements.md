# Requirements: Take Ownership Web Shop

**Detail level**: Lean
**Source**: docs/requirements.md, docs/TECH_STACK.md, docs/BRAND.md, .kiro/steering/decisions.md, seed/seed-products.json

---

## Intent

Build a web shop for Take Ownership — a refurbished-device seller — that lets customers see device condition, battery health, and stock before buying, and lets the owner manage products and orders. The shop runs locally on the owner's computer with no deployment.

---

## Functional Requirements

### Store (customer-facing)

| ID | Requirement |
|---|---|
| FR-01 | Home page shows a grid of all products: photo, name, price, grade badge, battery % as a number. No battery shown for accessories. |
| FR-02 | Sold-out products show "Hết hàng" badge; no add-to-cart button. |
| FR-03 | Search by name, case-insensitive, handles Vietnamese characters (Python casefold). |
| FR-04 | Filter by category (laptop, dien-thoai, may-tinh-bang, phu-kien) and by grade (A, B, C, Parts). |
| FR-05 | Sort by price ascending/descending and battery descending/ascending. |
| FR-06 | Filter by minimum battery (Tất cả / 80% / 90%); accessories hidden when a minimum is set. |
| FR-07 | Product page: photo with credit line, description, price, grade + meaning, battery bar + number, stock, quantity picker (1..stock), add to cart. |
| FR-08 | Cart icon in header always shows total item count (sum of quantities). |
| FR-09 | Cart page: change quantities, remove lines, see subtotal/shipping/total; amounts from /api/cart/quote. |
| FR-10 | Total quantity of one product in cart cannot exceed its stock. |
| FR-11 | Cart persists in localStorage across page refreshes. |
| FR-12 | Checkout: name, phone, email, address — all required. Phone ^0\d{9}$. Email standard format. Inline validation errors; no order created if any field fails. |
| FR-13 | On successful checkout: confirmation page with order code and total. |
| FR-14 | Order lookup page: customer enters phone number, sees their orders with status and total. |
| FR-15 | Credits page at /credits listing all photo credits. |

### Admin (owner-facing, no login required)

| ID | Requirement |
|---|---|
| FR-16 | Products table: all products with grade, battery. Add and edit product. |
| FR-17 | Product form: battery hidden and null for phu-kien; image picker from seed/images/ or no photo. |
| FR-18 | Delete product with confirmation dialog. |
| FR-19 | Orders table: newest first; order code, customer, total, status. |
| FR-20 | Change order status. Moving to Cancelled restores stock (once). |
| FR-21 | Admin overview: revenue (non-cancelled totals incl. shipping), order count, low-stock devices (stock ≤ 3). |

### Business Rules

| ID | Rule |
|---|---|
| BR-01 | shipping_fee = 0 if subtotal ≥ 500,000 ₫ else 30,000 ₫ |
| BR-02 | total = subtotal + shipping_fee |
| BR-03 | Placing an order: runs in one DB transaction; reads prices from DB (never client); lowers stock. |
| BR-04 | Battery: required int 0–100 for laptop/dien-thoai/may-tinh-bang; must be null for phu-kien. |
| BR-05 | Sold-out (stock = 0) or over-stock quantities are refused at both cart quote and order placement. |
| BR-06 | Order code format: TO-YYMMDD-0001 |
| BR-07 | Cancelling an order restores stock exactly once. |
| BR-08 | Money displayed as "190.000 ₫" via Intl.NumberFormat('vi-VN', {style:'currency', currency:'VND'}). |

### SEO Requirements

| ID | Requirement |
|---|---|
| SEO-01 | Each page has a unique `<title>` tag: product name on product pages, category+grade on filtered home. |
| SEO-02 | Each page has a `<meta name="description">` with relevant content. |
| SEO-03 | Product pages include Open Graph tags (og:title, og:description, og:image). |
| SEO-04 | HTML uses semantic elements: `<main>`, `<nav>`, `<header>`, `<footer>`, `<article>`, `<section>`, `<h1>`–`<h3>`. |
| SEO-05 | All images have descriptive `alt` text. |
| SEO-06 | Product pages use structured data (JSON-LD: Product schema with name, description, price, image, availability). |
| SEO-07 | A `<link rel="canonical">` on each page. |
| SEO-08 | Sitemap-ready URL structure: `/`, `/san-pham/:id`, `/gio-hang`, `/dat-hang`, `/tra-don`, `/credits`, `/admin/*`. |

---

## Non-Functional Requirements (from decisions.md / TECH_STACK.md)

- Stack: React 19 + Vite + TypeScript, FastAPI, SQLite via SQLAlchemy Core — all fixed.
- Runs fully offline (only Google Fonts allowed from network).
- Data persists after restart. `npm run seed` resets to sample data.
- `npm test` runs Vitest + pytest + Playwright and passes.
- No browser console errors.
- Fonts: Instrument Sans (body/headings), Instrument Serif (tagline), JetBrains Mono (prices, codes, battery %).
- Brand colors as specified in docs/BRAND.md.

---

## Out of Scope

Sign-in, online payment, discount codes, serial numbers, image upload, email, dark mode, phone layout, deployment.

---

## Success Criteria

1. `npm install` → `npm run dev` → home shows all 10 products with correct photo/price/grade/battery.
2. Search, category filter, grade filter return correct results.
3. Full purchase flow: add → cart → change qty → checkout → confirmation with order code. Stock decreases; order appears in admin.
4. Shipping and total follow rules. Sold-out and over-stock orders refused.
5. Admin can add/edit products; store reflects changes immediately.
6. Changes survive restart. `npm run seed` restores sample data.
7. `npm test` passes (includes shipping, stock, e2e tests). No console errors.
8. UI follows docs/BRAND.md.
