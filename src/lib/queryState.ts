"use client";

import { useState } from "react";

// Doğrudan yönlendirme sözleşmesi: liste ekranları `?tab=`, detay ekranları `?section=` ile açılır
// (ör. `/siparislerim?tab=active`, `/siparislerim/SA260721001?section=files`). Değer yalnızca ekranın
// tanıdığı anahtarlardan biriyse kullanılır; tanınmayan değer sessizce varsayılana düşer.

export type QueryValue = string | string[] | undefined;
export type PageSearchParams = Promise<Record<string, QueryValue>>;

/** Adres parametresini izin verilen anahtarlarla doğrular. */
export function pickParam<T extends string>(raw: QueryValue, allowed: readonly T[], fallback: T): T {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value && (allowed as readonly string[]).includes(value) ? value as T : fallback;
}

/**
 * Adresten gelen başlangıç değerini tutan durum. Kullanıcı ekranda başka sekme seçebilir;
 * aynı sayfadayken adres değişirse (ör. bildirimden aynı siparişin başka bölümüne gidilirse) değer adrese döner.
 */
export function useParamState<T extends string>(fromQuery: T): [T, (value: T) => void] {
  const [value, setValue] = useState(fromQuery);
  const [seen, setSeen] = useState(fromQuery);
  if (seen !== fromQuery) {
    setSeen(fromQuery);
    setValue(fromQuery);
  }
  return [value, setValue];
}
