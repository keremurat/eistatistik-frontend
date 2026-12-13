import { Suspense } from "react";
import { AdminShell } from "../../AdminShell";
import { SharedOrderDetail } from "../OrderDetailContent";
import { orderTitleFor } from "../orderTitles";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <AdminShell><Suspense><SharedOrderDetail orderCode={code} orderTitle={orderTitleFor(code)} /></Suspense></AdminShell>;
}
