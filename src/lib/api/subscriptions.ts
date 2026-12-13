// Abonelikler ve abonelik planı (docs/api/subscriptions.md). Yetki `diger.dashboard` (yönetici). Ücret alanları
// (`fee`, `monthly_fee`) yalnızca fiyat görmeye yetkili rollere gönderilir; diğer rollerde alan hiç gelmez.

import { apiGet, apiPage, apiSend, demo, demoCollection, demoNotFound, demoPage, isDemoMode, type ListQuery, type Page } from "./client";
import type { Money } from "./serviceTypes";
import { subscriptionPlanSeed, subscriptionSeed } from "./demo/subscriptions";

export type { Money };
export type SubscriptionStatus = "active" | "passive" | "cancelled";
export type PaymentStatus = "paid" | "pending" | "failed";

export type Subscription = {
  id: number;
  /** `id` null ise müşteri hesabı eşleşmemiştir (silinmiş vb.). */
  customer: { id: number | null; name: string };
  status: SubscriptionStatus;
  startsOn: string;
  endsOn: string;
  /** Yalnızca fiyat görmeye yetkili rollere gelir. */
  fee?: Money;
  paymentStatus: PaymentStatus;
};

export type SubscriptionPlan = {
  name: string;
  description: string;
  /** Yalnızca fiyat görmeye yetkili rollere gelir. */
  monthlyFee?: Money;
  onSale: boolean;
  /** Sunucu hesaplar (salt okunur). */
  activeSubscriberCount: number;
};

export type SubscriptionPlanInput = Omit<SubscriptionPlan, "activeSubscriberCount">;
export type SubscriptionListQuery = ListQuery & { status?: SubscriptionStatus; paymentStatus?: PaymentStatus };

export const SUBSCRIPTION_STATUS_LABEL: Record<SubscriptionStatus, string> = { active: "Aktif", passive: "Pasif", cancelled: "İptal" };
export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = { paid: "Ödendi", pending: "Bekliyor", failed: "Başarısız" };

/** "2.400 TL" (alan gelmediyse "—"). */
export function formatFee(money?: Money) {
  return money ? `${Number(money.amount).toLocaleString("tr-TR")} TL` : "—";
}

/* ── Abonelikler (salt okunur) ──────────────────────────────────────────────── */

export function listSubscriptions(query: SubscriptionListQuery = {}): Promise<Page<Subscription>> {
  if (isDemoMode) return demo(demoPage(subscriptionSeed.filter(item => (!query.status || item.status === query.status) && (!query.paymentStatus || item.paymentStatus === query.paymentStatus)), query));
  return apiPage<Subscription>("/subscriptions", { perPage: 100, ...query });
}

export const demoSubscriptionsInitial = () => demoPage(subscriptionSeed);

export function getSubscription(id: string | number): Promise<Subscription> {
  if (isDemoMode) {
    const item = subscriptionSeed.find(entry => String(entry.id) === String(id));
    return item ? demo(item) : Promise.reject(demoNotFound("Abonelik"));
  }
  return apiGet<Subscription>(`/subscriptions/${encodeURIComponent(String(id))}`);
}

export const demoSubscriptionInitial = (id: string | number) => subscriptionSeed.find(entry => String(entry.id) === String(id));

/* ── Plan (tekil kaynak) ────────────────────────────────────────────────────── */

const planStore = demoCollection<SubscriptionPlan & { id: string }>("subscription_plan", [{ ...subscriptionPlanSeed, id: "plan" }]);

export function getSubscriptionPlan(): Promise<SubscriptionPlan> {
  if (isDemoMode) {
    const stored = planStore.find("plan");
    if (!stored) return demo(subscriptionPlanSeed);
    const plan: Partial<SubscriptionPlan & { id: string }> = { ...stored };
    delete plan.id;
    return demo(plan as SubscriptionPlan);
  }
  return apiGet<SubscriptionPlan>("/subscription-plan");
}

export const demoSubscriptionPlanInitial = () => subscriptionPlanSeed;

export function updateSubscriptionPlan(input: SubscriptionPlanInput): Promise<SubscriptionPlan> {
  if (isDemoMode) {
    const plan = { ...input, activeSubscriberCount: subscriptionPlanSeed.activeSubscriberCount };
    planStore.replace([{ ...plan, id: "plan" }]);
    return demo(plan);
  }
  return apiSend<SubscriptionPlan>("PATCH", "/subscription-plan", input);
}
