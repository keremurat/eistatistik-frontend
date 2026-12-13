// Proje muhasebesi (docs/api/accounting.md). Yönetici projeye bağlı gelen/giden cari kayıt oluşturur ve listeler.
// Para alanları içerdiği için yalnızca yönetici (yetki `diger.dashboard` + fiyat görünürlüğü) erişir.

import { apiGet, apiPage, apiSend, demo, demoPage, isDemoMode, type Page } from "./client";
import { demoAccountingEntries, demoAccountingUsers } from "./demo/accounting";

export type Money = { amount: string; currency: "TRY" };
export type AccountingDirection = "incoming" | "outgoing";
export type AccountingUser = { id: number; name: string };

export type AccountingEntry = {
  id: number;
  projectName: string;
  direction: AccountingDirection;
  unit: string;
  amount: Money;
  user: AccountingUser;
  orderCode: string | null;
  createdAt: string;
};

export type AccountingEntryInput = { projectName: string; direction: AccountingDirection; unit: string; amount: Money; userId: number; orderCode: string | null };
export type AccountingListQuery = { q?: string; direction?: AccountingDirection; page?: number; perPage?: number };

/** `GET /accounting_entries/users` — kayıt açılabilecek kullanıcılar. */
export function listAccountingUsers(): Promise<AccountingUser[]> {
  if (isDemoMode) return demo(demoAccountingUsers);
  return apiGet<AccountingUser[]>("/accounting_entries/users");
}

export const demoAccountingUserList = () => demoAccountingUsers;

/** `GET /accounting_entries` — sayfalı kayıt listesi (en yeni önce). */
export function listAccountingEntries(query: AccountingListQuery = {}): Promise<Page<AccountingEntry>> {
  if (isDemoMode) return demo(demoPage(demoAccountingEntries.all().filter(entry => !query.direction || entry.direction === query.direction), query));
  return apiPage<AccountingEntry>("/accounting_entries", query);
}

/** `POST /accounting_entries` — 422 `fields` (ör. `amount: ["0'dan küçük olamaz"]`). */
export function createAccountingEntry(input: AccountingEntryInput): Promise<AccountingEntry> {
  if (isDemoMode) {
    const { userId, ...rest } = input;
    const user = demoAccountingUsers.find(item => item.id === userId) ?? { id: userId, name: "" };
    const id = demoAccountingEntries.all().reduce((max, entry) => Math.max(max, entry.id), 0) + 1;
    return demo(demoAccountingEntries.create({ ...rest, id, user, createdAt: new Date().toISOString() }));
  }
  return apiSend<AccountingEntry>("POST", "/accounting_entries", input);
}
