# Noor & Veil — Abaya & Burqa E‑commerce

A full‑stack modest fashion store built on the pnpm monorepo template.

## Artifacts
- `artifacts/order-app` — React + Vite storefront (Home, Products, Product Detail, Login, Admin).
- `artifacts/api-server` — Express + Mongoose API. Mounted at `/api`.
- `artifacts/mockup-sandbox` — Component sandbox (unused for production).

## Backend
- MongoDB via Mongoose. Models: `Product`, `Order`.
- Order statuses: `Pending`, `Confirmed`, `Delivered`.
- Product categories: `Classic`, `Open`, `Kaftan`, `Casual`, `Luxury`, `Hooded`, `Modest Dress`.
- Routes:
  - `GET /api/products`, `GET /api/products/:id`, `GET /api/products/meta/categories` — public.
  - `POST/PATCH/DELETE /api/products` — admin only (Bearer JWT).
  - `POST /api/orders` — public (creates order, snapshots product, emails admin).
  - `GET /api/orders`, `PATCH /api/orders/:id/status`, `GET /api/orders/stats` — admin only.
  - `POST /api/auth/login` — returns JWT (24h).
- Email notifications via nodemailer (Gmail) on new order.
- Static product images served from `artifacts/api-server/public/images/` at `/api/images/*`.

## Frontend
- Wouter routing under `import.meta.env.BASE_URL`.
- React Query for data fetching, shadcn/ui components, Tailwind v4.
- Serif headings use Cormorant Garamond; body text uses Inter.
- Admin dashboard has tabs for Orders (list/filter/status update) and Products (CRUD).

## Secrets (already configured)
`MONGODB_URI`, `JWT_SECRET`, `SESSION_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`,
`GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_EMAIL_TO`.

## Seeding products
Products are seeded via the API on first launch using the admin credentials. A script `artifacts/api-server/src/scripts/seed.ts` is also available as a reference. Re‑seeding is idempotent (skipped if any products exist).
