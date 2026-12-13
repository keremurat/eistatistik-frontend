"use client";

import Image from "next/image";
import Link from "next/link";
import { NotificationMenu } from "../components/NotificationMenu";
import { ProfileMenu } from "../components/ProfileMenu";
import { WorkspaceNav } from "../components/WorkspaceNav";
import { TimeGreeting } from "../components/TimeGreeting";
import { DashAgenda, DashHead, DashIcon, DashStats, DashUpdates, DashWorkList, type DashAgendaItem, type DashStat, type DashUpdate, type DashWorkItem } from "../components/home/DashboardParts";
import { FavoritesMenu } from "../components/FavoritesMenu";

const work = (code: string, section?: string) => `/analizor/islerim/${code}${section ? `?section=${section}` : ""}`;

const stats: DashStat[] = [
  { value: "1", label: "Aktif analiz", href: "/analizor/islerim?tab=active", icon: "orders" },
  { value: "1", label: "Bekleyen işlem", href: "/analizor/islerim?tab=waiting", icon: "clock", tone: "amber" },
  { value: "3", label: "Yaklaşan görüşme", href: "/analizor/gorusmeler?tab=upcoming", icon: "calendar", tone: "green" },
];

const agenda: DashAgendaItem[] = [
  { time: "09:30", sub: "Yapıldı", tone: "neutral", type: "Dosya inceleme", title: "Yeni veri setini kontrol edin", copy: "Yüksek lisans tezi veri analizi · SA260803014", action: "Dosyaları aç", href: work("SA260803014", "items") },
  { time: "14:30", sub: "45 dk.", tone: "blue", type: "Atanan görüşme", title: "Analiz öncesi değerlendirme", copy: "Yüksek lisans tezi veri analizi · SA260803014", meta: ["Google Meet", "Kerem Murat"], action: "Görüşmeye katıl", href: work("SA260803014", "appointments"), primary: true },
  { time: "17:00", sub: "Bugün", tone: "amber", type: "Teslim", title: "Analiz raporunu tamamlayın", copy: "SA260803014 · Son kontrol bekliyor", action: "Teslimatı aç", href: work("SA260803014", "delivery") },
];

const jobs: DashWorkItem[] = [
  { code: "SA260803014 · Kerem Murat", name: "Yüksek lisans tezi veri analizi", status: "Rapor hazırlanıyor", tone: "amber", next: "Teslim · Bugün 17:00", progress: 82, href: work("SA260803014") },
  { code: "SA260801009 · Barış Ünal", name: "Regresyon analizi ve yorumlama", status: "Analiz devam ediyor", tone: "blue", next: "Teslim · 5 Ağustos", progress: 58, href: work("SA260801009") },
  { code: "EA260729004 · Ada Duman", name: "Ek analiz değerlendirmesi", status: "Yanıt bekleniyor", tone: "neutral", next: "Teslim · 7 Ağustos", progress: 34, href: work("EA260729004", "messages") },
];

const updates: DashUpdate[] = [
  { id: "assigned", icon: "orders", title: "Yeni bir iş size atandı", code: "PA260802006", context: "Power ve örneklem analizi", when: "8 dakika önce", href: work("PA260802006"), unread: true },
  { id: "reply", icon: "message", title: "Müşteri yeni yanıt gönderdi", code: "SA260803014", context: "Kerem Murat", when: "36 dakika önce", href: work("SA260803014", "messages"), unread: true },
  { id: "upload", icon: "upload", title: "Müşteri yeni dosya yükledi", code: "SA260801009", context: "Regresyon analizi", when: "Dün", href: work("SA260801009", "items") },
];

const meetings = [
  { day: "03", month: "Ağu", title: "Analiz öncesi değerlendirme", meta: "Bugün 14:30 · Kerem Murat", code: "SA260803014" },
  { day: "07", month: "Ağu", title: "Ek analiz değerlendirmesi", meta: "11:00 · Barış Ünal", code: "EA260729004" },
  { day: "12", month: "Ağu", title: "Yöntem ve kapsam görüşmesi", meta: "15:30 · Ada Duman", code: "SA260801009" },
];

export default function AnalystDashboardPage() {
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
        <DashHead date="Pazartesi, 3 Ağustos 2026" title={<TimeGreeting name="Naci" />} summary={<>Bugün <strong>2 tesliminiz</strong> ve <strong>14:30’da bir görüşmeniz</strong> var.</>} action={{ label: "İşlerim", href: "/analizor/islerim", icon: "tasks" }} />

        <DashStats label="Analizör iş özeti" items={stats} />

        <section className="cd-grid">
          <DashAgenda id="analyst-today-title" badge="3 Ağu" items={agenda} />
          <DashUpdates id="analyst-updates-title" items={updates} />
        </section>

        <DashWorkList id="analyst-jobs-title" title="Teslim planı" link={{ label: "Tüm işler", href: "/analizor/islerim" }} items={jobs} />

        <section className="fav-card" aria-labelledby="analyst-meetings-title">
          <header className="cd-card-head"><h2 id="analyst-meetings-title">Sıradaki görüşmeler</h2><Link className="cd-text-link" href="/analizor/gorusmeler">Tüm görüşmeler <DashIcon name="arrow" size={15} /></Link></header>
          <ul className="fav-list">
            {meetings.map(meeting => <li key={meeting.code + meeting.day}>
              <Link href={work(meeting.code, "appointments")}>
                <span className="fav-mark" style={{ "--fav": "#287a55" } as React.CSSProperties}><DashIcon name="video" size={18} /></span>
                <span className="fav-copy"><strong>{meeting.title}</strong><small><b className="cd-code">{meeting.code}</b> {meeting.day} {meeting.month} · {meeting.meta}</small></span>
                <DashIcon name="chevron" size={16} />
              </Link>
            </li>)}
          </ul>
        </section>
      </main>
    </div>
  );
}
