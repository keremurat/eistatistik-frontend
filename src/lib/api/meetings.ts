// Görüşmeler (docs/api/meetings.md). `GET /meetings` oturumdaki kullanıcının görebildiği görüşmeleri döner:
// müşteri kendi siparişlerinin görüşmelerini, analizör kendisine atananları, personel hepsini.
// `viewer` yalnızca demo veri setini seçer; gerçek modda kapsamı backend oturumdan belirler.

import { apiGet, demo, isDemoMode } from "./client";
import type { AccountRole } from "./auth";
import { demoMeetingsFor } from "./demo/meetings";

export type Person = { id: number; name: string };
export type MeetingStatus = "scheduled" | "completed" | "cancelled";

export type Meeting = {
  id: number;
  title: string;
  note: string;
  startsAt: string;
  durationMinutes: number;
  status: MeetingStatus;
  /** Görüşme kanalı (şimdilik yalnız Google Meet). */
  channel: "google_meet";
  joinUrl?: string | null;
  orderCode: string;
  customer: Person;
  analyst: Person;
};

export type MeetingListQuery = { from?: string; to?: string; status?: MeetingStatus };

export function listMeetings(viewer: AccountRole, query: MeetingListQuery = {}): Promise<Meeting[]> {
  if (isDemoMode) return demo(demoMeetingsFor(viewer));
  return apiGet<Meeting[]>("/meetings", query);
}

/** Demo modda ilk boyama için eşzamanlı veri (`useResource` `demoInitial`). */
export const demoMeetings = (viewer: AccountRole) => demoMeetingsFor(viewer);
