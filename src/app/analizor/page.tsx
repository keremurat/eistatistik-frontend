"use client";

import Image from "next/image";
import Link from "next/link";
import { NotificationMenu } from "../components/NotificationMenu";
import { ProfileMenu } from "../components/ProfileMenu";
import { WorkspaceNav } from "../components/WorkspaceNav";
import { TimeGreeting } from "../components/TimeGreeting";
import { DashAgenda, DashHead, DashIcon, DashStats, DashSummary, DashUpdates, DashWorkList, toDashAgenda, toDashStats, toDashUpdates, toDashWork } from "../components/home/DashboardParts";
import { ResourceStatus } from "../components/ResourceStatus";
import { getDashboard, demoDashboard } from "@/lib/api/dashboard";
import { useResource } from "@/lib/api/useResource";
import { localParts, longDayLabel, MONTHS_SHORT, nowFor, shortDayLabel } from "@/lib/api/dates";
import { hrefFor } from "@/lib/api/targets";
import { FavoritesMenu } from "../components/FavoritesMenu";

const VIEWER = "analizor" as const;

export default function AnalystDashboardPage() {
  const state = useResource(() => getDashboard(VIEWER), [], { demoInitial: () => demoDashboard(VIEWER) });
  const data = state.data;
  const meetings = (data?.upcomingMeetings ?? []).map(meeting => {
    const { date, time } = localParts(meeting.startsAt);
    const [, month, day] = date.split("-");
    return { key: `${meeting.orderCode}${day}`, day, month: MONTHS_SHORT[Number(month) - 1], title: meeting.title, meta: `${date === data?.date ? "Bugün " : ""}${time} · ${meeting.customer.name}`, code: meeting.orderCode };
  });
  return (
    <div className="app-shell customer-shell">
      <a className="skip-link" href="#analyst-main">İçeriğe geç</a>
      <header className="topbar">
        <Link className="brand" href="/analizor" aria-label="eistatistik analizör ana sayfası">
          <Image className="brand-logo" src="/Siyah e-istatistik.png" alt="eistatistik" width={300} height={69} priority />
        </Link>
        <WorkspaceNav kind="analyst" />
        <div className="top-actions">
          <a className="istabot-link" href="https://www.istabot.com/" target="_blank" rel="noopener noreferrer" aria-label="İstabot web sitesini yeni sekmede aç">
            <Image src="/istabot-header.png" alt="İstabot" width={1226} height={404} />
          </a>
          <FavoritesMenu /><NotificationMenu role="analizor" />
          <ProfileMenu roleLabel="Analizör hesabı" settingsHref="/analizor/ayarlar" ordersHref="/analizor/islerim" ordersLabel="İşlerim" name="Naci Yılmaz" email="analizor@eistatistik.com" initials="NY" />
        </div>
      </header>

      <main id="analyst-main" className="dashboard cd-page">
        {!data ? <ResourceStatus state={state} label="Anasayfa" /> : <>
        <DashHead date={longDayLabel(data.date)} title={<TimeGreeting name="Naci" />} summary={<DashSummary segments={data.summary} />} action={{ label: "İşlerim", href: "/analizor/islerim", icon: "tasks" }} />

        <DashStats label="Analizör iş özeti" items={toDashStats(data.stats, VIEWER)} />

        <section className="cd-grid">
          <DashAgenda id="analyst-today-title" badge={shortDayLabel(data.date)} items={toDashAgenda(data.agenda ?? [], VIEWER)} />
          <DashUpdates id="analyst-updates-title" items={toDashUpdates(data.updates, VIEWER, nowFor(VIEWER, "home"))} />
        </section>

        <DashWorkList id="analyst-jobs-title" title="Teslim planı" link={{ label: "Tüm işler", href: "/analizor/islerim" }} items={toDashWork(data.workList ?? [], VIEWER)} />

        <section className="fav-card" aria-labelledby="analyst-meetings-title">
          <header className="cd-card-head"><h2 id="analyst-meetings-title">Sıradaki görüşmeler</h2><Link className="cd-text-link" href="/analizor/gorusmeler">Tüm görüşmeler <DashIcon name="arrow" size={15} /></Link></header>
          <ul className="fav-list">
            {meetings.map(meeting => <li key={meeting.key}>
              <Link href={hrefFor({ kind: "order", code: meeting.code, section: "appointments" }, VIEWER)}>
                <span className="fav-mark" style={{ "--fav": "#287a55" } as React.CSSProperties}><DashIcon name="video" size={18} /></span>
                <span className="fav-copy"><strong>{meeting.title}</strong><small><b className="cd-code">{meeting.code}</b> {meeting.day} {meeting.month} · {meeting.meta}</small></span>
                <DashIcon name="chevron" size={16} />
              </Link>
            </li>)}
          </ul>
        </section>
        </>}
      </main>
    </div>
  );
}
