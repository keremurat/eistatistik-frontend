"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { BultenForm } from "../BultenForm";
import { QueryParamGuard } from "../../../components/QueryParamGuard";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { ApiRequestError } from "@/lib/api/client";
import { demoNewsletterInitial, getNewsletter } from "@/lib/api/newsletters";

function EditBulten() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const state = useResource(() => getNewsletter(id), [id], { demoInitial: () => demoNewsletterInitial(id) });
  const item = state.data;

  if (state.error instanceof ApiRequestError && state.error.status === 404) {
    return (
      <AdminShell>
        <div className="fav-page">
          <div className="fav-card fav-empty">
            <strong>Bülten bulunamadı</strong>
            <p>Bu kayıt listede yok.</p>
            <Link className="orders-create" href="/admin/bultenler">Listeye dön</Link>
          </div>
        </div>
      </AdminShell>
    );
  }
  if (!item) return <AdminShell><div className="fav-page"><ResourceStatus state={state} label="Bülten" /></div></AdminShell>;

  return <BultenForm key={JSON.stringify(item)} mode="duzenle" initial={item} />;
}

export default function BultenDuzenlePage() {
  return <Suspense fallback={null}><QueryParamGuard name="id" /><EditBulten /></Suspense>;
}
