"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { HizmetDetail } from "../HizmetForm";
import { QueryParamGuard } from "../../../components/QueryParamGuard";

function EditHizmet() {
  const params = useSearchParams();
  return <HizmetDetail id={params.get("id") ?? ""} />;
}

export default function HizmetDuzenlePage() {
  return <Suspense fallback={null}><QueryParamGuard name="id" /><EditHizmet /></Suspense>;
}
