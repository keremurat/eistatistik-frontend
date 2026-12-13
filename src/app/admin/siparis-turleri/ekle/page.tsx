"use client";

import { useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { ServiceTypeEditor } from "../ServiceTypeEditor";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { useToast } from "../../../components/ToastProvider";
import { useResource } from "@/lib/api/useResource";
import { createServiceType, demoServiceTypesInitial, listServiceTypes, type ServiceTypeInput } from "@/lib/api/serviceTypes";

export default function SiparisTuruEklePage() {
  const router = useRouter();
  const toast = useToast();
  // Sıra ve kod kontrolü kayıtlı türlere göre yapılır; demo depodaki liste tohumdan farklıysa form yeniden kurulur.
  const state = useResource(() => listServiceTypes(), [], { demoInitial: demoServiceTypesInitial });
  const current = state.data?.items;

  async function save(value: ServiceTypeInput) {
    try {
      await createServiceType(value);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Sipariş türü kaydedilemedi.");
      return;
    }
    router.push("/admin/siparis-turleri");
  }

  return (
    <AdminShell>
      {!current ? (state.error ? <div className="fav-page"><ResourceStatus state={state} label="Sipariş türleri" /></div> : null) : (
        <ServiceTypeEditor
          key={current.map((type) => type.code).join(",")}
          initial={{ id: 0, code: "", title: "", description: "", order: (state.data?.total ?? current.length) + 1, status: "active", initialFee: { amount: "0.00", currency: "TRY" }, helpVideo: "", deliveryTimes: [], deliveryTypes: [], logoUrl: "", automaticPricing: false }}
          existingCodes={current.map((type) => type.code)}
          submitLabel="Kaydet"
          onSubmit={save}
        />
      )}
    </AdminShell>
  );
}
