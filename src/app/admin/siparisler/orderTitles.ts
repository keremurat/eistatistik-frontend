import { demoCustomerOrders } from "@/lib/api/demo/orders";

// Sipariş başlığı (demo): sunucu ve istemci sayfaları ortak kullanır.
const KNOWN_TITLES: Record<string, string> = {
  PA260731006: "Yetişkinlerde Oral Hijyen Davranışları, Algılanan Engeller ve Motivasyon: Kesitsel Bir Anket Çalışması",
  SA260803014: "Yüksek lisans tezi veri analizi",
  SA260801009: "Regresyon analizi ve yorumlama",
  EA260729004: "Ek analiz değerlendirmesi",
  PA260802006: "Power ve örneklem analizi",
  SA260728002: "Ölçek geçerlilik ve güvenilirlik analizi",
  SA260720001: "Anket analizi",
  TA260731002: "Yeni analiz talebi",
  ...Object.fromEntries(demoCustomerOrders.map((order) => [order.code, order.title])),
};
const PREFIX_TITLES: Record<string, string> = { SA: "İstatistiksel veri analizi", PA: "Power ve örneklem analizi", DS: "Online mentörlük", PR: "Proforma fatura", TA: "Yeni analiz talebi", EA: "Ek analiz", TR: "Eğitim talebi" };

/** Sipariş numarasından başlık (demo): bilinen kayıt, yoksa hizmet türü. */
export function orderTitleFor(code: string) {
  return KNOWN_TITLES[code] ?? PREFIX_TITLES[code.slice(0, 2)] ?? "Analiz talebi";
}

