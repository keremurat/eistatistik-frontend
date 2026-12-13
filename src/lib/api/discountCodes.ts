// İndirim kodları (docs/api/discount-codes.md). Yetkiler: `kupon.listele`, `kupon.goruntule`, `kupon.olustur`,
// `kupon.guncelle`, `kupon.sil`. Sipariş detayından tanımlanan kodlar (`kupon.siparis_tanimla`) da aynı kaynağa düşer
// ve `order_code` taşır. Kod boş gönderilirse sunucu benzersiz 10 haneli kod üretir.

import { apiGet, apiPage, apiSend, demo, demoCollection, demoNotFound, demoPage, isDemoMode, type ListQuery, type Page } from "./client";
import { dayFromIso, isoDayFromDay } from "./contentDates";
import { discountCodeSeed } from "./demo/discountCodes";
import { deleteOrderDiscount, readOrderDiscounts, updateOrderDiscount } from "@/app/admin/orderActionData";

export type DiscountType = "percentage" | "amount";

export type DiscountCode = {
  /** Sayısal kimlik (demo: siparişten tanımlanan kodlar metin kimlik taşır). */
  id: number | string;
  code: string;
  description: string;
  /** Kod bir siparişten tanımlandıysa o siparişin numarası. */
  orderCode: string | null;
  discountType: DiscountType;
  /** Yüzde ya da TL tutarı; string ondalık ("4000.00"). */
  value: string;
  usageLimit: number;
  usedCount: number;
  startsOn: string;
  endsOn: string;
};

export type DiscountCodeInput = Pick<DiscountCode, "code" | "description" | "discountType" | "value" | "usageLimit" | "startsOn" | "endsOn">;

/* ── Demo deposu ───────────────────────────────────────────────────────────── */

const store = demoCollection<DiscountCode>("discount_codes", discountCodeSeed);

/** Sipariş detayında tanımlanan kodlar (sipariş ekranının demo kaydı) katalogla birleştirilir. */
function demoVisible(): DiscountCode[] {
  const catalog = store.all();
  const shadowed = new Set(catalog.map(item => String(item.id)));
  const fromOrders: DiscountCode[] = readOrderDiscounts()
    .filter(record => !shadowed.has(record.id))
    .map(record => ({
      id: record.id,
      code: record.code,
      description: `${record.orderCode} nolu sipariş üzerinden oluşturuldu`,
      orderCode: record.orderCode,
      discountType: record.type,
      value: record.value.toFixed(2),
      usageLimit: 1,
      usedCount: 0,
      startsOn: isoDayFromDay(dayFromIso(record.createdAt)) || record.createdAt,
      endsOn: isoDayFromDay(record.expiresAt) || record.expiresAt,
    }));
  return [...fromOrders, ...catalog];
}

function generatedCode() {
  return String(Math.floor(1000000000 + Math.random() * 9000000000));
}

function demoSave(item: DiscountCode) {
  if (readOrderDiscounts().some(record => record.id === String(item.id))) {
    updateOrderDiscount(String(item.id), { code: item.code, type: item.discountType, value: Number(item.value), expiresAt: item.endsOn.split("-").reverse().join(".") });
  }
  const current = store.all();
  const exists = current.some(row => String(row.id) === String(item.id));
  store.replace(exists ? current.map(row => String(row.id) === String(item.id) ? item : row) : [item, ...current]);
  return item;
}

/* ── Uç noktalar ───────────────────────────────────────────────────────────── */

export function listDiscountCodes(query: ListQuery = {}): Promise<Page<DiscountCode>> {
  if (isDemoMode) return demo(demoPage(demoVisible(), query));
  return apiPage<DiscountCode>("/discount-codes", { perPage: 100, ...query });
}

/** Demo ilk boyama: yalnız tohum katalog (hydration uyumlu). */
export const demoDiscountCodesInitial = () => demoPage(discountCodeSeed);

export function getDiscountCode(id: string | number): Promise<DiscountCode> {
  if (isDemoMode) {
    const item = demoVisible().find(entry => String(entry.id) === String(id));
    return item ? demo(item) : Promise.reject(demoNotFound("İndirim kodu"));
  }
  return apiGet<DiscountCode>(`/discount-codes/${encodeURIComponent(String(id))}`);
}

export const demoDiscountCodeInitial = (id: string | number) => discountCodeSeed.find(entry => String(entry.id) === String(id));

export function createDiscountCode(input: DiscountCodeInput): Promise<DiscountCode> {
  if (isDemoMode) {
    const id = store.all().reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
    return demo(demoSave({ ...input, id, code: input.code || generatedCode(), orderCode: null, usedCount: 0 }));
  }
  return apiSend<DiscountCode>("POST", "/discount-codes", input);
}

export function updateDiscountCode(id: string | number, input: DiscountCodeInput): Promise<DiscountCode> {
  if (isDemoMode) {
    const current = demoVisible().find(entry => String(entry.id) === String(id));
    if (!current) return Promise.reject(demoNotFound("İndirim kodu"));
    return demo(demoSave({ ...current, ...input, code: input.code || current.code }));
  }
  return apiSend<DiscountCode>("PATCH", `/discount-codes/${encodeURIComponent(String(id))}`, input);
}

export function deleteDiscountCode(id: string | number): Promise<void> {
  if (isDemoMode) {
    store.remove(id);
    if (readOrderDiscounts().some(record => record.id === String(id))) deleteOrderDiscount(String(id));
    return demo(undefined);
  }
  return apiSend<void>("DELETE", `/discount-codes/${encodeURIComponent(String(id))}`);
}

/** Gösterim: "%10" ya da "4.000 ₺". */
export function formatDiscountValue(type: DiscountType, value: number) {
  const amount = value.toLocaleString("tr-TR");
  return type === "percentage" ? `%${amount}` : `${amount} ₺`;
}
