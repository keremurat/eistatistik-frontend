// Müşteri siparişleri (demo). Liste (`/siparislerim`) ve detay (`/siparislerim/[code]`) aynı kaynaktan okur.
export type OrderStatus = "action" | "active" | "completed" | "cancelled";

export type Order = {
  code: string;
  title: string;
  created: string;
  updatedAt: number;
  status: OrderStatus;
  statusLabel: string;
  detail: string;
  delivery: string;
  action: string;
};

export const customerOrders: Order[] = [
  { code: "DS260723008", title: "Güç analizi danışmanlığı", created: "23 Temmuz 2026", updatedAt: Date.parse("2026-07-24T09:10:00"), status: "action" as const, statusLabel: "Onayınız bekleniyor", detail: "Ücret teklifi hazır", delivery: "12 saat", action: "Teklifi incele" },
  { code: "SA260723002", title: "Yüksek lisans tezi veri analizi", created: "23 Temmuz 2026", updatedAt: Date.parse("2026-07-24T14:30:00"), status: "active" as const, statusLabel: "Ek analiz görüşmesi", detail: "Bugün · 14:30", delivery: "2 iş günü", action: "Görüşmeye katıl" },
  { code: "SA260721001", title: "Regresyon analizi ve sonuç raporu", created: "21 Temmuz 2026", updatedAt: Date.parse("2026-07-24T15:42:00"), status: "active" as const, statusLabel: "Analiz hazırlanıyor", detail: "Son güncelleme 18 dk. önce", delivery: "3 iş günü", action: "Süreci görüntüle" },
  { code: "PA260723007", title: "Örneklem büyüklüğü ve power analizi", created: "23 Temmuz 2026", updatedAt: Date.parse("2026-07-23T23:04:00"), status: "completed" as const, statusLabel: "Teslim edildi", detail: "23 Temmuz · 23:04", delivery: "12 saat", action: "Dosyaları aç" },
  { code: "PR260723006", title: "Proforma fatura talebi", created: "23 Temmuz 2026", updatedAt: Date.parse("2026-07-23T23:01:00"), status: "completed" as const, statusLabel: "Teslim edildi", detail: "23 Temmuz · 23:01", delivery: "12 saat", action: "Belgeyi aç" },
  { code: "SA260721005", title: "Ölçek geçerlilik ve güvenilirlik analizi", created: "21 Temmuz 2026", updatedAt: Date.parse("2026-07-22T14:25:00"), status: "completed" as const, statusLabel: "Teslim edildi", detail: "22 Temmuz · 14:25", delivery: "24 saat", action: "Dosyaları aç" },
  { code: "SA260721003", title: "Normallik ve korelasyon analizi", created: "21 Temmuz 2026", updatedAt: Date.parse("2026-07-22T11:42:00"), status: "completed" as const, statusLabel: "Teslim edildi", detail: "22 Temmuz · 11:42", delivery: "2 iş günü", action: "Dosyaları aç" },
  { code: "SA260719004", title: "Akademik çalışma veri düzenleme", created: "19 Temmuz 2026", updatedAt: Date.parse("2026-07-20T16:10:00"), status: "completed" as const, statusLabel: "Teslim edildi", detail: "20 Temmuz · 16:10", delivery: "24 saat", action: "Dosyaları aç" },
];

export const findCustomerOrder = (code: string) => customerOrders.find(order => order.code === code);
