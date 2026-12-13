"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { IcerikDetail } from "../../IcerikForm";
import { QueryParamGuard } from "../../../../components/QueryParamGuard";

function EditIcerik() {
  const params = useSearchParams();
  return <IcerikDetail id={params.get("id") ?? ""} />;
}

export default function IcerikDuzenlePage() {
  return <Suspense fallback={null}><QueryParamGuard name="id" fallback="/admin/icerikler" /><EditIcerik /></Suspense>;
}
