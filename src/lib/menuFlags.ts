// Menü kaydı (design.md §0.8): sistemdeki her menü öğesi — üst bar bağlantıları, açılır menü satırları, yönetim
// sayfaları, profil menüsü ve üst bar araçları — burada tek bir anahtarla tanımlıdır. Özellik Bayrakları ekranı
// (`/admin/ozellikler`) bu listeden çizilir; yönetici her öğeyi rol bazında açıp kapatır. Menüyü çizen bileşen
// `useFlags()` ile anahtarı sorar. `roles`: öğenin o rolde bir ekranı olduğu (açılabildiği) roller.
// Yetki (Rol Yönetimi) ayrıca geçerlidir: bir öğe görünmek için hem bayrağı açık hem yetkisi olmalıdır.

import type { FeatureRole } from "./features";

export type MenuFlag = { key: string; label: string; detail?: string; group: MenuGroup; roles: FeatureRole[]; locked?: FeatureRole[] };
export type MenuGroup = "Üst bar" | "Sipariş menüsü" | "Eğitim menüsü" | "Yönetim — Sipariş ayarları" | "Yönetim — Şablonlar" | "Yönetim — Eğitim içerikleri" | "Yönetim — Kullanıcılar ve yetkiler" | "Yönetim — Satış ve abonelik" | "Yönetim — İletişim" | "Yönetim — Görevler ve randevular" | "Yönetim — Site ayarları" | "Profil menüsü" | "Üst bar araçları";

const ALL: FeatureRole[] = ["musteri", "analizor", "asistan", "editor", "admin"];
const STAFF: FeatureRole[] = ["asistan", "editor", "admin"];

export const MENU_FLAGS: MenuFlag[] = [
  // Üst bar
  { key: "nav.home", group: "Üst bar", label: "Genel bakış / Anasayfa", roles: ALL },
  { key: "nav.orders", group: "Üst bar", label: "Siparişler", detail: "Müşteri: Siparişlerim · Analizör: İşlerim · Personel: Sipariş Yönetimi", roles: ALL },
  { key: "nav.meetings", group: "Üst bar", label: "Görüşmeler", roles: ALL },
  { key: "nav.education", group: "Üst bar", label: "Eğitimler", roles: ALL },
  { key: "nav.services", group: "Üst bar", label: "Hizmetler", roles: ["musteri"] },
  { key: "nav.calendar", group: "Üst bar", label: "Takvim", roles: ["analizor", "asistan", "editor", "admin"] },
  { key: "nav.management", group: "Üst bar", label: "Yönetim", detail: "Yönetici yönetime profil menüsündeki Admin Dashboard'dan girer", roles: ["asistan", "editor"] },

  // Sipariş menüsü
  { key: "orders.list", group: "Sipariş menüsü", label: "Siparişler ve analizler", roles: STAFF },
  { key: "orders.new", group: "Sipariş menüsü", label: "Yeni analiz talebi", roles: ["editor", "admin"] },
  { key: "orders.archive", group: "Sipariş menüsü", label: "Sipariş arşivi", roles: ["admin"] },

  // Eğitim menüsü
  { key: "education.mine", group: "Eğitim menüsü", label: "Eğitimlerim", roles: ["musteri", "analizor"] },
  { key: "education.catalog", group: "Eğitim menüsü", label: "Eğitim kataloğu", roles: ["musteri", "analizor"] },
  { key: "education.purchased", group: "Eğitim menüsü", label: "Satın alınan eğitimler", roles: STAFF },
  { key: "education.buy", group: "Eğitim menüsü", label: "Yeni eğitim satın al", roles: STAFF },
  { key: "education.requests", group: "Eğitim menüsü", label: "Eğitim istekleri", roles: ["admin"] },
  { key: "education.archive", group: "Eğitim menüsü", label: "Eğitim arşivi", roles: ["admin"] },

  // Yönetim sayfaları (yönetici dashboard'u; editör/asistan Yönetim menüsü)
  { key: "manage.siparis-turleri", group: "Yönetim — Sipariş ayarları", label: "Sipariş türleri", roles: ["admin"] },
  { key: "manage.rehber-adimlari", group: "Yönetim — Sipariş ayarları", label: "Rehber adımları", roles: ["admin"] },
  { key: "manage.favori-kategorileri", group: "Yönetim — Sipariş ayarları", label: "Favori kategorileri", roles: ["admin"] },
  { key: "manage.analizor-degistir", group: "Yönetim — Sipariş ayarları", label: "Sipariş analizör değiştir", roles: ["admin"] },
  { key: "manage.proje-muhasebesi", group: "Yönetim — Sipariş ayarları", label: "Proje muhasebesi", roles: ["admin"] },
  { key: "manage.analiz-sablonlari", group: "Yönetim — Şablonlar", label: "Analiz şablonları", roles: ["admin"] },
  { key: "manage.sablon-gorunumu", group: "Yönetim — Şablonlar", label: "Şablon görünümü", roles: ["admin"] },
  { key: "manage.mesaj-sablonlari", group: "Yönetim — Şablonlar", label: "Mesaj şablonları", roles: ["admin"] },
  { key: "manage.egitim-listesi", group: "Yönetim — Eğitim içerikleri", label: "Eğitim listesi", roles: STAFF },
  { key: "manage.modul-listesi", group: "Yönetim — Eğitim içerikleri", label: "Modül listesi", roles: ["editor", "admin"] },
  { key: "manage.ders-listesi", group: "Yönetim — Eğitim içerikleri", label: "Ders listesi", roles: ["editor", "admin"] },
  { key: "manage.mentorluk-ayari", group: "Yönetim — Eğitim içerikleri", label: "Mentörlük ayarı", roles: ["editor", "admin"] },
  { key: "manage.kullanicilar", group: "Yönetim — Kullanıcılar ve yetkiler", label: "Kullanıcılar", roles: STAFF },
  { key: "manage.rol-yonetimi", group: "Yönetim — Kullanıcılar ve yetkiler", label: "Rol yönetimi", roles: ["admin"] },
  { key: "manage.ozellikler", group: "Yönetim — Kullanıcılar ve yetkiler", label: "Özellik bayrakları", detail: "Yönetici için kapatılamaz", roles: ["admin"], locked: ["admin"] },
  { key: "manage.abonelikler", group: "Yönetim — Satış ve abonelik", label: "Abonelikler", roles: ["admin"] },
  { key: "manage.plan-ayarlari", group: "Yönetim — Satış ve abonelik", label: "Plan ayarları", roles: ["admin"] },
  { key: "manage.indirim-kodlari", group: "Yönetim — Satış ve abonelik", label: "İndirim kodları", roles: ["editor", "admin"] },
  { key: "manage.duyurular", group: "Yönetim — İletişim", label: "Duyurular", roles: STAFF },
  { key: "manage.toplu-mesaj", group: "Yönetim — İletişim", label: "Toplu mesaj gönder", roles: ["admin"] },
  { key: "manage.bultenler", group: "Yönetim — İletişim", label: "Bültenler", roles: ["admin"] },
  { key: "manage.icerikler", group: "Yönetim — İletişim", label: "Bülten içerikleri", roles: ["admin"] },
  { key: "manage.bulten-onizleme", group: "Yönetim — İletişim", label: "Bülten önizleme", roles: ["admin"] },
  { key: "manage.gorev-panosu", group: "Yönetim — Görevler ve randevular", label: "Görev panosu (kart)", roles: ["editor", "admin"] },
  { key: "manage.gorev-listesi", group: "Yönetim — Görevler ve randevular", label: "Görev listesi", roles: STAFF },
  { key: "manage.gorev-arsivi", group: "Yönetim — Görevler ve randevular", label: "Görev arşivi", roles: ["editor", "admin"] },
  { key: "manage.randevular", group: "Yönetim — Görevler ve randevular", label: "Randevular", roles: ["admin"] },
  { key: "manage.anasayfa-ayarlari", group: "Yönetim — Site ayarları", label: "Anasayfa ayarları", roles: ["admin"] },
  { key: "manage.hizmetler", group: "Yönetim — Site ayarları", label: "Hizmetler (landing)", roles: ["admin"] },

  // Profil menüsü
  { key: "profile.dashboard", group: "Profil menüsü", label: "Admin Dashboard", roles: ["admin"], locked: ["admin"] },
  { key: "profile.settings", group: "Profil menüsü", label: "Ayarlar", roles: ALL },
  { key: "profile.orders", group: "Profil menüsü", label: "Siparişler / İşlerim", roles: ALL },

  // Üst bar araçları
  { key: "tools.notifications", group: "Üst bar araçları", label: "Bildirimler", roles: ALL },
  { key: "tools.data-hide", group: "Üst bar araçları", label: "Verileri gizle (göz)", roles: ["editor", "admin"] },
  { key: "tools.istabot", group: "Üst bar araçları", label: "İstabot bağlantısı", roles: ALL },
];

/** Yönetim sayfası adresinden (ör. `/admin/rol-yonetimi`) menü anahtarına. */
export function manageFlagForHref(href: string): string | undefined {
  const slug = href.split("/").filter(Boolean).slice(1).join("/");
  const map: Record<string, string> = {
    "egitim-talepleri/egitim-listesi": "manage.egitim-listesi",
    "egitim-talepleri/modul-listesi": "manage.modul-listesi",
    "egitim-talepleri/ders-listesi": "manage.ders-listesi",
    "egitim-talepleri/mentorluk-ayari": "manage.mentorluk-ayari",
    "kullanici-yonetimi": "manage.kullanicilar",
    "yonetim/kullanicilar": "manage.kullanicilar",
    "yonetim/egitim-listesi": "manage.egitim-listesi",
    "yonetim/duyurular": "manage.duyurular",
    "yonetim/gorev-listesi": "manage.gorev-listesi",
    "gorev-isleri/gorev-listesi-kart": "manage.gorev-panosu",
    "gorev-isleri/gorev-listesi": "manage.gorev-listesi",
    "gorev-isleri/arsiv": "manage.gorev-arsivi",
    ozellikler: "manage.ozellikler",
  };
  if (map[slug]) return map[slug];
  const key = `manage.${slug}`;
  return MENU_FLAGS.some(flag => flag.key === key) ? key : undefined;
}

/**
 * Adresten menü bayrağına (design.md §0.8): bayrağı o rol için kapalı bir menünün sayfasına adresle girilmesin diye
 * `RouteAccess` kullanır. Eşleşmeyen adresler (anasayfa, detay sayfaları vb.) bayrakla kısıtlanmaz.
 */
export function flagForPath(pathname: string): string | undefined {
  const path = pathname.replace(/\/$/, "");
  const staff = path.match(/^\/(admin|editor|asistan)(\/.*)?$/);
  const rest = staff ? staff[2] ?? "" : "";
  const exact: [RegExp, string][] = [
    [/^\/gorusmelerim(\/|$)/, "nav.meetings"],
    [/^\/analizor\/gorusmeler(\/|$)/, "nav.meetings"],
    [/^\/(hizmetler|yeni-analiz-talebi)(\/|$)/, "nav.services"],
    [/^\/analizor\/takvim(\/|$)/, "nav.calendar"],
    [/^\/siparislerim$/, "nav.orders"],
    [/^\/analizor\/islerim$/, "nav.orders"],
    [/^\/egitimler\/katalog(\/|$)/, "education.catalog"],
    [/^\/egitimler$/, "education.mine"],
    [/^\/(ayarlar|analizor\/ayarlar)$/, "profile.settings"],
  ];
  for (const [pattern, key] of exact) if (pattern.test(path)) return key;
  if (!staff) return undefined;
  const staffMap: [RegExp, string][] = [
    [/^\/gorusmeler(\/|$)/, "nav.meetings"],
    [/^\/takvim(\/|$)/, "nav.calendar"],
    [/^\/siparisler$/, "orders.list"],
    [/^\/yeni-analiz-talebi(\/|$)/, "orders.new"],
    [/^\/arsiv(\/|$)/, "orders.archive"],
    [/^\/egitimler\/satin-alinan(\/|$)/, "education.purchased"],
    [/^\/egitimler\/yeni(\/|$)/, "education.buy"],
    [/^\/egitimler\/istekler(\/|$)/, "education.requests"],
    [/^\/egitimler\/arsiv(\/|$)/, "education.archive"],
    [/^\/ayarlar$/, "profile.settings"],
    [/^\/dashboard(\/|$)/, "profile.dashboard"],
  ];
  for (const [pattern, key] of staffMap) if (pattern.test(rest)) return key;
  const segments = rest.split("/").filter(Boolean);
  for (let length = Math.min(segments.length, 2); length > 0; length--) {
    const key = manageFlagForHref(`/${staff![1]}/${segments.slice(0, length).join("/")}`);
    if (key) return key;
  }
  return undefined;
}
