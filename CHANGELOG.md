# Changelog

## v1.4.0

Reviews now appear on the home page, and open reviews publish directly by default.

### New features

- **Homepage reviews.** The latest product and store reviews show on the home page with their target.
- **Review moderation switch.** Open reviews publish directly by default; the owner can require approval from Pengaturan.

### Improvements

- **Clearer feedback.** The review form tells whether the review is live or waiting for approval.
- **Interface polish.** A clearer order timeline, a sticky product buy box on desktop, and a free shipping hint in the checkout summary.

## v1.3.0

Open reviews: anyone can review a product or the UMKM from the website, with admin approval.

### New features

- **Open reviews.** Product pages and the about page have a public review form that works without an order. These reviews wait for admin approval.
- **Review source.** The admin review list shows whether a review came from an order or was written without one.

### Improvements

- **Spam limits.** Hourly caps per name and per site, plus Turnstile when it is configured.

## v1.2.0

A warmer, more distinctive interface with a new typeface pair and scroll-driven motion.

### New features

- **Brand typography.** Fraunces for display headings and Plus Jakarta Sans for body text.

### Improvements

- **Scroll-driven reveals.** Sections fade in as they enter the viewport with no JavaScript, and stay static with reduced motion or unsupported browsers.
- **Micro-interactions.** Cart badge pop, pressed states on the mobile tab bar, and smoother page transitions.
- **Standard CSS pipeline.** Tailwind runs through PostCSS instead of the Turbopack loader.

## v1.1.5

A standard auth confirmation route for email links.

### New features

- **Auth confirmation route.** `/auth/confirm` verifies Supabase email token links (confirmation, magic link, recovery) and starts the session safely.

## v1.1.4

Clearer hints for where and when reviews appear.

### Improvements

- **Review hints.** The success page, the order status page and the admin review list now explain that reviews open after payment, on the order status page.

## v1.1.3

Admin panel polish and a full deployment runbook.

### New features

- **Deployment runbook.** A step-by-step guide for Supabase, Vercel and Turnstile, in English and Indonesian, under `docs/`.

### Improvements

- **Admin panel polish.** Clearer dashboard cards, quick actions, a sticky sidebar, a "Lihat toko" shortcut, and wider tables on small screens.

## v1.1.2

CSV order export and hardened photo uploads.

### New features

- **CSV order export.** Admins download the filtered order list as a CSV ready for Excel or Google Sheets.

### Improvements

- **Photo processing.** Every upload is re-encoded to WebP, capped at 1600 px, and stripped of EXIF and GPS data before storage.

## v1.1.1

Instant catalog filtering and a stricter review relation.

### Improvements

- **Instant catalog filter.** Search and category chips filter products in the browser without a reload.
- **Review relation hardened.** A product with reviews can no longer be deleted, so a null product id always means a store review.

## v1.1.0

Verified buyer reviews for every product and for the store, with ratings across the catalog.

### New features

- **Verified reviews.** A paid order can review each product once and the store once, using its order code and token.
- **Rating display.** Average stars appear on product cards, detail pages, a full reviews page, the home page and the about page.
- **Admin moderation.** Admins can hide, show or delete reviews, and see ratings per product.

### Improvements

- **Safer public data.** Review reads go through a safe view without order IDs.

## v1.0.0

First release: a complete catalog, ordering, partner validation and admin panel for Lapau 10.000.

### New features

- **Public catalog.** Today's menu with search, category filters, product detail and stock labels.
- **Cart and checkout.** Browser cart, delivery or pickup, zone shipping fees, server-computed totals and a unique transfer code.
- **Order handoff.** Orders are saved first, then forwarded to WhatsApp with a prefilled message and a secret status link.
- **Order status page.** Buyers track one order with a code plus token, without exposing other orders.
- **Partner submissions.** A public form with automatic duplicate validation (normalization plus trigram similarity) and three outcomes: pass, manual review, reject.
- **Admin panel.** Orders, products, categories, submissions, partners, commission recaps, daily menu, shifts and store settings.
- **Payment confirmation.** Admin marks an order paid, and one function (`mark_order_paid`) stays ready for Xendit later.
- **Daily operations.** Automatic stock reset, unpaid order expiry with stock return, and per-shift WhatsApp numbers.

### Improvements

- **Demo mode.** The site runs with sample data when Supabase is not configured, so it can be tried with only Node.js.
- **Server-side safety.** Row Level Security on every table, a public catalog view that hides partner cost, and validated inputs.
- **Padang shipping zones.** Eleven districts seeded with editable fees.
