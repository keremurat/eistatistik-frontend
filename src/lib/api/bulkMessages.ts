// Toplu mesaj (docs/api/bulk-messages.md). Yönetici sipariş türü/durumu/tarih aralığıyla hedef kitleyi süzer ve mesajı
// gönderim kuyruğuna alır (`kullanici.whatsapp`). Gönderim arka planda yapılır; cevap kuyruk kaydını döner.

import { apiGet, apiSend, demo, isDemoMode } from "./client";
import { demoAudienceOrders, demoBulkMessageOptions } from "./demo/bulkMessages";

export type Option = { value: string; label: string };
export type BulkMessageOptions = { orderTypes: Option[]; orderStatuses: Option[] };

export type AudienceFilters = { orderType?: string; orderStatus?: string; from?: string; to?: string };
export type AudienceOrder = { code: string; customerName: string; orderType: string; status: string };
export type Audience = { orders: AudienceOrder[]; total: number };

export type BulkMessageInput = AudienceFilters & { orderCode?: string | null; notifyByEmail: boolean; message: string };
export type BulkMessageReceipt = { id: number; status: "queued"; recipientCount: number; queuedAt: string };

/** `GET /bulk_messages/options` — filtre seçenekleri (sipariş türleri ve durumları). */
export function getBulkMessageOptions(): Promise<BulkMessageOptions> {
  if (isDemoMode) return demo(demoBulkMessageOptions);
  return apiGet<BulkMessageOptions>("/bulk_messages/options");
}

export const demoBulkOptions = () => demoBulkMessageOptions;

function demoFilter(filters: AudienceFilters): Audience {
  const orders = demoAudienceOrders.filter(order => (!filters.orderType || order.orderType === filters.orderType) && (!filters.orderStatus || order.status === filters.orderStatus));
  return { orders, total: orders.length };
}

/** `GET /bulk_messages/audience` — filtreye uyan siparişler (alıcılar bunların müşterileridir). */
export function getBulkMessageAudience(filters: AudienceFilters): Promise<Audience> {
  if (isDemoMode) return demo(demoFilter(filters));
  return apiGet<Audience>("/bulk_messages/audience", filters);
}

export const demoBulkAudience = (filters: AudienceFilters) => demoFilter(filters);

/** `POST /bulk_messages` — 202, mesaj kuyruğa alınır. 422 `fields.message`. */
export function sendBulkMessage(input: BulkMessageInput): Promise<BulkMessageReceipt> {
  if (isDemoMode) {
    const recipientCount = input.orderCode ? 1 : demoFilter(input).total;
    return demo({ id: Date.now(), status: "queued", recipientCount, queuedAt: new Date().toISOString() });
  }
  return apiSend<BulkMessageReceipt>("POST", "/bulk_messages", input);
}

/** `14.12.2026` → `2026-12-14` (gönderilecek gün). */
export const dayToIso = (text: string) => { const [day, month, year] = text.split("."); return year ? `${year}-${month}-${day}` : undefined; };
