// Siparişler (docs/api/orders.md). `GET /orders` oturumdaki kullanıcının görebildiği siparişleri döner:
// müşteri kendi siparişlerini, analizör kendisine atananları, personel hepsini (filtrelerle). Fiyat alanı yalnızca
// fiyat görmeye yetkili rollere (yönetici + müşteri; `price_visibility`) gönderilir.

import { apiGet, demo, demoNotFound, isDemoMode } from "./client";
import { demoCustomerOrders } from "./demo/orders";

export type OrderStatusGroup = "action" | "active" | "completed" | "cancelled";

export type OrderSummary = {
  code: string;
  title: string;
  /** Hizmet anahtarı: statistical-analysis | power-analysis | mentoring | graphical-abstract | proforma-invoice | academic-mobile-app */
  serviceType: string;
  /** Ekran gruplaması: sizden işlem bekleyen / aktif / teslim edilen / iptal. */
  statusGroup: OrderStatusGroup;
  statusLabel: string;
  statusDetail: string;
  /** Müşteriye önerilen sonraki adım ("Teklifi incele"). */
  nextAction?: string;
  /** Siparişte seçilen teslim süresi ("12 saat", "2 iş günü"). */
  deliveryOption: string;
  createdAt: string;
  updatedAt: string;
  customer?: { id: number; name: string };
  analyst?: { id: number; name: string } | null;
  /** Yalnızca fiyat görmeye yetkili rollere gelir. */
  price?: { amount: string; currency: "TRY"; paid: boolean };
};

export type OrderListQuery = { statusGroup?: OrderStatusGroup; q?: string; sort?: "newest" | "oldest" };

/** Oturumdaki kullanıcının siparişleri. */
export function listOrders(query: OrderListQuery = {}): Promise<OrderSummary[]> {
  if (isDemoMode) return demo(demoCustomerOrders);
  return apiGet<OrderSummary[]>("/orders", query);
}

/** Demo modda ilk boyama için eşzamanlı veri (`useResource` `demoInitial`). */
export const demoOrders = () => demoCustomerOrders;

/** Tek sipariş özeti. */
export function getOrder(code: string): Promise<OrderSummary> {
  if (isDemoMode) {
    const order = demoCustomerOrders.find(item => item.code === code);
    return order ? demo(order) : Promise.reject(demoNotFound("Sipariş"));
  }
  return apiGet<OrderSummary>(`/orders/${encodeURIComponent(code)}`);
}

export const demoOrder = (code: string) => demoCustomerOrders.find(item => item.code === code);

/** Tarih gösterimi ("23 Temmuz 2026"). */
export const formatDate = (iso: string) => new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" });
