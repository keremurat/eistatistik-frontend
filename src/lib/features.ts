// Özellik bayrakları (feature flags), design.md §0.8. Yönetici `/admin/ozellikler` ekranından her özelliği rol
// bazında açar/kapatır. Şimdilik backend yok: yapılandırma tarayıcıda (`eistatistik_feature_config`) tutulur ve
// varsayılanlar aşağıdadır. İleride `GET/PUT /api/v1/features` (`{ features: { anahtar: Rol[] } }`) bu kaydın
// yerine geçer; kalıcı ve herkes için geçerli olması için backend'de saklanması gerekir.
//
// Yetki ile karıştırılmamalı: yetki "bu rol bu işlemi yapabilir mi" (permissions), bayrak "bu özellik bu rol için
// açık mı" sorusunun cevabıdır. Bayrağı kapatmak yalnızca arayüzü gizler; hassas veri (ör. fiyat) için backend'in
// veriyi o role hiç göndermemesi gerekir.

import { useSyncExternalStore } from "react";

export type FeatureKey = "favorites" | "price_visibility";
export type FeatureRole = "musteri" | "analizor" | "asistan" | "editor" | "admin";

export const FEATURE_ROLES: { key: FeatureRole; label: string }[] = [
  { key: "musteri", label: "Müşteri" },
  { key: "analizor", label: "Analizör" },
  { key: "asistan", label: "Asistan" },
  { key: "editor", label: "Editör" },
  { key: "admin", label: "Yönetici" },
];

type FeatureDefinition = {
  label: string;
  description: string;
  /** Özelliğin anlamlı olduğu roller; diğerleri ekranda kapalı ve kilitli görünür. */
  eligible: FeatureRole[];
  /** Kapatılamayan roller (ör. yönetici fiyatı her zaman görür). */
  locked: FeatureRole[];
  defaults: FeatureRole[];
};

export const FEATURES: Record<FeatureKey, FeatureDefinition> = {
  favorites: {
    label: "Favoriler",
    description: "Üst barda favori siparişler menüsü ve siparişleri favorilere ekleme.",
    eligible: ["analizor", "asistan", "editor", "admin"],
    locked: [],
    defaults: ["analizor", "asistan", "editor", "admin"],
  },
  price_visibility: {
    label: "Fiyat bilgisi",
    description: "Sipariş ücretleri, teklif, ödeme tutarları ve ücret belirleme ekranları.",
    eligible: ["musteri", "analizor", "asistan", "editor", "admin"],
    locked: ["admin"],
    defaults: ["musteri", "admin"],
  },
};

const CONFIG_KEY = "eistatistik_feature_config";
const CHANGE_EVENT = "eistatistik-features";

type FeatureConfig = Partial<Record<FeatureKey, FeatureRole[]>>;

function readConfig(): FeatureConfig {
  try {
    return JSON.parse(localStorage.getItem(CONFIG_KEY) ?? "{}") as FeatureConfig;
  } catch {
    return {};
  }
}

/** Özelliğin açık olduğu roller (kilitli roller her zaman dahil, uygun olmayanlar hiçbir zaman). */
export function featureRoles(key: FeatureKey): FeatureRole[] {
  const definition = FEATURES[key];
  const stored = typeof window === "undefined" ? undefined : readConfig()[key];
  const roles = new Set<FeatureRole>([...(stored ?? definition.defaults), ...definition.locked]);
  return definition.eligible.filter(role => roles.has(role));
}

export function setFeatureRoles(key: FeatureKey, roles: FeatureRole[]) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify({ ...readConfig(), [key]: roles }));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function isFeatureEnabled(key: FeatureKey, role?: string): boolean {
  if (typeof window === "undefined") return false;
  const current = role ?? localStorage.getItem("eistatistik_role") ?? "";
  return featureRoles(key).includes(current as FeatureRole);
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGE_EVENT, notify);
  window.addEventListener("eistatistik-access", notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGE_EVENT, notify);
    window.removeEventListener("eistatistik-access", notify);
  };
}

/** Oturumdaki rol için bayrak. Sunucu çıktısında kapalı kabul edilir; tarayıcıda gerçek değer okunur. */
export function useFeature(key: FeatureKey): boolean {
  return useSyncExternalStore(subscribe, () => isFeatureEnabled(key), () => false);
}

/** Yönetim ekranı için: özelliğin açık olduğu rollerin canlı listesi. */
export function useFeatureRoles(key: FeatureKey): string {
  // Dizi yerine kararlı bir string döner (useSyncExternalStore her okumada aynı değeri beklemeli).
  return useSyncExternalStore(subscribe, () => featureRoles(key).join(","), () => FEATURES[key].defaults.join(","));
}
