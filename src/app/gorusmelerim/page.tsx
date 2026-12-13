"use client";

import Image from "next/image";
import Link from "next/link";
import { use } from "react";
import { pickParam, type PageSearchParams } from "../../lib/queryState";
import { WorkspaceNav } from "../components/WorkspaceNav";
import { NotificationMenu } from "../components/NotificationMenu";
import { ProfileMenu } from "../components/ProfileMenu";
import { BrandLogo } from "../components/BrandLogo";
import { MeetingsBoard, meetingTabs, type BoardMeeting } from "../components/MeetingsBoard";

const TODAY = "2026-07-24";
const detail = "/siparislerim/DS260723008?section=appointments";

const meetings: BoardMeeting[] = [
  { id: 1, date: "2026-07-24", time: "14:30", duration: "45 dk.", title: "Ek analiz değerlendirmesi", person: "Naci Murat", order: "SA260723002", note: "Ek analiz kapsamı ve tez bulgularının yorumu görüşülecek.", href: detail },
  { id: 2, date: "2026-07-28", time: "11:00", duration: "30 dk.", title: "Ara sonuç görüşmesi", person: "Naci Murat", order: "SA260721001", note: "Regresyon modelinin ilk sonuçları birlikte değerlendirilecek.", href: detail },
  { id: 3, date: "2026-07-31", time: "15:30", duration: "30 dk.", title: "Teklif ve kapsam görüşmesi", person: "Ece Güner", order: "DS260723008", note: "Güç analizi danışmanlığının kapsamı ve ücret teklifi netleştirilecek.", href: detail },
  { id: 4, date: "2026-07-20", time: "13:00", duration: "40 dk.", title: "Analiz öncesi görüşme", person: "Naci Murat", order: "SA260721001", note: "Görüşme tamamlandı; toplantı notları siparişinize eklendi.", href: detail },
];

function VideoIcon() {
  return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="14" height="14" rx="2" /><path d="m17 10 4-2v8l-4-2" /></svg>;
}

export default function CustomerMeetingsPage({ searchParams }: { searchParams: PageSearchParams }) {
  const tab = pickParam(use(searchParams).tab, meetingTabs, "all");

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
        <div><div className="orders-title"><h1>Görüşmeler</h1><span className="orders-count">{meetings.length} görüşme</span></div><p>Uzmanlarınızla planlanan görüşmeleri takip edin, notlara erişin ve zamanı geldiğinde görüşmeye katılın.</p></div>
        <aside className="next-meeting-card"><span className="next-meeting-icon"><VideoIcon /></span><div><small>Sıradaki görüşme</small><strong>Bugün · 14:30</strong><p>Naci Murat · 45 dakika</p></div><Link className="next-meeting-join" href={detail}>Görüşmeye katıl</Link></aside>
      </header>

      <MeetingsBoard meetings={meetings} today={TODAY} tab={tab} personLabel="Uzman" searchPlaceholder="Görüşme, uzman veya sipariş kodu ara…" />
    </main>
  </div>;
}
