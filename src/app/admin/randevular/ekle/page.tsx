"use client";

import { useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { useToast } from "../../../components/ToastProvider";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { AppointmentDraft, AppointmentEditor, draftToInput } from "../AppointmentEditor";
import { createAppointment, listAppointmentParticipants, demoParticipants } from "@/lib/api/appointments";
import { useResource } from "@/lib/api/useResource";

export default function AddAppointmentPage() {
  const router = useRouter();
  const toast = useToast();
  const participants = useResource(() => listAppointmentParticipants(), [], { demoInitial: demoParticipants });

  function create(value: AppointmentDraft) {
    const input = draftToInput(value);
    if (!input) return;
    createAppointment({ ...input, status: "planned" })
      .then(() => { toast.success("Randevu oluşturuldu."); router.push("/admin/randevular"); })
      .catch((error: Error) => toast.error(error.message));
  }

  return (
    <AdminShell>
      {participants.data
        ? <AppointmentEditor participants={participants.data} basePath="/admin/randevular" submitLabel="Randevu oluştur" onSubmit={create} />
        : <ResourceStatus state={participants} label="Randevu formu" />}
    </AdminShell>
  );
}
