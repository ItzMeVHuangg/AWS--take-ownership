# Execution Plan

**Unit of work**: webshop
**Detail level**: Lean
**Stages**: Workspace Scan → Requirements Analysis → Delivery Planning → Implementation (webshop) → Build and Verify

---

## Stages Executed

| Stage | Decision | Reason |
|---|---|---|
| Workspace Scan | ✅ Run | Always |
| Codebase Analysis | ⏭ Skip | Greenfield — docs/ and seed/ are inputs only |
| Requirements Analysis | ✅ Run (Lean) | Always — simple clear request |
| User Stories | ⏭ Skip | Lean, single team, design fully specified |
| Delivery Planning | ✅ Run | Always |
| Solution Design | ⏭ Skip | Full design in decisions.md |
| Work Breakdown | ⏭ Skip | Single unit of work |
| Functional Design | ⏭ Skip | Data model and API in decisions.md |
| Non-Functional Requirements | ⏭ Skip | Stack fixed in TECH_STACK.md |
| NFR Design | ⏭ Skip | NFR skipped |
| Infrastructure Design | ⏭ Skip | Local only, no cloud |
| Implementation (webshop) | ✅ Run | Always — 5 milestones |
| Build and Verify | ✅ Run | Always |

---

## Implementation Plan — unit: webshop

### M1 Skeleton ✅ Partial
- [x] `package.json` at root with 4 npm scripts, workspaces: ["frontend"], devDeps: concurrently, @playwright/test
- [x] `pyproject.toml`, `.python-version` (3.12), `uv.lock` via `uv sync`
- [x] `backend/app/db.py` — SQLAlchemy Core tables (products, orders, order_lines), auto-seed on empty DB
- [x] `backend/app/rules.py` — shipping and stock rules only
- [x] `backend/app/main.py` — FastAPI app: /api/meta, /api/products, /api/products/{id}, POST /api/products, PUT, DELETE, /api/images, /api/cart/quote, /api/orders, /api/orders/lookup, /api/admin/orders, PATCH status, /api/admin/overview; /images static mount
- [x] `backend/seed.py` — drops all rows, reloads seed
- [x] `backend/tests/test_rules.py` — 8 pytest tests (shipping thresholds, stock, cancel-restore); all passing
- [ ] Frontend Vite React TS scaffold in `frontend/`
- [ ] Brand CSS (fonts, colors, variables), favicon
- [ ] React Router v7, TanStack Query wired up
- [ ] Header (logo, nav links, cart count), Footer (credits link)
- [ ] `git commit -m "Build: skeleton with the four npm commands and products API"`

### M2 Store
- [ ] Home page: product grid, search, category/grade filters, sort, min_battery filter, sold-out badge
- [ ] Product page: photo + credit line, grade+meaning, battery bar+number, stock, quantity picker, add to cart
- [ ] Cart state in localStorage; header cart count = sum of quantities
- [ ] `/credits` page listing all photo credits
- [ ] SEO: `<title>`, `<meta description>`, semantic HTML, alt text, JSON-LD on product pages, og tags, canonical
- [ ] `git commit -m "Build: store home, product page and cart"`

### M3 Cart + Checkout + Rules
- [ ] Cart page: quote from /api/cart/quote, change qty, remove lines, subtotal/shipping/total
- [ ] Checkout page: react-hook-form + zod, 4 required fields, phone+email validation
- [ ] Confirmation page with order code and total
- [ ] (Backend tests already cover rules — all 8 passing)
- [ ] `git commit -m "Build: cart, checkout and order rules with pytest"`

### M4 Admin
- [ ] Admin products table + add/edit form (battery hidden for phu-kien, image picker)
- [ ] Delete product with confirmation
- [ ] Admin orders table (newest first), change status (Cancelled restores stock)
- [ ] Admin overview (revenue, order count, low-stock list)
- [ ] `git commit -m "Build: admin products and orders"`

### M5 Tests
- [ ] Vitest tests: money format, cart count, checkout schema
- [ ] Playwright e2e (`e2e/place-order.spec.ts`): home → product → add → cart → qty change → checkout → confirmation; fail on console error
- [ ] `npm test` passes from root
- [ ] `git commit -m "Test: vitest, pytest and e2e passing"`

---

## Extras (built into milestones above)
| Extra | Built in |
|---|---|
| Sort by price / battery | M2 |
| Cart survives refresh (localStorage) | M2 |
| Phone + email validation | M3 |
| Delete product with confirmation | M4 |
| Change order status + cancel restores stock | M4 |
| Order lookup by phone | M3 |
| Admin overview | M4 |
| Min battery filter | M2 |

---

## Commit Schedule (target)
| Commit | Message | Target |
|---|---|---|
| #1 | Setup: challenge files and AgentWorks | ✅ Done (f5a1f22) |
| #2 | Define: requirements and plan | After this approval |
| #3 | Build: skeleton with the four npm commands and products API | M1 complete |
| #4 | Build: store home, product page and cart | M2 complete |
| #5 | Build: cart, checkout and order rules with pytest | M3 complete |
| #6 | Build: admin products and orders | M4 complete |
| #7 | Test: vitest, pytest and e2e passing | M5 complete |
| #8 | Deploy: submission | Final |
