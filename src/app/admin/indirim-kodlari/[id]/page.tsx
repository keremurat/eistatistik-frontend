"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { useToast } from "../../../components/ToastProvider";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { DiscountDraft, DiscountEditor } from "../DiscountEditor";
import { useResource } from "@/lib/api/useResource";
import { ApiRequestError } from "@/lib/api/client";
import { deleteDiscountCode, demoDiscountCodeInitial, getDiscountCode, updateDiscountCode } from "@/lib/api/discountCodes";

export default function IndirimKoduDetailPage() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell>
      <DiscountDetail id={params.id} />
    </AdminShell>
  );
}

export function DiscountDetail({ id }: { id: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const basePath = pathname.startsWith("/editor") ? "/editor/indirim-kodlari" : "/admin/indirim-kodlari";
  const state = useResource(() => getDiscountCode(id), [id], { demoInitial: () => demoDiscountCodeInitial(id) });
  const item = state.data;

  async function save(value: DiscountDraft) {
    if (!item) return;
    try {
      await updateDiscountCode(item.id, value);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "İndirim kodu kaydedilemedi.");
      return;
    }
    toast.success("İndirim kodu güncellendi.");
    router.push(basePath);
  }

  async function remove() {
    try {
      await deleteDiscountCode(id);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "İndirim kodu silinemedi.");
      return;
    }
    toast.success("İndirim kodu silindi.");
    router.push(basePath);
  }

  if (state.error instanceof ApiRequestError && state.error.status === 404) {
    return (
      <div className="fav-page">
        <div className="fav-card fav-empty">
          <strong>İndirim kodu bulunamadı</strong>
          <p>Bu kayıt listede yok.</p>
          <Link className="orders-create" href={basePath}>Listeye dön</Link>
        </div>
      </div>
    );
  }
  if (!item) return <div className="fav-page"><ResourceStatus state={state} label="İndirim kodu" /></div>;

  return <DiscountEditor key={JSON.stringify(item)} initial={item} basePath={basePath} submitLabel="Değişiklikleri kaydet" onSubmit={save} onDelete={remove} />;
}
