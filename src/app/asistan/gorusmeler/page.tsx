"use client";

import { use } from "react";
import { AssistantHeader } from "../AssistantHeader";
import { StaffMeetingsContent } from "../../admin/gorusmeler/page";
import type { PageSearchParams } from "../../../lib/queryState";

export default function AssistantMeetingsPage({ searchParams }: { searchParams: PageSearchParams }) {
  return <div className="app-shell customer-shell">
    <AssistantHeader />
    <main className="admin-dash">
      <StaffMeetingsContent basePath="/asistan/siparisler" tab={use(searchParams).tab} />
    </main>
  </div>;
}
