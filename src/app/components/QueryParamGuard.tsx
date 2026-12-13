"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Düzenleme sayfaları kayıt numarasını adresten (`?id=`) alır. Numara yoksa sayfa boş "bulunamadı" göstermez,
 * listeye döner (varsayılan: adresin `/duzenle` öncesi). `<Suspense>` içinde kullanılır.
 */
export function QueryParamGuard({ name = "id", fallback }: { name?: string; fallback?: string }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const missing = !params.get(name);
  useEffect(() => {
    if (missing) router.replace(fallback ?? pathname.replace(/\/duzenle$/, ""));
  }, [missing, fallback, pathname, router]);
  return null;
}
