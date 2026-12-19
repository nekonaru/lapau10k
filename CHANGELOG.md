# Changelog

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
