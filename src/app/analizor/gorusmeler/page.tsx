"use client";

import Image from "next/image";
import Link from "next/link";
import { use, useMemo } from "react";
import { pickParam, type PageSearchParams } from "../../../lib/queryState";
import { WorkspaceNav } from "../../components/WorkspaceNav";
import { NotificationMenu } from "../../components/NotificationMenu";
import { ProfileMenu } from "../../components/ProfileMenu";
import { FavoritesMenu } from "../../components/FavoritesMenu";
import { MeetingsBoard, NextMeetingCard, meetingTabs, toBoardMeeting } from "../../components/MeetingsBoard";
import { ResourceStatus } from "../../components/ResourceStatus";
import { listMeetings, demoMeetings } from "@/lib/api/meetings";
import { useResource } from "@/lib/api/useResource";
import { todayFor } from "@/lib/api/dates";

const VIEWER = "analizor" as const;

export default function AnalystMeetingsPage({ searchParams }: { searchParams: PageSearchParams }) {
  const tab = pickParam(use(searchParams).tab, meetingTabs, "all");
  const state = useResource(() => listMeetings(VIEWER), [], { demoInitial: () => demoMeetings(VIEWER) });
  const meetings = useMemo(() => (state.data ?? []).map(meeting => toBoardMeeting(meeting, VIEWER)), [state.data]);
  const today = todayFor(VIEWER);

  return <div className="app-shell customer-shell">
    <a className="skip-link" href="#analyst-meetings">İçeriğe geç</a>
    <header className="topbar">
      <Link className="brand" href="/analizor"><Image className="brand-logo" src="/Siyah e-istatistik.png" alt="eistatistik" width={300} height={69} priority /></Link>
      <WorkspaceNav kind="analyst" />
      <div className="top-actions">
        <a className="istabot-link" href="https://www.istabot.com/" target="_blank" rel="noopener noreferrer"><Image src="/istabot-header.png" alt="İstabot" width={1226} height={404} /></a>
        <FavoritesMenu /><NotificationMenu role="analizor" />
        <ProfileMenu roleLabel="Analizör hesabı" settingsHref="/analizor/ayarlar" ordersHref="/analizor/islerim" ordersLabel="İşlerim" name="Naci Yılmaz" email="analizor@eistatistik.com" initials="NY" />
      </div>
    </header>

    <main id="analyst-meetings" className="orders-page analyst-meetings-page">
      <header className="orders-hero analyst-meetings-hero">
        <div><div className="orders-title"><h1>Görüşmeler</h1><span className="orders-count">{meetings.length} görüşme</span></div></div>
        <NextMeetingCard meetings={meetings} today={today} />
      </header>

      {state.data ? <MeetingsBoard meetings={meetings} today={today} tab={tab} personLabel="Müşteri" searchPlaceholder="Görüşme, müşteri veya sipariş kodu ara…" /> : <ResourceStatus state={state} label="Görüşmeler" />}
    </main>
  </div>;
}
