// Özellik bayrakları (feature flags), design.md §0.8. Yönetici `/admin/ozellikler` ekranından her özelliği rol
// bazında açar/kapatır. Yapılandırma `GET /features` ile yüklenir ve modül düzeyinde önbellekte tutulur (kancalar
// senkron okur); değişiklik `PUT /features/:key`, varsayılana dönüş `DELETE /features` (docs/api/features.md).
// Demo modda yapılandırma tarayıcıda (`eistatistik_feature_config`) tutulur. Varsayılanlar aşağıdadır.
//
// Yetki ile karıştırılmamalı: yetki "bu rol bu işlemi yapabilir mi" (permissions), bayrak "bu özellik bu rol için
// açık mı" sorusunun cevabıdır. Bayrağı kapatmak yalnızca arayüzü gizler; hassas veri (ör. fiyat) için backend'in
// veriyi o role hiç göndermemesi gerekir.

import { useCallback, useSyncExternalStore } from "react";
import { MENU_FLAGS } from "./menuFlags";
import { isDemoMode } from "./demo";
import { getFeatureConfig, resetFeatures, saveFeatureRoles, type FeatureConfig, type FlagRole } from "./api/features";
import { rawDemoFeatureConfig, readDemoFeatureConfig } from "./api/demo/features";

export type FeatureKey = "favorites" | "price_visibility";
export type FeatureRole = FlagRole;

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

const CHANGE_EVENT = "eistatistik-features";
const emit = () => window.dispatchEvent(new Event(CHANGE_EVENT));

/* Gerçek mod önbelleği: oturumdaki rol için `GET /features` cevabı. Rol değişince (giriş/çıkış) yeniden yüklenir. */
let liveConfig: FeatureConfig = {};
let liveRaw = "";
let liveFor: string | null | undefined;

function loadLiveConfig(force = false) {
  if (typeof window === "undefined" || isDemoMode) return;
  const role = localStorage.getItem("eistatistik_role");
  if (!force && liveFor === role) return;
  liveFor = role;
  if (!role) { liveConfig = {}; liveRaw = ""; emit(); return; }
  getFeatureConfig()
    .then(config => { if (liveFor !== role) return; liveConfig = config; liveRaw = JSON.stringify(config); emit(); })
    .catch(() => { /* bayraklar yüklenemezse varsayılanlar geçerli kalır */ });
}

function readConfig(): FeatureConfig {
  return isDemoMode ? readDemoFeatureConfig() : liveConfig;
}

const rawConfig = () => isDemoMode ? rawDemoFeatureConfig() : liveRaw;

/** Özelliğin açık olduğu roller (kilitli roller her zaman dahil, uygun olmayanlar hiçbir zaman). */
export function featureRoles(key: string, config: FeatureConfig = typeof window === "undefined" ? {} : readConfig()): FeatureRole[] {
  const definition = FLAG_BY_KEY.get(key);
  if (!definition) return [];
  const stored = config[key];
  const roles = new Set<FeatureRole>([...(stored ?? definition.defaults), ...definition.locked]);
  return definition.eligible.filter(role => roles.has(role));
}

export function setFeatureRoles(key: string, roles: FeatureRole[]): Promise<void> {
  if (!isDemoMode) { liveConfig = { ...liveConfig, [key]: roles }; liveRaw = JSON.stringify(liveConfig); }
  const saved = saveFeatureRoles(key, roles);
  emit();
  return saved.catch(error => { loadLiveConfig(true); throw error; });
}

export function isFeatureEnabled(key: string, role?: string): boolean {
  if (typeof window === "undefined") return false;
  const current = role ?? localStorage.getItem("eistatistik_role") ?? "";
  return featureRoles(key).includes(current as FeatureRole);
}

function subscribe(notify: () => void) {
  loadLiveConfig();
  const onAccess = () => { loadLiveConfig(); notify(); };
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGE_EVENT, notify);
  window.addEventListener("eistatistik-access", onAccess);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGE_EVENT, notify);
    window.removeEventListener("eistatistik-access", onAccess);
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
export function resetFeatureConfig(): Promise<void> {
  if (!isDemoMode) { liveConfig = {}; liveRaw = ""; }
  const done = resetFeatures();
  emit();
  return done.finally(() => loadLiveConfig(true));
}

const snapshot = () => `${localStorage.getItem("eistatistik_role") ?? ""}|${rawConfig()}`;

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
