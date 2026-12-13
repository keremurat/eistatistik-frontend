"use client";

import { usePathname, useRouter } from "next/navigation";
import { AdminShell } from "../../../AdminShell";
import { useToast } from "../../../../components/ToastProvider";
import { LessonDraft, LessonEditor } from "../LessonEditor";
import { lessonBasePath, toLessonInput } from "../data";
import { createAdminLesson } from "@/lib/api/courseAdmin";

export default function DersEklePage() {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const basePath = lessonBasePath(pathname);

  function save(value: LessonDraft) {
    createAdminLesson(toLessonInput(value)).then(() => {
      toast.success("Ders kaydedildi.");
      router.push(basePath);
    }).catch((error: Error) => toast.error(error.message));
  }

  return (
    <AdminShell>
      <LessonEditor basePath={basePath} submitLabel="Kaydet" onSubmit={save} />
    </AdminShell>
  );
}
