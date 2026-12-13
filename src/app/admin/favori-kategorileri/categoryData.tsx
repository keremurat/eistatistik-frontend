import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";

export type CategoryIconName =
  | "tag"
  | "bookmark"
  | "star"
  | "heart"
  | "folder"
  | "layers"
  | "briefcase"
  | "archive"
  | "award"
  | "chart"
  | "users"
  | "calendar";

export type FavoriteCategory = {
  id: string;
  name: string;
  order: number;
  color: string;
  icon: CategoryIconName;
  favoriteCount: number;
};

export const FAVORITE_CATEGORY_STORAGE_KEY = "eistatistik.favorite-categories.v1";

export const CATEGORY_COLORS = [
  { value: "#1775a9", label: "Mavi" },
  { value: "#22877f", label: "Turkuaz" },
  { value: "#287a55", label: "Yeşil" },
  { value: "#b66d2e", label: "Amber" },
  { value: "#ad4f4f", label: "Kırmızı" },
  { value: "#7157cf", label: "Mor" },
  { value: "#c95784", label: "Pembe" },
  { value: "#238ca8", label: "Camgöbeği" },
  { value: "#c96824", label: "Turuncu" },
  { value: "#54687a", label: "Füme" },
] as const;

export const CATEGORY_ICONS: { value: CategoryIconName; label: string }[] = [
  { value: "tag", label: "Etiket" },
  { value: "bookmark", label: "Yer imi" },
  { value: "star", label: "Yıldız" },
  { value: "heart", label: "Kalp" },
  { value: "folder", label: "Klasör" },
  { value: "layers", label: "Katmanlar" },
  { value: "briefcase", label: "Çanta" },
  { value: "archive", label: "Arşiv" },
  { value: "award", label: "Rozet" },
  { value: "chart", label: "Grafik" },
  { value: "users", label: "Kullanıcılar" },
  { value: "calendar", label: "Takvim" },
];

const ICON_NAMES: Record<CategoryIconName, MenuIconName> = {
  tag: "tag",
  bookmark: "bookmark",
  star: "star",
  heart: "heart",
  folder: "folder",
  layers: "layers",
  briefcase: "briefcase",
  archive: "archive",
  award: "award",
  chart: "chart",
  users: "users",
  calendar: "calendar",
};

export function CategoryIcon({ name, size = 20 }: { name: CategoryIconName; size?: number }) {
  return (
    <MenuIcon name={ICON_NAMES[name]} size={size} />
  );
}

export function readFavoriteCategories(): FavoriteCategory[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FAVORITE_CATEGORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as FavoriteCategory[];
    return Array.isArray(parsed) ? parsed.sort((a, b) => a.order - b.order) : [];
  } catch {
    return [];
  }
}

export function writeFavoriteCategories(categories: FavoriteCategory[]) {
  window.localStorage.setItem(FAVORITE_CATEGORY_STORAGE_KEY, JSON.stringify(categories));
}
