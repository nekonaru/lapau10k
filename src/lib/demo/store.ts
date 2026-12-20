import type { Order, OrderItem, OrderStatusView, PartnerSubmission, Review } from "@/lib/types";

interface DemoState {
  orders: Map<string, OrderStatusView>;
  submissions: PartnerSubmission[];
  reviews: Review[];
  counter: number;
}

// Kept on globalThis so every request in the dev server sees the same data.
const globalForDemo = globalThis as unknown as { __lapauDemo?: DemoState };

function state(): DemoState {
  if (!globalForDemo.__lapauDemo) {
    globalForDemo.__lapauDemo = {
      orders: new Map(),
      submissions: [],
      reviews: [],
      counter: 0,
    };
  }
  return globalForDemo.__lapauDemo;
}

export function saveDemoOrder(order: Order, items: OrderItem[], shiftWa: string | null): void {
  state().orders.set(order.kode, { order, items, shift_wa: shiftWa });
}

export function getDemoOrder(kode: string, token: string): OrderStatusView | null {
  const entry = state().orders.get(kode);
  if (!entry) return null;
  if (entry.order.token_status !== token) return null;
  return entry;
}

export function nextDemoOrderCode(): string {
  const current = state();
  current.counter += 1;
  const date = new Date()
    .toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" })
    .replace(/-/g, "");
  return `ORD-${date}-${String(current.counter).padStart(3, "0")}`;
}

export function addDemoSubmission(submission: PartnerSubmission): void {
  state().submissions.unshift(submission);
}

export function listDemoSubmissions(): PartnerSubmission[] {
  return state().submissions;
}

export function saveDemoReview(review: Review): void {
  state().reviews.unshift(review);
}

export function listDemoReviews(): Review[] {
  return state().reviews;
}
