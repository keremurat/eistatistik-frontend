"use client";

import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AdminShell } from "../AdminShell";
import { ServiceSelectionContent } from "../../hizmetler/page";
import { NewRequestContent } from "../../yeni-analiz-talebi/page";

/**
 * Personel (yönetici / editör) analiz talebi akışı. Müşterinin yeni tek sayfalık akışını
 * kendi kabuğu içinde kullanır: önce hizmet kataloğu, hizmet seçilince tek sayfa form.
 */
function StaffNewRequestFlow() {
  const pathname = usePathname();
  const service = useSearchParams().get("service");
  const base = pathname.startsWith("/editor") ? "/editor" : "/admin";
  const requestHref = `${base}/yeni-analiz-talebi`;

  return service ? (
    <div className="request-page request-one-page staff-request-page" key={service}>
      <NewRequestContent servicesHref={requestHref} ordersHref={`${base}/siparisler`} />
    </div>
  ) : (
    <div className="request-page service-selection-page staff-request-page">
      <ServiceSelectionContent requestHref={requestHref} />
    </div>
  );
}

export default function StaffNewRequestPage() {
  return <AdminShell><Suspense><StaffNewRequestFlow /></Suspense></AdminShell>;
}
