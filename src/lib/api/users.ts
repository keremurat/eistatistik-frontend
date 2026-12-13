// Kullanıcılar (docs/api/users.md). Personel kullanıcı listesini, detayını ve detay sekmelerini (siparişler, eğitim
// talepleri, aktivite, cari) okur; yönetici düzenler/siler. Para alanları (`price`, `stats.payments`, cari hareketler)
// yalnızca fiyat görmeye yetkili rollere (`price_visibility`) gönderilir; kapalı rolde `GET /users/:id/ledger` 403 döner.

import { apiGet, apiPage, apiSend, demo, demoNotFound, demoPage, isDemoMode, type Page } from "./client";
import { demoUserRecords, demoUsers } from "./demo/users";

export type Money = { amount: string; currency: "TRY" };

/** Rol anahtarları rol yönetimiyle aynıdır (`src/app/admin/rol-yonetimi/data.ts`). */
export type UserRole = "customer" | "admin" | "analyzer" | "editor" | "asistan";
export type UserStatus = "active" | "passive";
export type AccountType = "individual" | "corporate";

export type UserSummary = {
  id: number;
  name: string;
  email: string;
  phone: string;
  accountType: AccountType;
  status: UserStatus;
  role: UserRole;
  /** Kayıt günü (`2025-03-12`). */
  registeredOn: string;
  university?: string;
  faculty?: string;
  department?: string;
  city?: string;
  district?: string;
  address?: string;
};

export type UserStats = {
  orderCount: number;
  educationRequestCount: number;
  activityCount: number;
  /** Yalnızca fiyat görmeye yetkili rollere gelir. Ödeme yoksa `null`. */
  payments?: { min: Money; max: Money; total: Money; average: Money } | null;
};

export type UserDetail = UserSummary & { stats: UserStats };

export type UserOrder = {
  code: string;
  service: string;
  orderedOn: string;
  status: "in_progress" | "delivered" | "pending" | "cancelled";
  /** Yalnızca fiyat görmeye yetkili rollere gelir. */
  price?: Money;
};

export type UserEducationRequest = { course: string; requestedOn: string; status: "in_progress" | "completed" | "pending" };
export type UserActivity = { occurredAt: string; action: string; ip: string };
export type LedgerEntry = { date: string; description: string; amount: Money; kind: "payment" | "refund" | "debt" };

export type UserListQuery = { role?: UserRole; q?: string; page?: number; perPage?: number };
export type UserUpdate = Partial<Pick<UserSummary, "name" | "email" | "phone" | "role" | "status" | "university" | "faculty" | "department" | "city" | "district" | "address">>;

/* ── Demo yardımcıları ─────────────────────────────────────────────────────── */

const money = (value: number): Money => ({ amount: value.toFixed(2), currency: "TRY" });

function demoRecord(id: number | string) {
  return demoUserRecords.find(record => String(record.user.id) === String(id));
}

function demoStats(id: number): UserStats {
  const record = demoRecord(id);
  const paid = (record?.ledger ?? []).filter(item => item.kind === "payment").map(item => Number(item.amount.amount));
  const total = paid.reduce((sum, value) => sum + value, 0);
  const orderCount = record?.orders.length ?? 0;
  return {
    orderCount,
    educationRequestCount: record?.educationRequests.length ?? 0,
    activityCount: record?.activities.length ?? 0,
    payments: paid.length ? { min: money(Math.min(...paid)), max: money(Math.max(...paid)), total: money(total), average: money(orderCount ? Math.round(total / orderCount) : 0) } : null,
  };
}

function matches(user: UserSummary, query: UserListQuery) {
  if (query.role && user.role !== query.role) return false;
  const needle = query.q?.trim().toLocaleLowerCase("tr-TR");
  return !needle || `${user.name} ${user.email} ${user.phone} ${user.id}`.toLocaleLowerCase("tr-TR").includes(needle);
}

/* ── Uç noktalar ───────────────────────────────────────────────────────────── */

/** `GET /users` — sayfalı kullanıcı listesi. */
export function listUsers(query: UserListQuery = {}): Promise<Page<UserSummary>> {
  if (isDemoMode) return demo(demoPage(demoUsers.all().filter(user => matches(user, query)), query));
  return apiPage<UserSummary>("/users", query);
}

/** Demo modda ilk boyama için eşzamanlı veri (tohum; tarayıcı değişiklikleri `listUsers` ile gelir). */
export const demoUserList = (query: UserListQuery = {}) => demoPage(demoUserRecords.map(record => record.user).filter(user => matches(user, query)), query);

/** `GET /users/:id` — profil + istatistikler. */
export function getUser(id: number | string): Promise<UserDetail> {
  if (isDemoMode) {
    const user = demoUsers.find(id);
    return user ? demo({ ...user, stats: demoStats(user.id) }) : Promise.reject(demoNotFound("Kullanıcı"));
  }
  return apiGet<UserDetail>(`/users/${encodeURIComponent(String(id))}`);
}

export function demoUser(id: number | string): UserDetail | undefined {
  const record = demoRecord(id);
  return record ? { ...record.user, stats: demoStats(record.user.id) } : undefined;
}

/** `PATCH /users/:id` — yönetici düzenlemesi. 422 `fields` ile alan hataları döner. */
export function updateUser(id: number, patch: UserUpdate): Promise<UserDetail> {
  if (isDemoMode) {
    const updated = demoUsers.update(id, patch);
    return updated ? demo({ ...updated, stats: demoStats(id) }) : Promise.reject(demoNotFound("Kullanıcı"));
  }
  return apiSend<UserDetail>("PATCH", `/users/${id}`, patch);
}

/** `DELETE /users/:id` — 204. */
export function deleteUser(id: number): Promise<void> {
  if (isDemoMode) { demoUsers.remove(id); return demo(undefined); }
  return apiSend<void>("DELETE", `/users/${id}`);
}

/** `GET /users/:id/orders`. */
export function listUserOrders(id: number | string): Promise<UserOrder[]> {
  if (isDemoMode) return demo(demoRecord(id)?.orders ?? []);
  return apiGet<UserOrder[]>(`/users/${encodeURIComponent(String(id))}/orders`);
}

/** `GET /users/:id/education_requests`. */
export function listUserEducationRequests(id: number | string): Promise<UserEducationRequest[]> {
  if (isDemoMode) return demo(demoRecord(id)?.educationRequests ?? []);
  return apiGet<UserEducationRequest[]>(`/users/${encodeURIComponent(String(id))}/education_requests`);
}

/** `GET /users/:id/activities` — en yeni önce. */
export function listUserActivities(id: number | string): Promise<UserActivity[]> {
  if (isDemoMode) return demo(demoRecord(id)?.activities ?? []);
  return apiGet<UserActivity[]>(`/users/${encodeURIComponent(String(id))}/activities`);
}

/** `GET /users/:id/ledger` — cari hareketler; yalnızca fiyat görmeye yetkili roller. */
export function listUserLedger(id: number | string): Promise<LedgerEntry[]> {
  if (isDemoMode) return demo(demoRecord(id)?.ledger ?? []);
  return apiGet<LedgerEntry[]>(`/users/${encodeURIComponent(String(id))}/ledger`);
}

/** Demo modda detay sekmelerinin eşzamanlı verisi. */
export const demoUserTabs = (id: number | string) => {
  const record = demoRecord(id);
  return { orders: record?.orders ?? [], educationRequests: record?.educationRequests ?? [], activities: record?.activities ?? [], ledger: record?.ledger ?? [] };
};

/* ── Biçimlendirme ─────────────────────────────────────────────────────────── */

/** `2025-03-12` → `12.03.2025`. */
export const formatDay = (value: string) => { const [year, month, day] = value.slice(0, 10).split("-"); return `${day}.${month}.${year}`; };

/** ISO zaman → `20.07.2026 14:32` (İstanbul saati). */
export const formatDateTime = (iso: string) => new Date(iso).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }).replace(",", "");
