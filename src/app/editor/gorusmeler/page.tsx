"use client";

import { use } from "react";
import { AdminShell } from "../../admin/AdminShell";
import { StaffMeetingsContent } from "../../admin/gorusmeler/page";
import type { PageSearchParams } from "../../../lib/queryState";

export default function EditorMeetingsPage({ searchParams }: { searchParams: PageSearchParams }) {
  return <AdminShell><StaffMeetingsContent basePath="/editor/siparisler" tab={use(searchParams).tab} /></AdminShell>;
}
