"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { addFavorite, listFavorites, removeFavorite, type FavoriteRecord } from "@/lib/api/favorites";
import { useResource } from "@/lib/api/useResource";
import { hrefFor } from "@/lib/api/targets";
import type { AccountRole } from "@/lib/api/auth";

// Favori siparişler (design.md §4.3, docs/api/favorites.md): `GET/POST/DELETE /favorites`. Liste kök düzende bir kez
// yüklenir; ekle/çıkar iyimser güncellenir, hata olursa sunucudaki liste yeniden istenir.

export interface Favorite {
  id: string;       // sipariş numarası (benzersiz anahtar)
  label: string;    // display name
  sub?: string;     // secondary line (customer name, date, etc.)
  code?: string;    // sipariş numarası (menüde çip olarak gösterilir)
  href: string;     // navigation link
}

interface FavCtx {
  favs: Favorite[];
  toggle: (item: Favorite) => void;
  isFav: (id: string) => boolean;
}

const Ctx = createContext<FavCtx>({ favs: [], toggle: () => {}, isFav: () => false });

function subscribeRole(notify: () => void) {
  window.addEventListener("eistatistik-access", notify);
  window.addEventListener("storage", notify);
  return () => { window.removeEventListener("eistatistik-access", notify); window.removeEventListener("storage", notify); };
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const role = useSyncExternalStore(subscribeRole, () => localStorage.getItem("eistatistik_role"), () => null);
  // Sunucu çıktısıyla aynı boş listeyle başlar; kayıtlar hydration sonrasında gelir.
  const state = useResource(() => role && role !== "musteri" ? listFavorites() : Promise.resolve<FavoriteRecord[]>([]), [role], { demoInitial: () => [] });
  const { setData, reload } = state;

  const favs = useMemo<Favorite[]>(() => (state.data ?? []).map(record => ({
    id: record.orderCode,
    label: record.title,
    sub: record.subtitle ?? undefined,
    code: record.orderCode,
    href: hrefFor({ kind: "order", code: record.orderCode }, (role ?? "admin") as AccountRole),
  })), [state.data, role]);

  const toggle = useCallback((item: Favorite) => {
    const exists = (state.data ?? []).some(record => record.orderCode === item.id);
    if (exists) {
      setData(current => (current ?? []).filter(record => record.orderCode !== item.id));
      removeFavorite(item.id).catch(reload);
    } else {
      const optimistic: FavoriteRecord = { id: -Date.now(), orderCode: item.id, title: item.label, subtitle: item.sub ?? null, createdAt: new Date().toISOString() };
      setData(current => [...(current ?? []), optimistic]);
      addFavorite({ orderCode: item.id, title: item.label, subtitle: item.sub })
        .then(saved => setData(current => (current ?? []).map(record => record.orderCode === saved.orderCode ? saved : record)))
        .catch(reload);
    }
  }, [state.data, setData, reload]);

  const isFav = useCallback((id: string) => favs.some(f => f.id === id), [favs]);

  return <Ctx.Provider value={{ favs, toggle, isFav }}>{children}</Ctx.Provider>;
}

export function useFavorites() { return useContext(Ctx); }
