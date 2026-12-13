"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { CategoryEditor } from "../CategoryEditor";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { useToast } from "../../../components/ToastProvider";
import { useResource } from "@/lib/api/useResource";
import { ApiRequestError } from "@/lib/api/client";
import { deleteFavoriteCategory, demoFavoriteCategoryInitial, getFavoriteCategory, updateFavoriteCategory, type FavoriteCategoryInput } from "@/lib/api/favoriteCategories";

export default function FavoriteCategoryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const state = useResource(() => getFavoriteCategory(params.id), [params.id], { demoInitial: demoFavoriteCategoryInitial });
  const category = state.data;

  async function save(value: FavoriteCategoryInput) {
    try {
      await updateFavoriteCategory(Number(params.id), value);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Kategori kaydedilemedi.");
      return;
    }
    router.push("/admin/favori-kategorileri");
  }

  async function remove() {
    try {
      await deleteFavoriteCategory(Number(params.id));
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Kategori silinemedi.");
      return;
    }
    router.push("/admin/favori-kategorileri");
  }

  return (
    <AdminShell>
      {state.error instanceof ApiRequestError && state.error.status === 404 ? (
        <div className="fav-page">
          <div className="fav-card fav-empty">
            <strong>Kategori bulunamadı</strong>
            <p>Bu kayıt listede yok.</p>
            <Link className="orders-create" href="/admin/favori-kategorileri">Listeye dön</Link>
          </div>
        </div>
      ) : !category ? (
        <div className="fav-page"><ResourceStatus state={state} label="Kategori" /></div>
      ) : (
        <CategoryEditor key={JSON.stringify(category)} initial={category} submitLabel="Değişiklikleri kaydet" onSubmit={save} onDelete={remove} />
      )}
    </AdminShell>
  );
}
