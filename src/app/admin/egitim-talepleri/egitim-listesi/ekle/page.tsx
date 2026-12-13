"use client";

import { usePathname, useRouter } from "next/navigation";
import { AdminShell } from "../../../AdminShell";
import { useToast } from "../../../../components/ToastProvider";
import { EducationDraft, EducationEditor } from "../EducationEditor";
import { editorBasePath, toCourseInput } from "../data";
import { createAdminCourse } from "@/lib/api/courseAdmin";

export default function EgitimEklePage() {
  return (
    <AdminShell>
      <EducationCreate />
    </AdminShell>
  );
}

export function EducationCreate() {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const basePath = editorBasePath(pathname);

  function save(value: EducationDraft) {
    createAdminCourse(toCourseInput(value)).then(() => {
      toast.success("Eğitim kaydedildi.");
      router.push(basePath);
    }).catch((error: Error) => toast.error(error.message));
  }

  return <EducationEditor basePath={basePath} submitLabel="Kaydet" onSubmit={save} />;
}
