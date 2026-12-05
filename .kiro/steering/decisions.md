---
inclusion: always
---

# Team decisions (fixed; treat them as answered questions)

## Workflow
- AgentWorks at Lean detail. Addons off (security essentials, property testing).
- Greenfield project: docs/ and seed/ are inputs, not code. No Codebase Analysis.
- Run only: Workspace Scan, Requirements Analysis, Delivery Planning, Implementation (one unit of work named "webshop"), Build and Verify. Skip every other stage: the stack is fixed in docs/TECH_STACK.md and the design is below.
- Code layout follows .kiro/steering/structure.md (frontend/, backend/, e2e/), not src/.
- Commit after each milestone with the message given in the plan. Never squash, amend or force-push. Never commit *.db files.
- Commits use the local git identity only: no Co-authored-by or other attribution trailers in commit messages.
- Never run `npm run dev` in the foreground and wait on it: start it in the background, check, then stop it.

## Root scripts (package.json, "workspaces": ["frontend"])
- postinstall: `uv sync`
- dev: `concurrently -k -n api,web "uv run uvicorn backend.app.main:app --reload --reload-dir backend --port 8000" "npm --workspace frontend run dev"`
- seed: `uv run python -m backend.seed`
- test: `npm run test:fe && npm run test:be && npm run test:e2e`
- test:fe: `npm --workspace frontend run test` (vitest run) ; test:be: `uv run pytest backend/tests -q` ; test:e2e: `playwright test`
- Root devDependencies: concurrently, @playwright/test.

## Backend
- pyproject.toml, uv.lock and .python-version (3.12) at the repo root. Add packages with `uv add` (fastapi, uvicorn[standard], sqlalchemy; dev: pytest, httpx). Always `uv run`, never bare python.
- SQLite file data/shop.db; the path can be overridden with env TO_DB_PATH. SQLAlchemy Core Table objects only: no ORM, no text() SQL.
- On startup: create tables; if the products table is empty, load seed/seed-products.json. backend/seed.py drops all rows (orders included) and reloads the seed.
- Read JSON with encoding="utf-8" (Windows defaults to cp1252).
- Mount seed/images at /images. Store product.image exactly as in the seed ("images/x.jpg"); the frontend uses "/" + image.
- Shipping and stock rules live only in backend/app/rules.py.

## Data model
- products: id (str; seed ids kept; new ids d11, d12, ...), name, category (seed slug: laptop, dien-thoai, may-tinh-bang, phu-kien), grade (A|B|C|Parts), battery (int 0-100; null for phu-kien), price (int VND), stock (int >= 0), description, image (nullable).
- orders: id (int pk), code (unique, "TO-YYMMDD-0001" from date and id), customer_name, phone, email, address, subtotal, shipping_fee, total, status (New|Shipping|Completed|Cancelled, default New), created_at (UTC ISO).
- order_lines: id, order_id, product_id, product_name (snapshot), quantity, unit_price (snapshot).

## Rules
- shipping_fee = 0 if subtotal >= 500_000 else 30_000. total = subtotal + shipping_fee.
- Placing an order runs in one transaction: merge duplicate lines, quantity >= 1, product exists, stock >= quantity (stock 0 = sold out, refused), prices read from the DB (never from the client), then lower the stock.
- Battery: required integer 0-100 for laptop, dien-thoai, may-tinh-bang; must be null for phu-kien.
- Checkout fields name, phone, email, address are required (trimmed). Phone ^0\d{9}$. Email ^[^@\s]+@[^@\s]+\.[^@\s]+$. Validate in the frontend (zod) and the backend.
- Moving an order to Cancelled (from any other status) puts its quantities back in stock, once.
- Search: case-insensitive on name with Python str.casefold() (SQLite LOWER/LIKE only fold ASCII). Filters: category, grade, min_battery. Sort: price_asc, price_desc, battery_desc, battery_asc (null battery last).

## API (JSON under /api)
- GET /meta -> categories and grades from the seed file, statuses
- GET /products?q=&category=&grade=&min_battery=&sort= ; GET /products/{id}
- POST /products ; PUT /products/{id} ; DELETE /products/{id}
- GET /images -> image paths available in seed/images (admin picker)
- POST /cart/quote {items:[{product_id, quantity}]} -> {lines, subtotal, shipping_fee, total, problems[]}, always 200
- POST /orders {customer:{name, phone, email, address}, items:[...]} -> 201 {code, total, ...}; 409 or 422 with a message
- GET /orders/lookup?phone= -> list, 200 even when empty
- GET /admin/orders -> newest first ; PATCH /admin/orders/{id}/status {status}
- GET /admin/overview -> {revenue (totals of non-cancelled orders, shipping included), order_count, low_stock (stock <= 3, sold out included)}

## Frontend
- Libraries: react-router@7 (install major 7 exactly: not v6, not v8), @tanstack/react-query (invalidate after every mutation so the store shows changes at once), react-hook-form + zod. Tests: vitest, @testing-library/react, jsdom.
- Vite proxies /api and /images to http://127.0.0.1:8000; the target comes from env VITE_API_TARGET when set (e2e).
- Pages: Home, Product, Cart, Checkout, Confirmation, OrderLookup, Credits, AdminProducts, AdminProductForm, AdminOrders, AdminOverview.
- Interface in Vietnamese. Category and grade names from /api/meta (seed). Status labels: New=Mới, Shipping=Đang giao, Completed=Hoàn tất, Cancelled=Đã huỷ.
- Grade meanings on the product page: A Như mới, B Trầy nhẹ, C Trầy rõ, Parts Lấy linh kiện, each with one short plain sentence.
- Money: Intl.NumberFormat('vi-VN', {style:'currency', currency:'VND'}) -> "190.000 ₫". Format only in the frontend.
- Home card: photo, name, price, grade badge, battery as a number ("Pin 92%"), no battery for phu-kien. Sold out: "Hết hàng" badge and no add button.
- Product page: photo with a credit line (author, license from seed/images/CREDITS.md), description, price, grade + meaning, battery bar with the number, stock, quantity picker 1..remaining stock, add to cart. Footer links to /credits listing every photo credit.
- Header: logo "Take Ownership", links (Cửa hàng, Tra đơn, Quản trị), cart count = sum of quantities, always visible.
- Cart: stored in localStorage as {product_id, quantity}; the amounts come from /api/cart/quote; the total quantity of a product can never exceed its stock.
- Feedback: loading states, empty states (empty cart, no results, no orders), inline field errors, a short toast after add to cart.
- No console errors: favicon, stable keys, a placeholder block for products without a photo (no broken img), client-side validation so normal flows never hit a 4xx (Chrome logs failed requests as console errors).
- data-testid on interactive elements, named {component}-{role}.

## Brand (docs/BRAND.md)
- Google Fonts: Instrument Sans (headings, body), Instrument Serif (tagline only), JetBrains Mono (prices, battery %, order codes, ids).
- Page #F0F4F5; white rounded panels and cards with no outline; no one-edge borders, no top rule line, no gradients.
- Primary button Sea Green #06D6A0 with Midnight #073B4C text. Ink #073B4C. Darken Sea Green and Marigold when used as text on light backgrounds.
- Grade badges: A #06D6A0, B #FFC145, C #F78C6B with Midnight text; Parts #118AB2 with white text. "Hết hàng" #EF476F with white text.
- Copy: short plain Vietnamese, no jargon, no exclamation marks, money always with its currency.

## Tests
- pytest (backend/tests), each test on its own temp DB through TO_DB_PATH: shipping 499_999 -> 30_000 and 500_000 -> 0; an order lowers stock; quantity above stock refused; sold out refused; a missing checkout field refused with no order created; cancel restores stock.
- Vitest (frontend/tests): money format, cart count, checkout schema.
- Playwright: playwright.config.ts at the root, testDir e2e, channel 'chrome', reuseExistingServer false, webServer array:
  1) `uv run python -m backend.seed && uv run uvicorn backend.app.main:app --port 8010` with env TO_DB_PATH=data/e2e.db
  2) `npm --workspace frontend run dev -- --port 5183 --strictPort` with env VITE_API_TARGET=http://127.0.0.1:8010
  e2e/place-order.spec.ts: home -> product -> add -> cart -> change quantity -> checkout -> confirmation shows the code; fail on any console error.
