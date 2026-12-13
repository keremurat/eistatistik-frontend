// Ortak API istemcisi (docs/api/README.md). Backend Rails API-only: `/api/v1/...`, snake_case JSON, cevap `{ data, meta? }`,
// hata `{ error: { code, message, fields? } }`, değiştiren isteklerde `X-CSRF-Token`, aynı kök çerez oturumu.
// Next.js `/api/*` isteklerini `API_BASE_URL`e yönlendirir (next.config.ts). Ekranlar bu dosyayı doğrudan kullanmaz;
// her kaynağın kendi modülü (`src/lib/api/<kaynak>.ts`) vardır ve demo modda aynı fonksiyonlar demo veriyi döndürür.

import { ApiRequestError, getCsrfToken, type ApiErrorBody } from "./auth";
import { isDemoMode } from "../demo";

export { ApiRequestError, isDemoMode };

/** Sayfalı liste cevabı (`meta.page`, `meta.per_page`, `meta.total`). */
export type Page<T> = { items: T[]; page: number; perPage: number; total: number };
export type ListQuery = { page?: number; perPage?: number; q?: string; [filter: string]: string | number | boolean | undefined };

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

const camel = (key: string) => key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
const snake = (key: string) => key.replace(/[A-Z]/g, c => `_${c.toLowerCase()}`);

function mapKeys(value: unknown, fn: (key: string) => string): unknown {
  if (Array.isArray(value)) return value.map(item => mapKeys(item, fn));
  if (value && typeof value === "object" && !(value instanceof Date) && !(value instanceof Blob)) {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [fn(k), mapKeys(v, fn)]));
  }
  return value;
}

/** Rails'ten gelen snake_case anahtarları camelCase'e çevirir (iç içe). */
export const toCamel = <T>(value: unknown) => mapKeys(value, camel) as T;
/** Gönderilen camelCase anahtarları snake_case'e çevirir (iç içe). */
export const toSnake = (value: unknown) => mapKeys(value, snake) as Json;

function queryString(query?: ListQuery) {
  if (!query) return "";
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => { if (value !== undefined && value !== "") params.set(snake(key), String(value)); });
  const text = params.toString();
  return text ? `?${text}` : "";
}

async function errorFrom(response: Response) {
  let body: ApiErrorBody = {};
  try { body = (await response.json()) as ApiErrorBody; } catch { /* proxy/HTML cevabı */ }
  return new ApiRequestError(body.error?.message ?? "Sunucu isteği tamamlanamadı", response.status, body.error?.code ?? "request_failed", body.error?.fields);
}

/** Tek istek. `body` camelCase verilir, snake_case gönderilir; cevap camelCase döner. `FormData` olduğu gibi gönderilir. */
export async function apiRequest<T>(path: string, options: { method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"; body?: unknown; query?: ListQuery } = {}): Promise<{ data: T; meta?: Record<string, unknown> }> {
  const method = options.method ?? "GET";
  const headers: Record<string, string> = { Accept: "application/json" };
  let body: BodyInit | undefined;
  if (options.body instanceof FormData) body = options.body;
  else if (options.body !== undefined) { headers["Content-Type"] = "application/json"; body = JSON.stringify(toSnake(options.body)); }
  if (method !== "GET") headers["X-CSRF-Token"] = await getCsrfToken();
  const response = await fetch(`/api/v1${path}${queryString(options.query)}`, { method, credentials: "same-origin", cache: "no-store", headers, body });
  if (!response.ok) throw await errorFrom(response);
  if (response.status === 204) return { data: undefined as T };
  const json = toCamel<{ data: T; meta?: Record<string, unknown> }>(await response.json());
  return json;
}

export async function apiGet<T>(path: string, query?: ListQuery) { return (await apiRequest<T>(path, { query })).data; }
export async function apiSend<T>(method: "POST" | "PATCH" | "PUT" | "DELETE", path: string, body?: unknown) { return (await apiRequest<T>(path, { method, body })).data; }

/** Sayfalı liste: `{ data: T[], meta: { page, per_page, total } }`. */
export async function apiPage<T>(path: string, query?: ListQuery): Promise<Page<T>> {
  const { data, meta } = await apiRequest<T[]>(path, { query });
  return { items: data, page: Number(meta?.page ?? query?.page ?? 1), perPage: Number(meta?.perPage ?? query?.perPage ?? data.length), total: Number(meta?.total ?? data.length) };
}

/* ── Demo modu ─────────────────────────────────────────────────────────────── */

/** Demo cevabı: gerçek istekle aynı imza için Promise döner. */
export const demo = <T>(value: T): Promise<T> => Promise.resolve(structuredClone(value));

/** Demo 404: `Promise.reject(demoNotFound("Sipariş"))` biçiminde kullanılır. */
export function demoNotFound(what: string): ApiRequestError {
  return new ApiRequestError(`${what} bulunamadı`, 404, "not_found");
}

/** Demo listesini sayfalar (gerçek API'nin `meta` davranışını taklit eder). */
export function demoPage<T>(items: T[], query: ListQuery = {}): Page<T> {
  const perPage = query.perPage ?? items.length ?? 1;
  const page = query.page ?? 1;
  return { items: items.slice((page - 1) * perPage, page * perPage), page, perPage, total: items.length };
}

/**
 * Demo modda kalıcı koleksiyon: tohum veri + tarayıcıda yapılan değişiklikler (localStorage). Backend bağlanınca
 * kullanılmaz. Sunucu çıktısında yalnız tohum veri döner (hydration uyumu).
 */
export function demoCollection<T extends { id: string | number }>(storageKey: string, seed: T[]) {
  const key = `eistatistik_demo_${storageKey}`;
  const read = (): T[] => {
    if (typeof window === "undefined") return seed;
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T[] : seed; } catch { return seed; }
  };
  const write = (items: T[]) => { localStorage.setItem(key, JSON.stringify(items)); };
  return {
    all: read,
    find: (id: string | number) => read().find(item => String(item.id) === String(id)),
    create: (item: T) => { write([item, ...read()]); return item; },
    update: (id: string | number, patch: Partial<T>) => {
      let updated: T | undefined;
      write(read().map(item => String(item.id) === String(id) ? (updated = { ...item, ...patch }) : item));
      return updated;
    },
    remove: (id: string | number) => { write(read().filter(item => String(item.id) !== String(id))); },
    replace: write,
  };
}
