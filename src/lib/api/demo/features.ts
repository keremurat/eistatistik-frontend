// Demo bayrak yapılandırması (backend bağlanınca kullanılmaz): tarayıcıda `eistatistik_feature_config`.
import type { FeatureConfig, FlagRole } from "../features";

export const DEMO_FEATURE_CONFIG_KEY = "eistatistik_feature_config";

export function readDemoFeatureConfig(): FeatureConfig {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(DEMO_FEATURE_CONFIG_KEY) ?? "{}") as FeatureConfig;
  } catch {
    return {};
  }
}

/** Ham değer (değişiklik algılama için). */
export const rawDemoFeatureConfig = () => localStorage.getItem(DEMO_FEATURE_CONFIG_KEY) ?? "";

export function writeDemoFeatureRoles(key: string, roles: FlagRole[]) {
  localStorage.setItem(DEMO_FEATURE_CONFIG_KEY, JSON.stringify({ ...readDemoFeatureConfig(), [key]: roles }));
}

export function resetDemoFeatureConfig() {
  localStorage.removeItem(DEMO_FEATURE_CONFIG_KEY);
}
