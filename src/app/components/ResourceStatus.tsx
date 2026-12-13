"use client";

import type { ResourceState } from "@/lib/api/useResource";

/**
 * Bir kaynağın yükleniyor / hata durumunu ekranın kendi kart dilinde gösterir (docs/api/README.md). Veri hazırsa
 * hiçbir şey çizmez; ekran `if (!state.data) return <ResourceStatus state={state} />` kalıbıyla kullanır.
 */
export function ResourceStatus<T>({ state, label = "Veriler" }: { state: Pick<ResourceState<T>, "loading" | "error" | "reload" | "data">; label?: string }) {
  if (state.error) {
    return <section className="fav-card fav-empty resource-status" role="alert">
      <strong>{label} yüklenemedi</strong>
      <p>{state.error.message}</p>
      <button type="button" className="cd-action cd-action-quiet" onClick={state.reload}>Tekrar dene</button>
    </section>;
  }
  if (state.loading && state.data === undefined) {
    return <section className="fav-card fav-empty resource-status" aria-busy="true"><strong>{label} yükleniyor</strong><p>Lütfen bekleyin.</p></section>;
  }
  return null;
}
