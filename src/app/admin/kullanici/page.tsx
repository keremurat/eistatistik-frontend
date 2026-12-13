"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell } from "../AdminShell";
import { listUsers } from "@/lib/api/users";

/**
 * Eski müşteri raporu rotası. Yeni dildeki kullanıcı detayına yönlendirir:
 * `?arama=` ile gelen ad eşleşirse ilgili `/admin/kullanici-yonetimi/[id]`, yoksa kullanıcı listesi.
 */
function LegacyUserRedirect() {
  const router = useRouter();
  const query = useSearchParams().get("arama")?.trim().toLocaleLowerCase("tr-TR") ?? "";

  useEffect(() => {
    let active = true;
    const lookup = query ? listUsers({ q: query, perPage: 50 }).then((page) => page.items.find((record) => record.name.toLocaleLowerCase("tr-TR").startsWith(query))).catch(() => undefined) : Promise.resolve(undefined);
    lookup.then((user) => { if (active) router.replace(user ? `/admin/kullanici-yonetimi/${user.id}` : "/admin/kullanici-yonetimi"); });
    return () => { active = false; };
  }, [query, router]);

  return <div className="fav-page"><div className="fav-card fav-empty"><strong>Kullanıcı detayına yönlendiriliyorsunuz…</strong></div></div>;
}

export default function LegacyUserPage() {
  return <AdminShell><Suspense><LegacyUserRedirect /></Suspense></AdminShell>;
}
