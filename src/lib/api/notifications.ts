// Bildirimler (docs/api/notifications.md). `GET /notifications` oturumdaki kullanıcının bildirimlerini döner; fiyat/ödeme
// bildirimleri (`price_related: true`) `price_visibility` bayrağı kapalı rollere hiç gönderilmez.
// `viewer` yalnızca demo veri setini seçer; gerçek modda kapsamı backend oturumdan belirler.

import { apiGet, apiSend, demo, isDemoMode } from "./client";
import type { AccountRole } from "./auth";
import type { Target } from "./targets";
import { demoNotificationsFor, markDemoNotificationsRead } from "./demo/notifications";

export type NotificationKind =
  | "order_created" | "order_assigned" | "file_added" | "file_uploaded" | "delivery_added" | "message"
  | "meeting_scheduled" | "meeting_upcoming" | "calendar_updated" | "price_offer" | "payment_notice"
  | "user_registered" | "deadline_reminder" | "overdue_orders" | "task_plan";

export type NotificationItem = {
  id: string;
  kind: NotificationKind;
  title: string;
  /** Bağlam satırı ("Regresyon analizi", "Bugün 14:30 · Kerem Murat"). */
  context: string;
  orderCode?: string | null;
  createdAt: string;
  read: boolean;
  /** Fiyat/ödeme bildirimi. */
  priceRelated: boolean;
  target: Target;
};

/** Hatırlatma türleri: bağlam satırı zamanı zaten taşır, göreli zaman eklenmez. */
export const REMINDER_KINDS: NotificationKind[] = ["meeting_scheduled", "meeting_upcoming", "deadline_reminder", "overdue_orders", "task_plan"];

export function listNotifications(viewer: AccountRole): Promise<NotificationItem[]> {
  if (isDemoMode) return demo(demoNotificationsFor(viewer));
  return apiGet<NotificationItem[]>("/notifications");
}

export const demoNotifications = (viewer: AccountRole) => demoNotificationsFor(viewer);

export function markNotificationRead(viewer: AccountRole, id: string): Promise<void> {
  if (isDemoMode) { markDemoNotificationsRead(viewer, [id]); return Promise.resolve(); }
  return apiSend<void>("PATCH", `/notifications/${encodeURIComponent(id)}/read`);
}

export function markAllNotificationsRead(viewer: AccountRole): Promise<void> {
  if (isDemoMode) { markDemoNotificationsRead(viewer, demoNotificationsFor(viewer).map(item => item.id)); return Promise.resolve(); }
  return apiSend<void>("POST", "/notifications/read_all");
}
