// Demo sipariş türü verisi (backend bağlanınca kullanılmaz). Alanlar docs/api/service-types.md ile aynıdır.
import type { ServiceStatus, ServiceType } from "../serviceTypes";

const row = (id: number, code: string, title: string, description: string, order: number, status: ServiceStatus): ServiceType => ({
  id, code, title, description, order, status, initialFee: { amount: "0.00", currency: "TRY" }, helpVideo: "", deliveryTimes: [], deliveryTypes: [], logoUrl: "", automaticPricing: false,
});

export const serviceTypeSeed: ServiceType[] = [
  row(1, "SA", "İstatistiksel Veri Analizi", "", 1, "active"),
  row(2, "KPA", "Kampanyalı Power Analizi", "3 Power analizi tek fiyat", 2, "passive"),
  row(3, "KDS", "Kampanya Online Danışmanlık", "", 2, "passive"),
  row(4, "PA", "Power Analizi", "", 2, "active"),
  row(5, "ODP", "Kampanyalı Online Mentörlük", "3 saatlik mentörlük tek fiyat", 2, "passive"),
  row(6, "DS", "Online Mentörlük", "", 3, "active"),
  row(7, "GA", "Graphical Abstract", "", 6, "active"),
  row(8, "RV", "Geçerlilik Analizi", "", 7, "passive"),
  row(9, "PR", "Proforma Fatura", "", 8, "active"),
  row(10, "HP", "Patoloji İnceleme", "İnceleme yapıyoruz", 9, "passive"),
  row(11, "APP", "Akademik Mobil Uygulama", "", 9, "active"),
  row(12, "RE", "Raporlama", "", 10, "passive"),
  row(13, "DP", "Veri İşleme", "", 11, "passive"),
  row(14, "IDP", "İstatistiksel Danışmanlık Paketi", "", 12, "passive"),
];
