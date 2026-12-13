"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isDemoMode } from "../demo";
import { ApiRequestError } from "./auth";

export type ResourceState<T> = {
  data: T | undefined;
  loading: boolean;
  error: ApiRequestError | Error | null;
  /** Veriyi yeniden ister (ör. kayıt sonrası). */
  reload: () => void;
  /** İyimser güncelleme: sunucu cevabını beklemeden ekrandaki veriyi değiştirir. */
  setData: (update: T | ((current: T | undefined) => T)) => void;
};

/**
 * Ekranların tek veri kancası (docs/api/README.md). `load` kaynağın API fonksiyonudur (`listOrders` vb.).
 * Demo modda `demoInitial` verilirse ilk boyamada veri hazırdır (yükleniyor durumu ve zıplama olmaz); ardından `load`
 * demo deposundaki güncel veriyi getirir. Gerçek modda istek atılır; `deps` değişince yeniden istenir.
 */
export function useResource<T>(load: () => Promise<T>, deps: readonly unknown[], options: { demoInitial?: () => T } = {}): ResourceState<T> {
  const initial = isDemoMode && options.demoInitial ? options.demoInitial() : undefined;
  const [data, setDataState] = useState<T | undefined>(initial);
  const [loading, setLoading] = useState(initial === undefined);
  const [error, setError] = useState<ApiRequestError | Error | null>(null);
  const [version, setVersion] = useState(0);
  const loadRef = useRef(load);
  useEffect(() => { loadRef.current = load; });

  useEffect(() => {
    let active = true;
    // Eşzamanlı fırlatan bir yükleyici de Promise zincirine alınır (sayfa çökmez, hata durumu gösterilir).
    Promise.resolve().then(() => loadRef.current())
      .then(result => { if (active) { setDataState(result); setError(null); } })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason : new Error(String(reason))); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `deps` çağıran tarafından verilir
  }, [...deps, version]);

  const reload = useCallback(() => setVersion(value => value + 1), []);
  const setData = useCallback((update: T | ((current: T | undefined) => T)) => {
    setDataState(current => typeof update === "function" ? (update as (current: T | undefined) => T)(current) : update);
  }, []);

  return { data, loading, error, reload, setData };
}
