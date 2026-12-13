import { Suspense } from "react";
import { AdminShell } from "../../../admin/AdminShell";
import { SharedOrderDetail } from "../../../admin/siparisler/OrderDetailContent";
import { orderTitleFor } from "../../../admin/siparisler/orderTitles";

export default async function EditorOrderDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <AdminShell><Suspense><SharedOrderDetail audience="editor" orderCode={code} orderTitle={orderTitleFor(code)} /></Suspense></AdminShell>;
}
