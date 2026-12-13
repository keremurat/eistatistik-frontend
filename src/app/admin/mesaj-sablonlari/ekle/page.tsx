"use client";

import { useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { useToast } from "../../../components/ToastProvider";
import { MessageTemplateEditor } from "../MessageTemplateEditor";
import { MessageTemplate } from "../messageTemplateData";
import { createMessageTemplate } from "@/lib/api/messageTemplates";

export default function MesajSablonuEklePage() {
  const router = useRouter();
  const toast = useToast();

  async function save(value: Omit<MessageTemplate, "id">) {
    try {
      await createMessageTemplate({ title: value.title, body: value.body });
      toast.success("Mesaj şablonu kaydedildi.");
      router.push("/admin/mesaj-sablonlari");
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Mesaj şablonu kaydedilemedi.");
    }
  }

  return (
    <AdminShell>
      <MessageTemplateEditor submitLabel="Kaydet" onSubmit={save} />
    </AdminShell>
  );
}
