"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { useToast } from "../../../components/ToastProvider";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { AppointmentDraft, AppointmentEditor, draftToInput } from "../AppointmentEditor";
import { cancelAppointment, demoAppointment, demoParticipants, getAppointment, listAppointmentParticipants, updateAppointment } from "@/lib/api/appointments";
import { ApiRequestError } from "@/lib/api/client";
import { useResource } from "@/lib/api/useResource";

export default function AppointmentDetailPage() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell>
      <AppointmentDetail id={params.id} />
    </AdminShell>
  );
}

export function AppointmentDetail({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const state = useResource(() => getAppointment(id), [id], { demoInitial: () => demoAppointment(id) });
  const participants = useResource(() => listAppointmentParticipants(), [], { demoInitial: demoParticipants });
  const item = state.data;

  function save(value: AppointmentDraft) {
    if (!item) return;
    const input = draftToInput(value, item);
    if (!input) return;
    updateAppointment(item.id, input)
      .then(() => { toast.success("Randevu güncellendi."); router.push("/admin/randevular"); })
      .catch((error: Error) => toast.error(error.message));
  }

  function cancel() {
    cancelAppointment(id)
      .then((updated) => { toast.success("Randevu iptal edildi."); state.setData(updated); })
      .catch((error: Error) => toast.error(error.message));
  }

  if (state.error instanceof ApiRequestError && state.error.status === 404) {
    return (
      <div className="fav-page">
        <div className="fav-card fav-empty">
          <strong>Randevu bulunamadı</strong>
          <p>Bu kayıt listede yok.</p>
          <Link className="orders-create" href="/admin/randevular">Listeye dön</Link>
        </div>
      </div>
    );
  }
  if (!item) return <ResourceStatus state={state} label="Randevu" />;
  if (!participants.data) return <ResourceStatus state={participants} label="Randevu formu" />;

  return <AppointmentEditor key={`${item.id}-${item.status}`} initial={item} participants={participants.data} basePath="/admin/randevular" submitLabel="Güncelle" onSubmit={save} onCancel={cancel} />;
}
