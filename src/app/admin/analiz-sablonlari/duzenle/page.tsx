"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SablonDetail } from "../SablonForm";
import { QueryParamGuard } from "../../../components/QueryParamGuard";

function EditSablon() {
  const params = useSearchParams();
  return <SablonDetail id={params.get("id") ?? ""} />;
}

export default function SablonDuzenlePage() {
  return <Suspense fallback={null}><QueryParamGuard name="id" /><EditSablon /></Suspense>;
}
