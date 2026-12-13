// Yönetici analitik paneli (docs/api/analytics.md). `GET /analytics` seçilen kapsam (tarih aralığı, analizör, hizmet)
// için KPI, aylık seri, ekip performansı ve son siparişleri tek cevapta döner. Yetki `menu.dashboard` (yönetici);
// gelir/tutar alanları `price_visibility` kuralına tabidir.

import { apiGet, demo, isDemoMode, type ListQuery } from "./client";
import type { Person } from "./meetings";
import type { OrderStatusGroup } from "./orders";
import { demoAnalyticsFilters, demoAnalyticsFor } from "./demo/analytics";

export type Money = { amount: string; currency: "TRY" };
export type AnalyticsPeriod = "all" | "month" | "year" | "custom";
export type AnalyticsQuery = { period: AnalyticsPeriod; from?: string; to?: string; analystId?: number; serviceType?: string };

export type AnalyticsFilters = { analysts: Person[]; services: { key: string; label: string }[] };

export type Analytics = {
  revenue: Money;
  ordersTotal: number;
  activeOrders: number;
  pricingPending: number;
  attention: { overdue: number; dueSoon: number; pricingPending: number; onTimeRate: string };
  /** Son 12 ay; `month` = `YYYY-MM`. */
  monthly: { month: string; orders: number; revenue: Money }[];
  analystPerformance: { analyst: Person; total: number; delivered: number }[];
  recentOrders: { code: string; title: string; customerName: string; serviceType: string; serviceLabel: string; statusGroup: OrderStatusGroup; statusLabel: string; price: Money | null; createdAt: string }[];
};

export function getAnalytics(query: AnalyticsQuery): Promise<Analytics> {
  if (isDemoMode) return demo(demoAnalyticsFor(query));
  return apiGet<Analytics>("/analytics", query as ListQuery);
}

export const demoAnalytics = (query: AnalyticsQuery) => demoAnalyticsFor(query);

export function getAnalyticsFilters(): Promise<AnalyticsFilters> {
  if (isDemoMode) return demo(demoAnalyticsFilters);
  return apiGet<AnalyticsFilters>("/analytics/filters");
}

export const demoFilters = () => demoAnalyticsFilters;
