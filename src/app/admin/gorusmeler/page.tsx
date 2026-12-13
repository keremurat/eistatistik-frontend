"use client";

import { use, useMemo } from "react";
import { AdminShell } from "../AdminShell";
import { MeetingsBoard, meetingTabs, toBoardMeeting } from "../../components/MeetingsBoard";
import { ResourceStatus } from "../../components/ResourceStatus";
import { pickParam, type PageSearchParams } from "../../../lib/queryState";
import { listMeetings, demoMeetings } from "@/lib/api/meetings";
import { useResource } from "@/lib/api/useResource";
import { todayFor } from "@/lib/api/dates";

// Personel görüşmeler ekranı (yönetici / editör / asistan): bütün müşteri–analizör görüşmeleri; ortak MeetingsBoard.
export type StaffRole = "admin" | "editor" | "asistan";

export function StaffMeetingsContent({ role, tab }: { role: StaffRole; tab: string | string[] | undefined }) {
  const state = useResource(() => listMeetings(role), [role], { demoInitial: () => demoMeetings(role) });
  const meetings = useMemo(() => (state.data ?? []).map(meeting => toBoardMeeting(meeting, role)), [state.data, role]);
  return <div className="orders-page analyst-meetings-page staff-meetings-page">
    <header className="orders-hero analyst-meetings-hero">
      <div><div className="orders-title"><h1>Görüşmeler</h1><span className="orders-count">{meetings.length} görüşme</span></div></div>
    </header>
    {state.data
      ? <MeetingsBoard meetings={meetings} today={todayFor(role)} tab={pickParam(tab, meetingTabs, "all")} personLabel="Müşteri" searchPlaceholder="Görüşme, müşteri, analizör veya sipariş kodu ara…" />
      : <ResourceStatus state={state} label="Görüşmeler" />}
  </div>;
}

export default function AdminMeetingsPage({ searchParams }: { searchParams: PageSearchParams }) {
  return <AdminShell><StaffMeetingsContent role="admin" tab={use(searchParams).tab} /></AdminShell>;
}
