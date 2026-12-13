"use client";

import { usePathname, useRouter } from "next/navigation";
import { AdminShell } from "../../../AdminShell";
import { useToast } from "../../../../components/ToastProvider";
import { ModuleDraft, ModuleEditor } from "../ModuleEditor";
import { moduleBasePath, toModuleInput } from "../data";
import { createAdminModule } from "@/lib/api/courseAdmin";

export default function ModulEklePage() {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const basePath = moduleBasePath(pathname);

  function save(value: ModuleDraft) {
    createAdminModule(toModuleInput(value)).then(() => {
      toast.success("Modül kaydedildi.");
      router.push(basePath);
    }).catch((error: Error) => toast.error(error.message));
  }

  return (
    <AdminShell>
      <ModuleEditor basePath={basePath} submitLabel="Kaydet" onSubmit={save} />
    </AdminShell>
  );
}
