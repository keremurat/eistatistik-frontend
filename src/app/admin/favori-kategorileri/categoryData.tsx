import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";

import type { CategoryIconName } from "@/lib/api/favoriteCategories";

export type { CategoryIconName, FavoriteCategory } from "@/lib/api/favoriteCategories";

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
