import { Badge } from "@/components/ui/badge";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

const orderLabels: Record<OrderStatus, string> = {
  baru: "Baru",
  diproses: "Diproses",
  dikirim: "Dikirim",
  selesai: "Selesai",
  batal: "Batal",
};

const paymentLabels: Record<PaymentStatus, string> = {
  menunggu: "Menunggu pembayaran",
  dibayar: "Dibayar",
  kedaluwarsa: "Kedaluwarsa",
  batal: "Batal",
};

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  const tone =
    status === "dibayar"
      ? "leaf"
      : status === "menunggu"
        ? "orange"
        : "neutral";
  return <Badge tone={tone}>{paymentLabels[status]}</Badge>;
}

export function OrderBadge({ status }: { status: OrderStatus }) {
  const tone =
    status === "selesai"
      ? "leaf"
      : status === "batal"
        ? "red"
        : status === "baru"
          ? "orange"
          : "brown";
  return <Badge tone={tone}>{orderLabels[status]}</Badge>;
}

export { orderLabels, paymentLabels };
