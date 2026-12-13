// Demo analitik verisi (backend bağlanınca kullanılmaz). Kapsam değiştikçe değerler önceki demo formülüyle ölçeklenir.
import type { Analytics, AnalyticsFilters, AnalyticsQuery } from "../analytics";

export const demoAnalyticsFilters: AnalyticsFilters = {
  analysts: ["Esra Öztürk", "Emre Dündar", "Gizem Şahin", "Fatih Akar", "Ertuğrul Gümüşsu", "Aliihsan Şükür", "Mehmet Meşe", "Naci Yılmaz", "Rabia Aktaş", "eistatistik Genel Analizör"].map((name, index) => ({ id: index + 1, name })),
  services: [
    { key: "statistical-analysis", label: "İstatistiksel veri analizi" },
    { key: "power-analysis", label: "Power analizi" },
    { key: "proforma-invoice", label: "Proforma fatura" },
    { key: "mentoring", label: "Online mentörlük" },
    { key: "validity-reliability", label: "Geçerlilik ve güvenilirlik analizi" },
    { key: "statistical-consulting", label: "İstatistiksel danışmanlık" },
    { key: "graphical-abstract", label: "Graphical Abstract" },
  ],
};

const MONTHS = ["2025-09", "2025-10", "2025-11", "2025-12", "2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06", "2026-07", "2026-08"];
const ORDERS = [186, 156, 209, 162, 163, 197, 173, 207, 175, 208, 141, 188];
const REVENUE = [1.31, 1.08, 1.02, 1.19, 1.24, 1.61, 1.28, 1.42, 1.27, 1.61, 1.02, .79];

const performance: [string, number, number][] = [
  ["eistatistik Genel Analizör", 2549, 2507], ["Rabia Aktaş", 1466, 1447], ["Naci Yılmaz", 1294, 1272], ["Mehmet Meşe", 487, 478],
  ["Aliihsan Şükür", 424, 418], ["Ertuğrul Gümüşsu", 365, 365], ["Fatih Akar", 339, 325], ["Gizem Şahin", 41, 41],
];

const money = (value: number) => ({ amount: value.toFixed(2), currency: "TRY" as const });
const date = (day: string) => `${day}T10:00:00+03:00`;

const recent: Analytics["recentOrders"] = [
  { code: "SA260723011", title: "Doktora tezi analizi", customerName: "Kerem Murat", serviceType: "statistical-analysis", serviceLabel: "İstatistiksel veri analizi", statusGroup: "active", statusLabel: "Ücretlendirildi", price: money(5000), createdAt: date("2026-07-23") },
  { code: "DS260723008", title: "Araştırma planı danışmanlığı", customerName: "Ayşe Yıldız", serviceType: "mentoring", serviceLabel: "Online mentörlük", statusGroup: "active", statusLabel: "Ücretlendirildi", price: money(6650), createdAt: date("2026-07-23") },
  { code: "PA260723007", title: "Örneklem büyüklüğü hesabı", customerName: "Mehmet Demir", serviceType: "power-analysis", serviceLabel: "Power analizi", statusGroup: "completed", statusLabel: "Teslim edildi", price: money(3000), createdAt: date("2026-07-23") },
  { code: "PR260723006", title: "Kurumsal proforma talebi", customerName: "E Yönetim", serviceType: "proforma-invoice", serviceLabel: "Proforma fatura", statusGroup: "completed", statusLabel: "Teslim edildi", price: null, createdAt: date("2026-07-23") },
  { code: "SA260723002", title: "Yüksek lisans tezi", customerName: "Zeynep Kaya", serviceType: "statistical-analysis", serviceLabel: "İstatistiksel veri analizi", statusGroup: "completed", statusLabel: "Teslim edildi", price: money(4200), createdAt: date("2026-07-22") },
  { code: "GA260721005", title: "Makale görsel özeti", customerName: "Deniz Yılmaz", serviceType: "graphical-abstract", serviceLabel: "Graphical Abstract", statusGroup: "action", statusLabel: "Ek analiz", price: money(7250), createdAt: date("2026-07-21") },
];

export function demoAnalyticsFor(query: AnalyticsQuery): Analytics {
  const analystIndex = query.analystId ?? 0;
  const serviceIndex = query.serviceType ? demoAnalyticsFilters.services.findIndex(service => service.key === query.serviceType) + 1 : 0;
  const periodFactor = query.period === "month" ? .16 : query.period === "year" ? .72 : query.period === "custom" ? .43 : 1;
  const factor = periodFactor * (analystIndex ? .13 + (analystIndex % 4) * .035 : 1) * (serviceIndex ? .18 + (serviceIndex % 3) * .04 : 1);
  const analystName = demoAnalyticsFilters.analysts.find(analyst => analyst.id === query.analystId)?.name;
  return {
    revenue: money(Math.round(1_420_800 * factor)),
    ordersTotal: Math.round(14008 * factor),
    activeOrders: Math.round(82 * factor),
    pricingPending: Math.round(4 * Math.max(factor, .25)),
    attention: { overdue: Math.round(13 * Math.max(factor, .2)), dueSoon: Math.round(44 * Math.max(factor, .2)), pricingPending: Math.round(4 * Math.max(factor, .25)), onTimeRate: "83.4" },
    monthly: MONTHS.map((month, index) => ({
      month,
      orders: Math.round(ORDERS[index] * factor * (1 + ((analystIndex + serviceIndex + index) % 3) * .025)),
      revenue: money(Math.round(REVENUE[index] * 1_000_000 * factor)),
    })),
    analystPerformance: performance
      .filter(([name]) => !analystName || name === analystName)
      .map(([name, total, delivered]) => ({ analyst: demoAnalyticsFilters.analysts.find(analyst => analyst.name === name) ?? { id: 0, name }, total, delivered })),
    recentOrders: recent.filter(order => !query.serviceType || order.serviceType === query.serviceType).slice(0, query.analystId ? 4 : 6),
  };
}
