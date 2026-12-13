import { Suspense } from "react";
import { AssistantHeader } from "../../AssistantHeader";
import { SharedOrderDetail } from "../../../admin/siparisler/OrderDetailContent";

export default async function AssistantOrderDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;

  return (
    <div className="app-shell customer-shell">
      <AssistantHeader />
      <main id="assistant-main" className="admin-dash">
        <Suspense>
          <SharedOrderDetail
            audience="asistan"
            orderCode={code}
          />
        </Suspense>
      </main>
    </div>
  );
}
