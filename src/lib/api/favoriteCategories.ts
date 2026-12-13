// Favori kategorileri (docs/api/favorite-categories.md): personelin favori siparişlerini grupladığı kategoriler.
// Yönetim yetkisi `siparis.dashboard`. `favorite_count` sunucuda hesaplanır. Demo tohumu boştur.

import { apiGet, apiPage, apiSend, demo, demoCollection, demoNotFound, demoPage, isDemoMode, type ListQuery, type Page } from "./client";

export type CategoryIconName = "tag" | "bookmark" | "star" | "heart" | "folder" | "layers" | "briefcase" | "archive" | "award" | "chart" | "users" | "calendar";

export type FavoriteCategory = {
  id: number;
  name: string;
  order: number;
  /** Paletten bir renk (`#1775a9` …). */
  color: string;
  icon: CategoryIconName;
  favoriteCount: number;
};

export type FavoriteCategoryInput = Pick<FavoriteCategory, "name" | "order" | "color" | "icon">;

const store = demoCollection<FavoriteCategory>("favorite_categories", []);
const byOrder = (items: FavoriteCategory[]) => [...items].sort((a, b) => a.order - b.order);

export function listFavoriteCategories(query: ListQuery = {}): Promise<Page<FavoriteCategory>> {
  if (isDemoMode) return demo(demoPage(byOrder(store.all()), query));
  return apiPage<FavoriteCategory>("/favorite-categories", { perPage: 100, ...query });
}

export const demoFavoriteCategoriesInitial = () => demoPage<FavoriteCategory>([]);

export function getFavoriteCategory(id: string | number): Promise<FavoriteCategory> {
  if (isDemoMode) {
    const item = store.find(id);
    return item ? demo(item) : Promise.reject(demoNotFound("Kategori"));
  }
  return apiGet<FavoriteCategory>(`/favorite-categories/${encodeURIComponent(String(id))}`);
}

/** Tohum boş olduğundan demo ilk boyamada kayıt yoktur (yükleniyor gösterilir). */
export const demoFavoriteCategoryInitial = (): FavoriteCategory | undefined => undefined;

export function createFavoriteCategory(input: FavoriteCategoryInput): Promise<FavoriteCategory> {
  if (isDemoMode) {
    const item = { ...input, id: Math.max(0, ...store.all().map(entry => entry.id)) + 1, favoriteCount: 0 };
    store.replace([...store.all(), item]);
    return demo(item);
  }
  return apiSend<FavoriteCategory>("POST", "/favorite-categories", input);
}

export function updateFavoriteCategory(id: number, input: FavoriteCategoryInput): Promise<FavoriteCategory> {
  if (isDemoMode) {
    const item = store.update(id, input);
    return item ? demo(item) : Promise.reject(demoNotFound("Kategori"));
  }
  return apiSend<FavoriteCategory>("PATCH", `/favorite-categories/${id}`, input);
}

export function deleteFavoriteCategory(id: number): Promise<void> {
  if (isDemoMode) { store.remove(id); return demo(undefined); }
  return apiSend<void>("DELETE", `/favorite-categories/${id}`);
}
