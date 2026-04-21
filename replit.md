# Order App

## Overview

Full-stack order management app:
- Public order form (name, email, product, quantity, address)
- Admin dashboard with JWT-protected login, filters, and per-order status updates (Pending / Processing / Completed)
- New orders are persisted to MongoDB and trigger an email notification to the admin via Gmail SMTP

## Stack

- **Backend**: Express 5 (TypeScript) at `artifacts/api-server`, Mongoose for MongoDB, Nodemailer (Gmail), `jsonwebtoken` for auth
- **Frontend**: React + Vite + Tailwind + shadcn/ui at `artifacts/order-app`, wouter for routing
- **Monorepo**: pnpm workspaces, Node 24

## Pages

- `/` — order form (public)
- `/login` — admin sign-in
- `/admin` — admin dashboard (search, status filter, status update, order details)

## API

- `POST   /api/orders` — create order (public). Triggers admin email.
- `POST   /api/auth/login` — admin login → `{ token }`
- `GET    /api/orders?status=&q=` — list orders (admin only)
- `PATCH  /api/orders/:id/status` — update status (admin only)
- `GET    /api/orders/stats` — counts by status (admin only)

## Required Secrets

- `MONGODB_URI` — MongoDB connection string
- `GMAIL_USER`, `GMAIL_APP_PASSWORD` — Gmail account + 16-char App Password
- `ADMIN_EMAIL_TO` — recipient for new-order notifications
- `ADMIN_USERNAME`, `ADMIN_PASSWORD` — admin login credentials
- `JWT_SECRET` — secret for signing admin JWTs

## Run locally

- API: `pnpm --filter @workspace/api-server run dev`
- Web: `pnpm --filter @workspace/order-app run dev`

The shared proxy serves the web app at `/` and the API at `/api`.
