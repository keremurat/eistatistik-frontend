"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { useToast } from "../../../components/ToastProvider";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { MessageTemplateEditor } from "../MessageTemplateEditor";
import { MessageTemplate } from "../messageTemplateData";
import { ApiRequestError } from "@/lib/api/client";
import { deleteMessageTemplate, demoMessageTemplate, getMessageTemplate, updateMessageTemplate } from "@/lib/api/messageTemplates";
import { useResource } from "@/lib/api/useResource";

export default function MesajSablonuDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const templateState = useResource(() => getMessageTemplate(params.id), [params.id], { demoInitial: () => demoMessageTemplate(params.id) as MessageTemplate });
  const notFound = templateState.error instanceof ApiRequestError && templateState.error.status === 404;
  const template = notFound ? null : templateState.data;
  const failed = (reason: unknown, fallback: string) => toast.error(reason instanceof Error ? reason.message : fallback);

  async function save(value: Omit<MessageTemplate, "id">) {
    try {
      await updateMessageTemplate(params.id, { title: value.title, body: value.body });
      toast.success("Mesaj şablonu güncellendi.");
      router.push("/admin/mesaj-sablonlari");
    } catch (reason) { failed(reason, "Mesaj şablonu güncellenemedi."); }
  }

  async function remove() {
    try {
      await deleteMessageTemplate(params.id);
      toast.success("Mesaj şablonu silindi.");
      router.push("/admin/mesaj-sablonlari");
    } catch (reason) { failed(reason, "Mesaj şablonu silinemedi."); }
  }

  return (
    <AdminShell>
      {template === undefined ? (templateState.error ? <div className="fav-page"><ResourceStatus state={templateState} label="Mesaj şablonu" /></div> : null) : template === null ? (
        <div className="fav-page">
          <div className="fav-card fav-empty">
            <strong>Mesaj şablonu bulunamadı</strong>
            <p>Bu kayıt listede yok.</p>
            <Link className="orders-create" href="/admin/mesaj-sablonlari">Listeye dön</Link>
          </div>
        </div>
      ) : (
        <MessageTemplateEditor key={`${template.title}\n${template.body}`} initial={template} submitLabel="Değişiklikleri kaydet" onSubmit={save} onDelete={remove} />
      )}
    </AdminShell>
  );
}
