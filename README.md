<div align="center">
  <h1>Lapau 10.000: UMKM Consignment Catalog</h1>
  <p><b>A mobile-first catalog and ordering site for a Rp10.000 food court,<br/>
  where local UMKM partners consign their products and one product type belongs to one partner.</b></p>

  <a href="https://github.com/nekonaru/lapau10k/releases"><img src="https://img.shields.io/github/v/release/nekonaru/lapau10k?style=flat-square&color=blue" alt="Release" /></a>
  <a href="https://github.com/nekonaru/lapau10k/actions/workflows/ci.yml"><img src="https://github.com/nekonaru/lapau10k/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Platform-Web-E8621D?style=flat-square" alt="Platform" />
  <img src="https://img.shields.io/badge/Status-Active-brightgreen?style=flat-square" alt="Status" />
</div>

<br />

**English** | [Bahasa Indonesia](README.id.md)

> [!NOTE]
> Without Supabase credentials the site runs in demo mode with sample data, so you can try it with only Node.js. Admin login, saved orders and uploads need a Supabase project, see Configuration.

---

## Table of Contents

- [About](#about)
- [Screenshots](#screenshots)
- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
- [Usage](#usage)
- [Configuration](#configuration)
- [Project Structure](#project-structure)
- [Development](#development)
- [Testing](#testing)
- [Continuous Integration](#continuous-integration)
- [FAQ](#faq)
- [Author](#author)
- [Disclaimer](#disclaimer)

---

## About

**Lapau 10.000** is a web catalog and ordering system for a food court that sells every portion for Rp10.000. UMKM partners consign food and drinks, the public site shows today's menu with daily stock, and buyers order without typing everything in WhatsApp. Every order is saved in the database first, then forwarded to WhatsApp with a prefilled message, so a buyer who never presses send is still recorded. Admins manage orders, payments, the daily menu, partner submissions and commission payouts from one panel. New products are checked against the catalog with trigram similarity, so one product type can only belong to one partner.

---

## Screenshots

| Beranda | Katalog | Dashboard admin |
|:---:|:---:|:---:|
| ![Beranda](docs/screenshots/beranda.png) | ![Katalog](docs/screenshots/katalog.png) | ![Dashboard admin](docs/screenshots/admin-dashboard.png) |
| Home page | Catalog with instant filters | Admin dashboard |

---

## Features

### Public catalog

| Feature | Description |
|---------|-------------|
| **Today's menu** | Only products marked available today, with stock left, appear in the catalog |
| **Search and categories** | Search by product name or type and filter by category |
| **Product detail** | Photo, description, partner name, price, today's stock and related products |
| **Cart without login** | The cart lives in the browser, buyers need no account |
| **Order tracking** | A secret code plus token link shows one order's status without exposing other orders |
| **Partner page** | A submission form that shows the validation result right away |

### Ordering and delivery

| Feature | Description |
|---------|-------------|
| **Server-side totals** | Subtotal, zone shipping and the unique transfer code are computed in Postgres, never in the browser |
| **Stock locking** | Stock is checked and reserved in one transaction, so two buyers cannot take the last portion |
| **Delivery or pickup** | GoSend wave delivery with per-zone fees, or free pickup at the store |
| **WhatsApp handoff** | The order message is prefilled for the shift admin on duty, with a status link |
| **Expiry job** | Unpaid orders expire on schedule and their stock returns |
| **Daily reset** | A cron job resets today's stock from each product default every morning |
| **Unpaid order limit** | A phone number cannot lock stock with many unpaid orders |

### Partner submissions

| Feature | Description |
|---------|-------------|
| **Text normalization** | Lowercase, punctuation removed, filler words such as "enak" and "premium" dropped |
| **Trigram matching** | `pg_trgm` compares name and product type against the catalog, weighted by category |
| **Three outcomes** | Low score passes, middle score is marked for manual review, high score or an exact type is rejected |
| **No identity leak** | The rejection message shows the conflicting product name, never the other partner |
| **Admin review queue** | Accept creates the partner and a draft product, reject keeps a reason |
| **Same check for admins** | Adding a product in the admin panel runs the same duplicate check |

### Reviews

| Feature | Description |
|---------|-------------|
| **Verified buyer reviews** | A paid order can review each product once and the store once, using its order code and token |
| **Open reviews** | Visitors can review a product or the store without ordering; shown directly, with an optional approval mode |
| **Homepage reviews** | The latest product and store reviews appear on the home page |
| **Product ratings** | Average stars on product cards, detail pages and a dedicated reviews page |
| **Store rating** | Shown on the home page and the about page only when real reviews exist |
| **Admin moderation** | Hide, show or delete reviews, and see ratings per product |

### Admin panel

| Feature | Description |
|---------|-------------|
| **Orders** | Filters, order detail, mark paid, status changes, cancel with stock return |
| **GoSend helpers** | Copy the delivery data and open a WhatsApp reply to the buyer |
| **CSV export** | Download the filtered order list as a CSV file for bookkeeping |
| **Payment proof** | Upload a transfer proof per order, stored privately |
| **Products and categories** | Create, edit, archive, upload photos, set canonical product types |
| **Daily menu** | Quick availability toggles, today's stock, copy the menu text for sharing |
| **Partner payouts** | Monthly per-partner recap from paid orders, mark transferred with proof |
| **Shifts** | WhatsApp number and hours per shift, one login account per shift |
| **Settings** | Store info, hours, minimum order, free shipping threshold, bank account, QRIS and zone fees |

### Security and data

| Feature | Description |
|---------|-------------|
| **Auth and RLS** | Supabase Auth for admins and Row Level Security on every table |
| **Server-only money** | The browser never decides prices or totals |
| **Private status lookup** | Order data is read through a function that requires the code and token |
| **Abuse limits** | Turnstile on public forms, a limit of unpaid orders per phone, upload type and size limits |
| **Price snapshots** | Order items keep name and price snapshots, so history stays correct after product edits |
| **Privacy page** | A short policy covering only the data actually collected |

---

## Requirements

| Dependency | Minimum Version | Notes |
|------------|-----------------|-------|
| **Node.js** | 24 (tested) | LTS release, needed to run and build the project |
| **npm** | 11 | Ships with Node.js |
| **Supabase project** | Free tier is enough | Optional: needed for real data, admin login and uploads |
| **Cloudflare Turnstile** | Optional | Form protection, skipped when the keys are empty |

> [!TIP]
> Just want to look around? Demo mode needs only Node.js and npm. Open the catalog, cart and checkout with sample data.

### Never used a terminal? Start here

<details>
<summary><b>How to open a terminal on Windows</b></summary>

1. Press the **Windows** key, type `PowerShell`, then press **Enter**
2. A blue window opens. That is where you type commands
3. Every `npm ...` or `git ...` command in this guide is typed there, followed by **Enter**

</details>

---

## Installation

### Option A: Run in demo mode (easiest)

1. Clone the repository (see step 1 below)
2. Install dependencies with `npm install`
3. Start it with `npm run dev`
4. Open `http://localhost:3000`

> [!NOTE]
> Demo mode uses sample products from `src/lib/demo/data.ts` and keeps orders in memory. It is meant for trying the flow, not for real orders.

### Option B: Full setup with Supabase (for real use)

#### 1. Get the project code

<details>
<summary><b>I have Git installed</b></summary>

```bash
git clone https://github.com/nekonaru/lapau10k.git
cd lapau10k
```

</details>

<details>
<summary><b>I don't have Git</b></summary>

1. Open the repository page on GitHub
2. Click the green **`Code`** button, choose **`Download ZIP`**
3. Extract the ZIP to a folder of your choice
4. In the terminal, go into the extracted folder, for example:

```bash
cd Downloads/lapau10k-main
```

</details>

#### 2. Install dependencies and verify

```bash
npm install
npm run validate
```

> [!IMPORTANT]
> `npm run validate` runs lint, typecheck and tests. It must finish with zero errors before you continue.

#### 3. Configure Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Copy `.env.example` to `.env.local` and fill the Supabase URL and anon key
3. Run the migrations from `supabase/migrations/` in order, see [`supabase/README.md`](supabase/README.md)
4. Create an admin user in Supabase Auth and link it in `admin_users` (SQL in the same guide)

#### 4. Start the app

```bash
npm run dev
```

The site opens at `http://localhost:3000` and the admin panel at `http://localhost:3000/admin`.

A complete deployment runbook (Supabase, Vercel, Turnstile, troubleshooting) is in [`docs/DEPLOY.md`](docs/DEPLOY.md).

---

## Usage

### First launch

1. Run `npm run dev`
2. Open `http://localhost:3000` to see the catalog
3. Open `http://localhost:3000/admin` for the admin panel (needs Supabase)
4. Fill the store settings at **Pengaturan**: WhatsApp number, bank account or QRIS, shipping zones, opening hours

> [!NOTE]
> The admin UI is in Indonesian, because it is used by the store staff. The same goes for the public site.

### Everyday use

- **Buyer:** pick products, open the cart, checkout with delivery or pickup, then transfer and send the proof in the WhatsApp chat
- **Admin morning:** check today's stock, mark unavailable products, confirm the menu
- **Admin during the day:** confirm payments, copy delivery data for GoSend, move orders to processed, shipped and done
- **Admin weekly or monthly:** open **Rekap pembayaran**, pick a period, transfer each partner's share and mark it done

---

## Configuration

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key, safe in the browser because of RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only, used by cron endpoints, never exposed |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL for status links and Open Graph |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile widget, optional |
| `TURNSTILE_SECRET_KEY` | Turnstile verification, optional |
| `CRON_SECRET` | Bearer secret for the cron endpoints |

> [!NOTE]
> Business values (bank account, QRIS image, shipping zones, opening hours, minimum order, free shipping threshold, payment limit) are stored in the database and edited at `/admin/pengaturan`, not in the environment.

---

## Project Structure

```
lapau10000/
├── src/
│   ├── app/
│   │   ├── (publik)/               # public pages: home, catalog, cart, checkout, status, partner
│   │   ├── admin/
│   │   │   ├── (panel)/            # guarded admin pages
│   │   │   └── login/
│   │   ├── api/cron/              # expiry and daily stock endpoints
│   │   ├── globals.css            # Tailwind theme and brand colors
│   │   └── layout.tsx
│   ├── components/                # UI, cart, checkout, partner and admin pieces
│   └── lib/
│       ├── data/                  # Supabase queries and data entry points
│       ├── demo/                  # sample data for demo mode
│       ├── supabase/              # server and service-role clients
│       ├── similarity.ts          # normalization and trigram scoring
│       └── whatsapp.ts            # phone normalization and message builder
├── supabase/
│   ├── migrations/                # schema, RLS, functions, seed, cron jobs
│   └── README.md                  # Supabase setup steps
├── docs/
│   ├── DEPLOY.md                  # deployment runbook (English)
│   ├── DEPLOY.id.md               # deployment runbook (Bahasa Indonesia)
│   └── screenshots/               # README screenshots
├── tests/                         # Vitest unit tests
├── scripts/smoke.mjs              # starts the app and checks key pages
├── README.md                      # main documentation (English)
└── README.id.md                   # documentation (Bahasa Indonesia)
```

---

## Development

### Adding a public page

1. Add a folder under `src/app/(publik)/`
2. Fetch data in the page or through a helper in `src/lib/data/`
3. Add the link to the header or footer if it belongs in the navigation
4. Run `npm run validate`

### Changing the database schema

1. Add a new numbered file in `supabase/migrations/`
2. Apply it to a Supabase project and adjust the RLS policies in the same file
3. Update the matching types in `src/lib/types.ts`
4. Run `npm run validate`

> [!WARNING]
> `.next/` and `next-env.d.ts` are generated. Never edit them by hand.

---

## Testing

Verification before every push, all must be clean:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run smoke
```

| Check | Requirement |
|-------|-------------|
| `npm run lint` | Zero errors (ESLint with `eslint-config-next`) |
| `npm run typecheck` | No TypeScript errors |
| `npm test` | The full Vitest suite passes |
| `npm run build` | The production build succeeds |
| `npm run smoke` | The built app starts and key pages return 200 |

Lint rules live in `eslint.config.mjs`. Unit tests cover money formatting, cart math, WhatsApp messages and the similarity scoring.

---

## Continuous Integration

| Workflow | Purpose |
|----------|---------|
| `ci.yml` | Runs lint, typecheck, tests, build and smoke on every push to main and every pull request |

---

## FAQ

<details>
<summary><b>Do I need Supabase to try the site?</b></summary>

No. Without Supabase credentials the public pages run in demo mode with sample products. Admin login, saved orders and uploads need a Supabase project.

</details>

<details>
<summary><b>Where do I change shipping fees?</b></summary>

Admin panel, **Pengaturan**, then the shipping zone table. Each zone is one district with its own fee. The same page holds the minimum order and the free shipping threshold.

</details>

<details>
<summary><b>How does the duplicate product check work?</b></summary>

The product name and type are normalized (lowercase, punctuation and filler words removed), then compared with the catalog using `pg_trgm` similarity. Below 0.4 passes, 0.4 to 0.7 is marked for manual review, above 0.7 or an exact type match is rejected. The threshold is tuned from real submissions.

</details>

<details>
<summary><b>Why does WhatsApp not send automatically?</b></summary>

The site uses the free `wa.me` link, so the buyer must press send in WhatsApp. That is why the order is saved in the database first and the admin can always follow up from the panel.

</details>

<details>
<summary><b>How do I create another admin account?</b></summary>

Create the user in Supabase Auth, then insert a row in `admin_users` with that user id and a shift. Each shift can have its own login, so actions are traceable. The SQL is in `supabase/README.md`.

</details>

<details>
<summary><b>Is online payment supported?</b></summary>

Not yet. Stage one uses manual transfer with WhatsApp proof, and Xendit can be added later. `mark_order_paid` is the single function that changes a payment status, so an Xendit webhook can call the same function.

</details>

---

## Author

<div align="center">

| [![Nicolas Dwi Dharma](https://github.com/nekonaru.png?size=100)](https://github.com/nekonaru) |
|:---:|
| **Nicolas Dwi Dharma** |
| [github.com/nekonaru](https://github.com/nekonaru) |

</div>

---

## Disclaimer

Lapau 10.000 is an independent project and is not affiliated with or endorsed by Supabase, Vercel, Cloudflare, GoSend, Xendit, or WhatsApp.
