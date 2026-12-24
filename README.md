# weprint-storefront

Storefront and admin prototype for WePrint Marketing, built with Next.js (App Router), TypeScript and Tailwind CSS.

Sample data only: cart, orders and quotes are saved in the browser's localStorage. No payments are taken and no vendor APIs are called.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 for the store and http://localhost:3000/admin for the staff admin.

## What's included

- **Store:** catalog (21 products), print and apparel configurators with live pricing, artwork upload with preflight, cart, 3-step checkout, account, proof approval, order tracking, quote requests, help.
- **Admin (`/admin`):** overview, orders with next-step actions (review, proof, production, shipping), quotes, products and vendor routing, customers, vendor integration status.

## Demo flow

1. Place an order in the store.
2. In `/admin/orders`, start the artwork review and send a proof.
3. In `/account/orders/<id>`, approve the proof or request changes.
4. Back in admin, submit to production, then mark it shipped.

Use **Reset demo data** in the admin sidebar to restore the starting data.
