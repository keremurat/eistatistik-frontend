"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { ServiceTypeEditor } from "../ServiceTypeEditor";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { useToast } from "../../../components/ToastProvider";
import { useResource } from "@/lib/api/useResource";
import { ApiRequestError } from "@/lib/api/client";
import { deleteServiceType, demoServiceTypeInitial, demoServiceTypesInitial, getServiceType, listServiceTypes, updateServiceType, type ServiceTypeInput } from "@/lib/api/serviceTypes";

export default function SiparisTuruDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const state = useResource(() => getServiceType(params.id), [params.id], { demoInitial: () => demoServiceTypeInitial(params.id) });
  const listState = useResource(() => listServiceTypes(), [], { demoInitial: demoServiceTypesInitial });
  const serviceType = state.data;
  const existingCodes = (listState.data?.items ?? []).filter((item) => String(item.id) !== params.id).map((item) => item.code);

  async function save(value: ServiceTypeInput) {
    try {
      await updateServiceType(Number(params.id), value);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Sipariş türü kaydedilemedi.");
      return;
    }
    router.push("/admin/siparis-turleri");
  }

  async function remove() {
    try {
      await deleteServiceType(Number(params.id));
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Sipariş türü silinemedi.");
      return;
    }
    router.push("/admin/siparis-turleri");
  }

  return (
    <AdminShell>
      {state.error instanceof ApiRequestError && state.error.status === 404 ? (
        <div className="fav-page">
          <div className="fav-card fav-empty">
            <strong>Sipariş türü bulunamadı</strong>
            <p>Bu kayıt listede yok.</p>
            <Link className="orders-create" href="/admin/siparis-turleri">Listeye dön</Link>
          </div>
        </div>
      ) : !serviceType ? (
        <div className="fav-page"><ResourceStatus state={state} label="Sipariş türü" /></div>
      ) : (
        <ServiceTypeEditor key={JSON.stringify(serviceType)} initial={serviceType} existingCodes={existingCodes} submitLabel="Değişiklikleri kaydet" onSubmit={save} onDelete={remove} />
      )}
    </AdminShell>
  );
}
