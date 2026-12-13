// Takvim (docs/api/calendar.md). `GET /calendar/events?from&to&user_id&types` tarih aralığındaki kayıtları döner:
// analizör kendi programını (görüşme, teslim, iş), personel bütün ekibin teslim ve görüşmelerini.
// `viewer` yalnızca demo veri setini seçer; gerçek modda kapsamı backend oturumdan belirler.

import { apiGet, demo, isDemoMode } from "./client";
import type { AccountRole } from "./auth";
import type { Person } from "./meetings";
import type { Target } from "./targets";
import { demoCalendarAssignees, demoCalendarEventsFor } from "./demo/calendar";
import { localParts } from "./dates";

export type CalendarEventType = "meeting" | "delivery" | "task";

export type CalendarEvent = {
  id: number;
  type: CalendarEventType;
  startsAt: string;
  title: string;
  /** Kısa bağlam satırı ("Kerem Murat · Google Meet"). */
  subtitle?: string;
  orderCode: string;
  /** Ek analiz teslimi mi. */
  additional: boolean;
  assignee: Person;
  target: Target;
};

export type CalendarQuery = { from: string; to: string; userId?: number; types?: CalendarEventType[] };

export function listCalendarEvents(viewer: AccountRole, query: CalendarQuery): Promise<CalendarEvent[]> {
  if (isDemoMode) return demo(demoCalendarEvents(viewer, query));
  return apiGet<CalendarEvent[]>("/calendar/events", { from: query.from, to: query.to, userId: query.userId, types: query.types?.join(",") });
}

/** Demo: aralıkta kalan kayıtlar (eşzamanlı; `useResource` `demoInitial`). */
export function demoCalendarEvents(viewer: AccountRole, query: CalendarQuery): CalendarEvent[] {
  return demoCalendarEventsFor(viewer).filter(event => {
    const date = localParts(event.startsAt).date;
    return date >= query.from && date <= query.to && (!query.userId || event.assignee.id === query.userId) && (!query.types || query.types.includes(event.type));
  });
}

/** Personel takvimindeki kişi filtresi seçenekleri. */
export function listCalendarAssignees(): Promise<Person[]> {
  if (isDemoMode) return demo(demoCalendarAssignees);
  return apiGet<Person[]>("/calendar/assignees");
}

export const demoAssignees = () => demoCalendarAssignees;
