"use client";

import { usePathname, useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { useToast } from "../../../components/ToastProvider";
import { DiscountDraft, DiscountEditor } from "../DiscountEditor";
import { createDiscountCode } from "@/lib/api/discountCodes";

export default function IndirimKoduEklePage() {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const basePath = pathname.startsWith("/editor") ? "/editor/indirim-kodlari" : "/admin/indirim-kodlari";

  async function save(value: DiscountDraft) {
    try {
      await createDiscountCode(value);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "İndirim kodu kaydedilemedi.");
      return;
    }
    toast.success("İndirim kodu kaydedildi.");
    router.push(basePath);
  }

  return (
    <AdminShell>
      <DiscountEditor basePath={basePath} submitLabel="Kaydet" onSubmit={save} />
    </AdminShell>
  );
}
