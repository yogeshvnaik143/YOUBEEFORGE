# YouBeeForge Studio

A complete client-side web studio management application for **YouBeeForge**, combining a PIN-protected workspace, a 20-page A4 document & certificate generator, custom line-item billing in INR, an automated portfolio showcase, and a revenue & client ledger dashboard.

## Features

- **Admin PIN Lock Screen**: Blocks workspace access and prevents printing until unlocked (default PIN: `1334`, configurable via `VITE_ADMIN_PIN` or Studio Settings).
- **20-Page A4 Document & Certificate Suite**: Multi-select checkboxes (`P01`–`P20`) plus 4 quick presets (*Starter Pack*, *Legal & Certificates Pack*, *Renewal Pack*, *Select All 20 Pages*), Indian e-Stamp paper top margin slider (`0–100 mm`), and exact `210mm × 297mm` `@media print` layout.
- **Custom Line-Item Billing (₹ INR)**: Unlimited line items with auto-calculated Subtotal, Discount, Grand Total, Advance Paid, and Balance Due.
- **Automated Portfolio Showcase**: Filterable project gallery with live domain links, registrar/hosting metadata, and one-click loading back into the studio.
- **Revenue & Client Ledger**: Auto-calculated INR KPIs, monthly collections bar chart, live search, one-click *Mark Paid*, and JSON backup export/import.

## Local Development

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start local Vite development server on port 3000.
- `npm run build` — Build production static bundle into `dist/`.
- `npm run lint` — Run strict TypeScript typechecking (`tsc --noEmit`).
- `npm test` — Run unit tests (`tsx --test src/utils/billing.test.ts`).

## Environment Variables

Copy `.env.example` to `.env` to customize the default 4-digit lock screen PIN:

```env
VITE_ADMIN_PIN="1334"
```

> **Security Note**: Because YouBeeForge Studio runs entirely in the browser with `localStorage` persistence, the PIN screen provides local privacy protection rather than server-enforced authentication. Always export `.json` backups regularly.

## Deployment (Netlify / Vercel)

Both `netlify.toml` and `vercel.json` are pre-configured with SPA rewrites and standard browser security headers. Connect the repository, set build command `npm run build` and output directory `dist`, and deploy.
