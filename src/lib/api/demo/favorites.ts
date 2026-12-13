// Demo favori deposu (backend bağlanınca kullanılmaz): hesap bazında tarayıcıda (`admin_favorites_v2:<hesap>`).
// Eski biçimde (`{ id, label, sub, code, href }`) kaydedilmiş favoriler okunurken API biçimine çevrilir.
import { accountStorageKey } from "@/app/lib/accountStorage";
import type { FavoriteInput, FavoriteRecord } from "../favorites";

const STORAGE_KEY = "admin_favorites_v2";
type Stored = FavoriteRecord | { id: string; label: string; sub?: string; code?: string };

function read(): FavoriteRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const items = JSON.parse(localStorage.getItem(accountStorageKey(STORAGE_KEY)) ?? "[]") as Stored[];
    return items.map((item, index) => "orderCode" in item ? item : { id: index + 1, orderCode: item.code ?? item.id, title: item.label, subtitle: item.sub ?? null, createdAt: new Date(0).toISOString() });
  } catch {
    return [];
  }
}

const write = (items: FavoriteRecord[]) => { try { localStorage.setItem(accountStorageKey(STORAGE_KEY), JSON.stringify(items)); } catch { /* depolama kapalı */ } };

export const demoFavoriteStore = {
  all: read,
  add(input: FavoriteInput): FavoriteRecord {
    const items = read();
    const existing = items.find(item => item.orderCode === input.orderCode);
    if (existing) return existing;
    const record: FavoriteRecord = { id: Date.now(), orderCode: input.orderCode, title: input.title ?? input.orderCode, subtitle: input.subtitle ?? null, createdAt: new Date().toISOString() };
    write([...items, record]);
    return record;
  },
  remove(orderCode: string) { write(read().filter(item => item.orderCode !== orderCode)); },
};
