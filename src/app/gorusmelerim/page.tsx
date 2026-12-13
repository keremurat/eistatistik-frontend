"use client";

import Image from "next/image";
import { use, useMemo } from "react";
import { pickParam, type PageSearchParams } from "../../lib/queryState";
import { WorkspaceNav } from "../components/WorkspaceNav";
import { NotificationMenu } from "../components/NotificationMenu";
import { ProfileMenu } from "../components/ProfileMenu";
import { BrandLogo } from "../components/BrandLogo";
import { MeetingsBoard, NextMeetingCard, meetingTabs, toBoardMeeting } from "../components/MeetingsBoard";
import { ResourceStatus } from "../components/ResourceStatus";
import { listMeetings, demoMeetings } from "@/lib/api/meetings";
import { useResource } from "@/lib/api/useResource";
import { todayFor } from "@/lib/api/dates";

const VIEWER = "musteri" as const;

export default function CustomerMeetingsPage({ searchParams }: { searchParams: PageSearchParams }) {
  const tab = pickParam(use(searchParams).tab, meetingTabs, "all");
  const state = useResource(() => listMeetings(VIEWER), [], { demoInitial: () => demoMeetings(VIEWER) });
  const meetings = useMemo(() => (state.data ?? []).map(meeting => toBoardMeeting(meeting, VIEWER)), [state.data]);
  const today = todayFor(VIEWER);

  return <div className="app-shell customer-shell">
    <a className="skip-link" href="#customer-meetings">İçeriğe geç</a>
    <header className="topbar">
      <BrandLogo />
      <WorkspaceNav kind="customer" />
      <div className="top-actions">
        <a className="istabot-link" href="https://www.istabot.com/" target="_blank" rel="noopener noreferrer" aria-label="İstabot web sitesini yeni sekmede aç"><Image src="/istabot-header.png" alt="İstabot" width={1226} height={404} /></a>
        <NotificationMenu role="musteri" />
        <ProfileMenu />
      </div>
    </header>

    <main id="customer-meetings" className="orders-page analyst-meetings-page">
      <header className="orders-hero analyst-meetings-hero">
        <div><div className="orders-title"><h1>Görüşmeler</h1><span className="orders-count">{meetings.length} görüşme</span></div></div>
        <NextMeetingCard meetings={meetings} today={today} />
      </header>

      {state.data ? <MeetingsBoard meetings={meetings} today={today} tab={tab} personLabel="Uzman" searchPlaceholder="Görüşme, uzman veya sipariş kodu ara…" /> : <ResourceStatus state={state} label="Görüşmeler" />}
    </main>
  </div>;
}
