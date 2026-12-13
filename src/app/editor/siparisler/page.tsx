"use client";

import { use } from "react";
import { AdminShell } from "../../admin/AdminShell";
import { SharedOrdersList } from "../../admin/siparisler/page";
import type { PageSearchParams } from "../../../lib/queryState";

export default function EditorOrdersPage({ searchParams }: { searchParams: PageSearchParams }) {
  return <AdminShell><SharedOrdersList basePath="/editor/siparisler" tab={use(searchParams).tab} /></AdminShell>;
}
