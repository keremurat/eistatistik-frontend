"use client";

import Image from "next/image";
import Link from "next/link";
import { use } from "react";
import { pickParam, type PageSearchParams } from "../../../lib/queryState";
import { WorkspaceNav } from "../../components/WorkspaceNav";
import { NotificationMenu } from "../../components/NotificationMenu";
import { ProfileMenu } from "../../components/ProfileMenu";
import { FavoritesMenu } from "../../components/FavoritesMenu";
import { MeetingsBoard, meetingTabs, type BoardMeeting } from "../../components/MeetingsBoard";

const TODAY = "2026-08-04";
const work = (code: string) => `/analizor/islerim/${code}?section=appointments`;

const meetings: BoardMeeting[] = [
  { id: 1, date: "2026-08-04", time: "14:30", duration: "45 dk.", title: "Analiz öncesi değerlendirme", person: "Kerem Murat", order: "SA260803014", note: "Veri seti, araştırma soruları ve analiz planı görüşülecek.", href: work("SA260803014") },
  { id: 2, date: "2026-08-07", time: "11:00", duration: "30 dk.", title: "Ek analiz değerlendirmesi", person: "Barış Ünal", order: "EA260729004", note: "Ek analiz kapsamı ve teslim planı netleştirilecek.", href: work("EA260729004") },
  { id: 3, date: "2026-08-12", time: "15:30", duration: "45 dk.", title: "Yöntem ve kapsam görüşmesi", person: "Ada Duman", order: "SA260801009", note: "Regresyon modeli ve raporlama kapsamı değerlendirilecek.", href: work("SA260801009") },
  { id: 4, date: "2026-08-18", time: "10:00", duration: "30 dk.", title: "Sonuç sunumu", person: "Sena Lale", order: "PA260802006", note: "Power analizi sonuçları müşteriye sunulacak.", href: work("PA260802006") },
  { id: 5, date: "2026-07-31", time: "13:00", duration: "40 dk.", title: "Analiz sonuçları görüşmesi", person: "Hande Saygın", order: "SA260728002", note: "Görüşme tamamlandı ve toplantı notları siparişe eklendi.", href: work("SA260728002") },
];

function VideoIcon() {
  return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="14" height="14" rx="2" /><path d="m17 10 4-2v8l-4-2" /></svg>;
}

export default function AnalystMeetingsPage({ searchParams }: { searchParams: PageSearchParams }) {
  const tab = pickParam(use(searchParams).tab, meetingTabs, "all");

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
        <div><div className="orders-title"><h1>Görüşmeler</h1><span className="orders-count">{meetings.length} görüşme</span></div><p>Size atanan müşteri görüşmelerini takip edin, hazırlık notlarına erişin ve zamanı geldiğinde görüşmeye katılın.</p></div>
        <aside className="next-meeting-card"><span className="next-meeting-icon"><VideoIcon /></span><div><small>Sıradaki görüşme</small><strong>Bugün · 14:30</strong><p>Kerem Murat · 45 dakika</p></div><Link className="next-meeting-join" href={work("SA260803014")}>Görüşmeye katıl</Link></aside>
      </header>

      <MeetingsBoard meetings={meetings} today={TODAY} tab={tab} personLabel="Müşteri" searchPlaceholder="Görüşme, müşteri veya sipariş kodu ara…" />
    </main>
  </div>;
}
