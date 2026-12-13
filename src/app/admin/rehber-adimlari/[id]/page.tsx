"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { useToast } from "../../../components/ToastProvider";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { GuideDraft, GuideEditor } from "../GuideEditor";
import { useResource } from "@/lib/api/useResource";
import { ApiRequestError } from "@/lib/api/client";
import { deleteGuideStep, demoGuideStepInitial, getGuideStep, updateGuideStep } from "@/lib/api/siteContent";

export default function GuideStepDetailPage() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell>
      <GuideStepDetail id={params.id} />
    </AdminShell>
  );
}

export function GuideStepDetail({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const state = useResource(() => getGuideStep(id), [id], { demoInitial: demoGuideStepInitial });
  const item = state.data;

  async function save(value: GuideDraft) {
    try {
      await updateGuideStep(Number(id), value);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Rehber adımı kaydedilemedi.");
      return;
    }
    toast.success("Rehber adımı güncellendi.");
    router.push("/admin/rehber-adimlari");
  }

  async function remove() {
    try {
      await deleteGuideStep(Number(id));
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Rehber adımı silinemedi.");
      return;
    }
    toast.success("Rehber adımı silindi.");
    router.push("/admin/rehber-adimlari");
  }

  if (state.error instanceof ApiRequestError && state.error.status === 404) {
    return (
      <div className="fav-page">
        <div className="fav-card fav-empty">
          <strong>Rehber adımı bulunamadı</strong>
          <p>Bu kayıt listede yok.</p>
          <Link className="orders-create" href="/admin/rehber-adimlari">Listeye dön</Link>
        </div>
      </div>
    );
  }
  if (!item) return <div className="fav-page"><ResourceStatus state={state} label="Rehber adımı" /></div>;

  return <GuideEditor key={JSON.stringify(item)} initial={item} basePath="/admin/rehber-adimlari" submitLabel="Güncelle" onSubmit={save} onDelete={remove} />;
}
