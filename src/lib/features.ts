// Özellik bayrakları (feature flags), design.md §0.8. Yönetici `/admin/ozellikler` ekranından her özelliği rol
// bazında açar/kapatır. Şimdilik backend yok: yapılandırma tarayıcıda (`eistatistik_feature_config`) tutulur ve
// varsayılanlar aşağıdadır. İleride `GET/PUT /api/v1/features` (`{ features: { anahtar: Rol[] } }`) bu kaydın
// yerine geçer; kalıcı ve herkes için geçerli olması için backend'de saklanması gerekir.
//
// Yetki ile karıştırılmamalı: yetki "bu rol bu işlemi yapabilir mi" (permissions), bayrak "bu özellik bu rol için
// açık mı" sorusunun cevabıdır. Bayrağı kapatmak yalnızca arayüzü gizler; hassas veri (ör. fiyat) için backend'in
// veriyi o role hiç göndermemesi gerekir.

import { useCallback, useSyncExternalStore } from "react";
import { MENU_FLAGS } from "./menuFlags";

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

/** Ekranda listelenen tek bayrak tanımı: özellikler + menü kaydındaki bütün öğeler. */
export type FlagDefinition = { key: string; label: string; description?: string; group: string; eligible: FeatureRole[]; locked: FeatureRole[]; defaults: FeatureRole[] };

export const ALL_FLAGS: FlagDefinition[] = [
  ...(Object.keys(FEATURES) as FeatureKey[]).map(key => ({ key, label: FEATURES[key].label, description: FEATURES[key].description, group: "Özellikler", eligible: FEATURES[key].eligible, locked: FEATURES[key].locked, defaults: FEATURES[key].defaults })),
  ...MENU_FLAGS.map(flag => ({ key: flag.key, label: flag.label, description: flag.detail, group: flag.group, eligible: flag.roles, locked: flag.locked ?? [], defaults: flag.roles })),
];
const FLAG_BY_KEY = new Map(ALL_FLAGS.map(flag => [flag.key, flag]));

const CONFIG_KEY = "eistatistik_feature_config";
const CHANGE_EVENT = "eistatistik-features";

type FeatureConfig = Partial<Record<string, FeatureRole[]>>;

function readConfig(): FeatureConfig {
  try {
    return JSON.parse(localStorage.getItem(CONFIG_KEY) ?? "{}") as FeatureConfig;
  } catch {
    return {};
  }
}

/** Özelliğin açık olduğu roller (kilitli roller her zaman dahil, uygun olmayanlar hiçbir zaman). */
export function featureRoles(key: string, config: FeatureConfig = typeof window === "undefined" ? {} : readConfig()): FeatureRole[] {
  const definition = FLAG_BY_KEY.get(key);
  if (!definition) return [];
  const stored = config[key];
  const roles = new Set<FeatureRole>([...(stored ?? definition.defaults), ...definition.locked]);
  return definition.eligible.filter(role => roles.has(role));
}

export function setFeatureRoles(key: string, roles: FeatureRole[]) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify({ ...readConfig(), [key]: roles }));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function isFeatureEnabled(key: string, role?: string): boolean {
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
export function useFeatureRoles(key: string): string {
  // Dizi yerine kararlı bir string döner (useSyncExternalStore her okumada aynı değeri beklemeli).
  return useSyncExternalStore(subscribe, () => featureRoles(key).join(","), () => (FLAG_BY_KEY.get(key)?.defaults ?? []).join(","));
}

/** Bütün yapılandırmayı birden geri al (yönetim ekranı "Varsayılanlara dön"). */
export function resetFeatureConfig() {
  localStorage.removeItem(CONFIG_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const snapshot = () => `${localStorage.getItem("eistatistik_role") ?? ""}|${localStorage.getItem(CONFIG_KEY) ?? ""}`;

/**
 * Menü çizen bileşenler için: tek abonelikle `on(anahtar)` döner. Sunucu çıktısında ve ilk boyamada bütün menüler
 * açık kabul edilir (menüler zıplamasın); tarayıcıda yapılandırma okununca kapalı olanlar gizlenir.
 */
export function useFlags(): (key: string) => boolean {
  const state = useSyncExternalStore(subscribe, snapshot, () => "");
  return useCallback((key: string) => {
    if (!state) return true;
    const [role, raw] = [state.slice(0, state.indexOf("|")), state.slice(state.indexOf("|") + 1)];
    if (!role) return true;
    let config: FeatureConfig = {};
    try { config = raw ? JSON.parse(raw) as FeatureConfig : {}; } catch { config = {}; }
    const definition = FLAG_BY_KEY.get(key);
    if (!definition) return true;
    if (!definition.eligible.includes(role as FeatureRole)) return true;
    return featureRoles(key, config).includes(role as FeatureRole);
  }, [state]);
}
