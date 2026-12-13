"use client";

import { useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { useToast } from "../../../components/ToastProvider";
import { GuideDraft, GuideEditor } from "../GuideEditor";
import { createGuideStep } from "@/lib/api/siteContent";

export default function AddGuideStepPage() {
  const router = useRouter();
  const toast = useToast();

  async function create(value: GuideDraft) {
    try {
      await createGuideStep(value);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Rehber adımı kaydedilemedi.");
      return;
    }
    toast.success("Rehber adımı oluşturuldu.");
    router.push("/admin/rehber-adimlari");
  }

  return (
    <AdminShell>
      <GuideEditor basePath="/admin/rehber-adimlari" submitLabel="Kaydet" onSubmit={create} />
    </AdminShell>
  );
}
