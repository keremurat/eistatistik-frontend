"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { AdminShell } from "../../../AdminShell";
import { useToast } from "../../../../components/ToastProvider";
import { EducationDraft, EducationEditor } from "../EducationEditor";
import { editorBasePath, toCourseInput, toEgitim } from "../data";
import { deleteAdminCourse, demoAdminCourse, getAdminCourse, updateAdminCourse, type AdminCourse } from "@/lib/api/courseAdmin";
import { ApiRequestError } from "@/lib/api/client";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../../../components/ResourceStatus";

export default function EgitimDetailPage() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell>
      <EducationDetail id={params.id} />
    </AdminShell>
  );
}

export function EducationDetail({ id }: { id: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const basePath = editorBasePath(pathname);
  const state = useResource<AdminCourse | undefined>(() => getAdminCourse(id), [id], { demoInitial: () => demoAdminCourse(id) });
  const course = state.data;

  function save(value: EducationDraft) {
    if (!course) return;
    updateAdminCourse(course.id, toCourseInput(value, course)).then(() => {
      toast.success("Eğitim güncellendi.");
      router.push(basePath);
    }).catch((error: Error) => toast.error(error.message));
  }

  function remove() {
    if (!course) return;
    deleteAdminCourse(course.id).then(() => {
      toast.success("Eğitim silindi.");
      router.push(basePath);
    }).catch((error: Error) => toast.error(error.message));
  }

  const notFound = state.error instanceof ApiRequestError && state.error.status === 404;
  if (!notFound && (state.error || !course)) return <ResourceStatus state={state} label="Eğitim" />;
  if (notFound || !course) {
    return (
      <div className="fav-page">
        <div className="fav-card fav-empty">
          <strong>Eğitim bulunamadı</strong>
          <p>Bu kayıt listede yok.</p>
          <Link className="orders-create" href={basePath}>Listeye dön</Link>
        </div>
      </div>
    );
  }

  const item = toEgitim(course);
  return <EducationEditor key={JSON.stringify(course)} initial={item} basePath={basePath} submitLabel="Değişiklikleri kaydet" onSubmit={save} onDelete={remove} />;
}
