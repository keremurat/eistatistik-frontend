// Bağlantı hedefleri (docs/api/dashboard.md › Hedef). Backend URL göndermez; olayın gerçekleştiği yeri
// `{ kind, code?, section?, tab? }` olarak tarif eder. Hedefin hangi adrese gideceği oturumdaki role göre burada çözülür;
// bildirimler, anasayfa güncellemeleri, gündem, görüşmeler ve takvim aynı yardımcıyı kullanır.

import type { AccountRole } from "./auth";

export type Target =
  | { kind: "home" }
  | { kind: "order"; code: string; section?: string }
  | { kind: "orders"; tab?: string }
  | { kind: "meetings"; tab?: string }
  | { kind: "calendar" }
  | { kind: "tasks" }
  | { kind: "users" }
  | { kind: "education_content" }
  | { kind: "education_purchases" }
  | { kind: "appointment"; id: string };

export type TargetKind = Target["kind"];

const query = (name: string, value?: string) => value ? `?${name}=${encodeURIComponent(value)}` : "";

/** Hedefi oturumdaki rolün adresine çevirir. */
export function hrefFor(target: Target, role: AccountRole): string {
  const staff = role === "admin" || role === "editor" || role === "asistan";
  switch (target.kind) {
    case "home":
      return role === "musteri" ? "/dashboard" : `/${role}`;
    case "order": {
      const base = role === "musteri" ? "/siparislerim" : role === "analizor" ? "/analizor/islerim" : `/${role}/siparisler`;
      return `${base}/${encodeURIComponent(target.code)}${query("section", target.section)}`;
    }
    case "orders":
      return `${role === "musteri" ? "/siparislerim" : role === "analizor" ? "/analizor/islerim" : `/${role}/siparisler`}${query("tab", target.tab)}`;
    case "meetings":
      return `${role === "musteri" ? "/gorusmelerim" : role === "analizor" ? "/analizor/gorusmeler" : `/${role}/gorusmeler`}${query("tab", target.tab)}`;
    case "calendar":
      return role === "musteri" ? "/gorusmelerim" : role === "analizor" ? "/analizor/takvim" : `/${role}/takvim`;
    case "tasks":
      return role === "editor" ? "/editor/gorev-isleri/gorev-listesi-kart" : role === "asistan" ? "/asistan/yonetim/gorev-listesi" : "/admin/gorev-isleri/gorev-listesi";
    case "users":
      return role === "asistan" ? "/asistan/yonetim/kullanicilar" : staff ? `/${role}/kullanici-yonetimi` : hrefFor({ kind: "home" }, role);
    case "education_content":
      return role === "asistan" ? "/asistan/yonetim/egitim-listesi" : staff ? `/${role}/egitim-talepleri/egitim-listesi` : "/egitimler";
    case "education_purchases":
      return staff ? `/${role}/egitimler/satin-alinan` : "/egitimler";
    case "appointment":
      return `/admin/randevular/${encodeURIComponent(target.id)}`;
  }
}
