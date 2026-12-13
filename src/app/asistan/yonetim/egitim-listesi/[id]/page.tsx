"use client";

import { useParams } from "next/navigation";
import { EducationDetail } from "../../../../admin/egitim-talepleri/egitim-listesi/[id]/page";
import { AssistantHeader } from "../../../AssistantHeader";

export default function AssistantEducationDetailPage() {
  const params = useParams<{ id: string }>();
  return <div className="app-shell customer-shell">
    <AssistantHeader />
    <main className="admin-dash"><EducationDetail id={params.id} /></main>
  </div>;
}
