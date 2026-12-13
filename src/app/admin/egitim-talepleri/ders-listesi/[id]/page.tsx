"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { AdminShell } from "../../../AdminShell";
import { useToast } from "../../../../components/ToastProvider";
import { LessonDraft, LessonEditor } from "../LessonEditor";
import { lessonBasePath, toLessonInput, toDers } from "../data";
import { deleteAdminLesson, demoAdminLesson, getAdminLesson, updateAdminLesson, type AdminLesson } from "@/lib/api/courseAdmin";
import { ApiRequestError } from "@/lib/api/client";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../../../components/ResourceStatus";

export default function DersDetailPage() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell>
      <LessonDetail id={params.id} />
    </AdminShell>
  );
}

export function LessonDetail({ id }: { id: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const basePath = lessonBasePath(pathname);
  const state = useResource<AdminLesson | undefined>(() => getAdminLesson(id), [id], { demoInitial: () => demoAdminLesson(id) });
  const record = state.data;

  function save(value: LessonDraft) {
    if (!record) return;
    updateAdminLesson(record.id, toLessonInput(value)).then(() => {
      toast.success("Ders güncellendi.");
      router.push(basePath);
    }).catch((error: Error) => toast.error(error.message));
  }

  function remove() {
    if (!record) return;
    deleteAdminLesson(record.id).then(() => {
      toast.success("Ders silindi.");
      router.push(basePath);
    }).catch((error: Error) => toast.error(error.message));
  }

  const notFound = state.error instanceof ApiRequestError && state.error.status === 404;
  if (!notFound && (state.error || !record)) return <ResourceStatus state={state} label="Ders" />;
  if (notFound || !record) {
    return (
      <div className="fav-page">
        <div className="fav-card fav-empty">
          <strong>Ders bulunamadı</strong>
          <p>Bu kayıt listede yok.</p>
          <Link className="orders-create" href={basePath}>Listeye dön</Link>
        </div>
      </div>
    );
  }

  const item = toDers(record);
  return <LessonEditor key={JSON.stringify(record)} initial={item} basePath={basePath} submitLabel="Değişiklikleri kaydet" onSubmit={save} onDelete={remove} />;
}
