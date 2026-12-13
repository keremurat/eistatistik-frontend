"use client";

import { EducationCreate } from "../../../../admin/egitim-talepleri/egitim-listesi/ekle/page";
import { AssistantHeader } from "../../../AssistantHeader";

export default function AssistantEducationCreatePage() {
  return <div className="app-shell customer-shell">
    <AssistantHeader />
    <main className="admin-dash"><EducationCreate /></main>
  </div>;
}
