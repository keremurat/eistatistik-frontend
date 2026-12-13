"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { AdminShell } from "../../../AdminShell";
import { useToast } from "../../../../components/ToastProvider";
import { ModuleDraft, ModuleEditor } from "../ModuleEditor";
import { moduleBasePath, toModuleInput, toModul } from "../data";
import { deleteAdminModule, demoAdminModule, getAdminModule, updateAdminModule, type AdminModule } from "@/lib/api/courseAdmin";
import { ApiRequestError } from "@/lib/api/client";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../../../components/ResourceStatus";

export default function ModulDetailPage() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell>
      <ModuleDetail id={params.id} />
    </AdminShell>
  );
}

export function ModuleDetail({ id }: { id: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const basePath = moduleBasePath(pathname);
  const state = useResource<AdminModule | undefined>(() => getAdminModule(id), [id], { demoInitial: () => demoAdminModule(id) });
  const record = state.data;

  function save(value: ModuleDraft) {
    if (!record) return;
    updateAdminModule(record.id, toModuleInput(value)).then(() => {
      toast.success("Modül güncellendi.");
      router.push(basePath);
    }).catch((error: Error) => toast.error(error.message));
  }

  function remove() {
    if (!record) return;
    deleteAdminModule(record.id).then(() => {
      toast.success("Modül silindi.");
      router.push(basePath);
    }).catch((error: Error) => toast.error(error.message));
  }

  const notFound = state.error instanceof ApiRequestError && state.error.status === 404;
  if (!notFound && (state.error || !record)) return <ResourceStatus state={state} label="Modül" />;
  if (notFound || !record) {
    return (
      <div className="fav-page">
        <div className="fav-card fav-empty">
          <strong>Modül bulunamadı</strong>
          <p>Bu kayıt listede yok.</p>
          <Link className="orders-create" href={basePath}>Listeye dön</Link>
        </div>
      </div>
    );
  }

  const item = toModul(record);
  return <ModuleEditor key={JSON.stringify(record)} initial={item} basePath={basePath} submitLabel="Değişiklikleri kaydet" onSubmit={save} onDelete={remove} />;
}
