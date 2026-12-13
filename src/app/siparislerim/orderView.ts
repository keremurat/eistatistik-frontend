import { formatDate, type OrderStatusGroup, type OrderSummary } from "@/lib/api/orders";

// Müşteri sipariş ekranlarının satır/kart görünümü: API özetinden (`OrderSummary`) türetilir.
export type OrderStatus = OrderStatusGroup;
export type Order = { code: string; title: string; created: string; updatedAt: number; status: OrderStatus; statusLabel: string; detail: string; delivery: string; action: string };

export const toCustomerView = (order: OrderSummary): Order => ({
  code: order.code,
  title: order.title,
  created: formatDate(order.createdAt),
  updatedAt: Date.parse(order.updatedAt),
  status: order.statusGroup,
  statusLabel: order.statusLabel,
  detail: order.statusDetail,
  delivery: order.deliveryOption,
  action: order.nextAction ?? "Siparişi aç",
});
