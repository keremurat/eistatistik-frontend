"use client";

import { usePathname } from "next/navigation";

/** Ekleme / düzenleme sayfalarının başlığı (design.md §1.1): adres `/ekle` ile bitiyorsa `create`, değilse `edit`. */
export function FormPageTitle({ create, edit }: { create: string; edit: string }) {
  const pathname = usePathname();
  return <h1 className="fav-form-title">{pathname.endsWith("/ekle") ? create : edit}</h1>;
}
