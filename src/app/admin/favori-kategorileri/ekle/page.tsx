"use client";

import { useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { CategoryEditor } from "../CategoryEditor";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { useToast } from "../../../components/ToastProvider";
import { useResource } from "@/lib/api/useResource";
import { createFavoriteCategory, demoFavoriteCategoriesInitial, listFavoriteCategories, type FavoriteCategoryInput } from "@/lib/api/favoriteCategories";

export default function AddFavoriteCategoryPage() {
  const router = useRouter();
  const toast = useToast();
  // Varsayılan sıra kayıtlı kategori sayısından gelir; demo depodaki sayı tohumdan farklıysa form yeniden kurulur.
  const state = useResource(() => listFavoriteCategories(), [], { demoInitial: demoFavoriteCategoriesInitial });
  const order = state.data ? state.data.total + 1 : undefined;

  async function save(value: FavoriteCategoryInput) {
    try {
      await createFavoriteCategory(value);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Kategori kaydedilemedi.");
      return;
    }
    router.push("/admin/favori-kategorileri");
  }

  return (
    <AdminShell>
      {order === undefined
        ? (state.error ? <div className="fav-page"><ResourceStatus state={state} label="Kategoriler" /></div> : null)
        : <CategoryEditor key={order} initial={{ order }} submitLabel="Kaydet" onSubmit={save} />}
    </AdminShell>
  );
}
