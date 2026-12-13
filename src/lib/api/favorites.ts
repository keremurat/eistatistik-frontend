// Favoriler (docs/api/favorites.md): oturumdaki kullanıcının favori siparişleri. `favorites` bayrağı rol için
// kapalıysa backend 403 döner. Demo modda hesap bazında tarayıcıda tutulur.

import { apiGet, apiSend, demo, isDemoMode } from "./client";
import { demoFavoriteStore } from "./demo/favorites";

export type FavoriteRecord = {
  id: number;
  orderCode: string;
  /** Siparişin adı. */
  title: string;
  /** Bağlam satırı (müşteri adı vb.). */
  subtitle?: string | null;
  createdAt: string;
};

export type FavoriteInput = { orderCode: string; title?: string; subtitle?: string };

export function listFavorites(): Promise<FavoriteRecord[]> {
  if (isDemoMode) return demo(demoFavoriteStore.all());
  return apiGet<FavoriteRecord[]>("/favorites");
}

export function addFavorite(input: FavoriteInput): Promise<FavoriteRecord> {
  if (isDemoMode) return demo(demoFavoriteStore.add(input));
  return apiSend<FavoriteRecord>("POST", "/favorites", { orderCode: input.orderCode });
}

export function removeFavorite(orderCode: string): Promise<void> {
  if (isDemoMode) { demoFavoriteStore.remove(orderCode); return Promise.resolve(); }
  return apiSend<void>("DELETE", `/favorites/${encodeURIComponent(orderCode)}`);
}
