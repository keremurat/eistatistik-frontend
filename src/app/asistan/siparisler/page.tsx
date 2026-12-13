"use client";

import { use } from "react";
import type { PageSearchParams } from "../../../lib/queryState";
import { SharedOrdersList } from "../../admin/siparisler/page";
import { FavoritesProvider } from "../../admin/FavoritesContext";
import { AssistantHeader } from "../AssistantHeader";

export default function AssistantOrdersPage({ searchParams }: { searchParams: PageSearchParams }) {
  return (
    <FavoritesProvider>
      <div className="app-shell customer-shell">
        <AssistantHeader />
        <main className="admin-dash">
          <SharedOrdersList basePath="/asistan/siparisler" tab={use(searchParams).tab} />
        </main>
      </div>
    </FavoritesProvider>
  );
}
