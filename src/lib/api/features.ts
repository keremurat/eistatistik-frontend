// Özellik bayrakları ve menü bayrakları (docs/api/features.md). `GET /features` bütün bayrakların açık olduğu rolleri
// döner (`{ "<anahtar>": ["musteri", …] }`); yönetici `PUT /features/:key` ile bir bayrağın rollerini, `DELETE /features`
// ile bütün yapılandırmayı varsayılana döndürür. Demo modda yapılandırma tarayıcıda tutulur (`eistatistik_feature_config`).

import { apiGet, apiSend, demo, isDemoMode } from "./client";
import { readDemoFeatureConfig, resetDemoFeatureConfig, writeDemoFeatureRoles } from "./demo/features";

export type FlagRole = "musteri" | "analizor" | "asistan" | "editor" | "admin";
/** Bayrak anahtarı → açık olduğu roller. Listede olmayan bayrak varsayılanını kullanır. */
export type FeatureConfig = Partial<Record<string, FlagRole[]>>;

export function getFeatureConfig(): Promise<FeatureConfig> {
  if (isDemoMode) return demo(readDemoFeatureConfig());
  return apiGet<FeatureConfig>("/features");
}

/** Demo modda eşzamanlı okuma (bayrak kancaları senkron çalışır). */
export const demoFeatureConfig = () => readDemoFeatureConfig();

export function saveFeatureRoles(key: string, roles: FlagRole[]): Promise<void> {
  if (isDemoMode) { writeDemoFeatureRoles(key, roles); return Promise.resolve(); }
  return apiSend<void>("PUT", `/features/${encodeURIComponent(key)}`, { roles });
}

export function resetFeatures(): Promise<void> {
  if (isDemoMode) { resetDemoFeatureConfig(); return Promise.resolve(); }
  return apiSend<void>("DELETE", "/features");
}
