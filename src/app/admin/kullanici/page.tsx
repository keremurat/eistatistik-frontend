"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell } from "../AdminShell";
import { KULLANICILAR } from "../kullanici-yonetimi/data";

/**
 * Eski müşteri raporu rotası. Yeni dildeki kullanıcı detayına yönlendirir:
 * `?arama=` ile gelen ad eşleşirse ilgili `/admin/kullanici-yonetimi/[id]`, yoksa kullanıcı listesi.
 */
function LegacyUserRedirect() {
  const router = useRouter();
  const query = useSearchParams().get("arama")?.trim().toLocaleLowerCase("tr-TR") ?? "";

  useEffect(() => {
    const user = query ? KULLANICILAR.find((record) => record.adSoyad.toLocaleLowerCase("tr-TR").startsWith(query)) : undefined;
    router.replace(user ? `/admin/kullanici-yonetimi/${user.id}` : "/admin/kullanici-yonetimi");
  }, [query, router]);

  return <div className="fav-page"><div className="fav-card fav-empty"><strong>Kullanıcı detayına yönlendiriliyorsunuz…</strong></div></div>;
}

export default function LegacyUserPage() {
  return <AdminShell><Suspense><LegacyUserRedirect /></Suspense></AdminShell>;
}
