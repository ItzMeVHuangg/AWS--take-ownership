# Take Ownership: Submission

## Team
- ItzMeVHuangg

## Open the app
Run `npm install`, then `npm run dev`, then open http://localhost:5173 (admin at http://localhost:5173/admin).

## Commands
- `npm install`: installs the frontend and runs `uv sync` for the backend
- `npm run dev`: starts FastAPI on port 8000 and Vite on port 5173
- `npm run seed`: resets the database to the 10 sample devices and deletes every order
- `npm test`: runs Vitest, pytest and the Playwright end-to-end order test

## Extras built
- Sort by price or battery on the home page
- Cart persists across browser refreshes (localStorage)
- Phone and email validation at checkout (10-digit phone starting with 0, standard email)
- Delete a product in admin with confirmation dialog
- Change order status in admin; moving to Cancelled restores stock
- Order lookup by phone number at /tra-don
- Admin overview: revenue (non-cancelled orders, shipping included), order count, low-stock devices
- Own feature: minimum battery filter on home page (Tất cả / 80% / 90%), so customers can find only devices that meet their battery threshold

## SEO
Every page has a unique title and meta description. Product pages include Open Graph tags, JSON-LD Product schema (name, price, availability, image), semantic HTML (main/nav/header/footer/article), descriptive alt text on all images, and canonical links.

## AgentWorks documents
- agentworks-docs/define/requirements/requirements.md
- agentworks-docs/define/plans/execution-plan.md
- agentworks-docs/audit.md

## Extra setup
- Google Chrome must be installed for `npm test` (Playwright runs in it)
- Node.js 22.12 or later and uv required

## Not finished
Nothing known at submission time.
