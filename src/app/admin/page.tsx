"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminShell, useDataHidden } from "./AdminShell";
import { TimeGreeting } from "../components/TimeGreeting";
import { DashHead, DashStats, DashUpdates, TaskPlanCard, type DashIconName, type DashTone, type DashUpdate } from "../components/home/DashboardParts";

const o = (code: string, section?: string) => `/admin/siparisler/${code}${section ? `?section=${section}` : ""}`;

const pulse: { value: string; label: string; href: string; icon: DashIconName; tone?: DashTone }[] = [
  { value: "13", label: "Teslim tarihi geçen", href: "/admin/siparisler?tab=active", icon: "clock", tone: "red" },
  { value: "1", label: "Ücretlendirme bekleyen", href: "/admin/siparisler?tab=action", icon: "card", tone: "amber" },
  { value: "0", label: "Havale onayı", href: "/admin/siparisler?tab=action", icon: "check", tone: "green" },
  { value: "0", label: "Cevap bekleyen", href: "/admin/siparisler?tab=active", icon: "message" },
];

const updates: DashUpdate[] = [
  { id: "order", icon: "orders", title: "Yeni sipariş oluşturuldu", code: "SA260731014", context: "İstatistiksel veri analizi", when: "5 dakika önce", href: o("SA260731014"), unread: true },
  { id: "payment", icon: "card", title: "Ödeme bildirimi bekliyor", code: "DS260731008", context: "Dekont kontrolü gerekli", when: "14 dakika önce", href: o("DS260731008", "payment"), unread: true },
  { id: "user", icon: "users", title: "Yeni kullanıcı kaydı", context: "Müşteri hesabı", when: "1 saat önce", href: "/admin/kullanici-yonetimi" },
  { id: "calendar", icon: "calendar", title: "Takvim ataması güncellendi", code: "SA260803014", context: "Analizör görüşmesi", when: "Dün", href: o("SA260803014", "appointments") },
];

type Task = { title: string; meta: string; urgent?: boolean };
const taskGroups: { key: string; title: string; tone: string; items: Task[] }[] = [
  {
    key: "todo",
    title: "Yapılacaklar",
    tone: "#d08a22",
    items: [
      { title: "Teslimat", meta: "Kaan Nalbant · bugün 16:00", urgent: true },
      { title: "Ek analiz teslim", meta: "Ceren Akın · SA260715003", urgent: true },
      { title: "Analiz teslimi", meta: "Melis Duman · bugün", urgent: true },
      { title: "İnceleme", meta: "Koray Pınar · SA260723001" },
    ],
  },
  {
    key: "doing",
    title: "Yapılıyor",
    tone: "#1775a9",
    items: [
      { title: "Ek analiz ücreti", meta: "Tolga Uysal · Naci Yılmaz" },
      { title: "Hatırlatma araması", meta: "Ozan Rona · Sümeyye İnan" },
    ],
  },
  {
    key: "done",
    title: "Tamamlananlar",
    tone: "#22a89a",
    items: [
      { title: "Sipariş teslimi", meta: "Sena Rona · Naci Yılmaz" },
      { title: "Rapor teslim", meta: "Ece Merter" },
      { title: "IDP ek analiz teslim", meta: "Doruk Coşkun" },
    ],
  },
];

type OrderItem = { code: string; title: string; who: string; when: string; urgent?: boolean };
type StatGroup = { id: string; label: string; hint: string; href: string; section?: string; items: OrderItem[] };

const statGroups: StatGroup[] = [
  {
    id: "due",
    section: "overview",
    label: "Teslim edilecekler",
    hint: "Teslim tarihi yaklaşan",
    href: "/admin/siparisler",
    items: [
      { code: "SA260731014", title: "Doktora tezi analizi", who: "Rabia Aktaş", when: "Bugün 16:00", urgent: true },
      { code: "DS260731008", title: "Araştırma planı danışmanlığı", who: "Naci Yılmaz", when: "Bugün 15:30", urgent: true },
      { code: "PA260731003", title: "Örneklem büyüklüğü hesabı", who: "Mehmet Meşe", when: "Bugün 14:00", urgent: true },
      { code: "SA260801004", title: "Makale veri analizi", who: "Fatih Akar", when: "1 Ağustos 11:00" },
      { code: "SA260803011", title: "Geçerlilik analizi", who: "Ertuğrul Gümüşsu", when: "3 Ağustos 10:00" },
    ],
  },
  {
    id: "late",
    section: "analyst",
    label: "Teslim tarihi geçen",
    hint: "Süresi dolmuş sipariş",
    href: "/admin/siparisler",
    items: [
      { code: "SA260720001", title: "Anket analizi", who: "Esra Öztürk", when: "24 Temmuz", urgent: true },
      { code: "SA260718002", title: "Ek analiz teslim", who: "Rabia Aktaş", when: "28 Temmuz", urgent: true },
      { code: "SA260715003", title: "İlave istatistik raporu", who: "Aliihsan Şükür", when: "29 Temmuz", urgent: true },
      { code: "DS260710006", title: "Tez danışmanlığı", who: "Naci Yılmaz", when: "30 Temmuz", urgent: true },
    ],
  },
  {
    id: "price",
    section: "pricing",
    label: "Ücretlendirilecekler",
    hint: "Teklif bekleyen talep",
    href: "/admin/siparisler",
    items: [
      { code: "TA260731002", title: "Yeni analiz talebi", who: "Tolga Uysal", when: "Bugün 09:40" },
    ],
  },
  {
    id: "transfer-order",
    section: "payment",
    label: "Havale onayı",
    hint: "Sipariş",
    href: "/admin/siparisler",
    items: [],
  },
  {
    id: "transfer-edu",
    label: "Havale onayı",
    hint: "Eğitim",
    href: "/admin/egitimler/satin-alinan",
    items: [],
  },
  {
    id: "extra-free",
    section: "pricing",
    label: "Ek analiz",
    hint: "Ücretsiz",
    href: "/admin/siparisler",
    items: [
      { code: "SA260728001", title: "IDP ek tablo", who: "Rabia Aktaş", when: "Doruk Coşkun" },
      { code: "SA260722003", title: "Ek grafik", who: "Naci Yılmaz", when: "Melis Duman" },
    ],
  },
  {
    id: "extra-paid",
    section: "pricing",
    label: "Ek analiz",
    hint: "Ücretli",
    href: "/admin/siparisler",
    items: [
      { code: "SA260301001", title: "Ek analiz ücreti", who: "Naci Yılmaz", when: "9.600 TL · Tolga Uysal" },
      { code: "SA260801001", title: "Ek model", who: "Naci Yılmaz", when: "Sinan Bilgin" },
    ],
  },
  {
    id: "reply",
    section: "messages",
    label: "Cevap bekleyen",
    hint: "Yazışması açık sipariş",
    href: "/admin/siparisler",
    items: [],
  },
];

export default function AdminHomePage() {
  return <AdminShell><AnalysisHome /></AdminShell>;
}

function AnalysisHome() {
  const hidden = useDataHidden();
  const count = (key: string) => taskGroups.find((group) => group.key === key)?.items.length ?? 0;

  return (
    <div className="cd-page cd-staff admin-home">
      <DashHead date="Cuma, 31 Temmuz 2026" title={<TimeGreeting name="Kerem" />} summary={hidden ? "Veriler gizlendi." : <>Bugün <strong>13 teslimi geçen sipariş</strong> ve <strong>1 ücretlendirme</strong> bekliyor.</>} action={{ label: "Siparişler", href: "/admin/siparisler", icon: "orders" }} />
      <DashStats label="Günün özeti" items={pulse.map((item) => ({ ...item, value: hidden ? "•••" : item.value }))} />

      <section className="cd-grid">
        {hidden ? <section className="fav-card"><p className="home-detail-empty">Veriler gizlendi.</p></section> : <DashUpdates id="admin-updates-title" items={updates} />}
        <TaskPlanCard id="admin-plan-title" href="/admin/gorev-isleri/gorev-listesi" counts={hidden ? { todo: 0, doing: 0, done: 0 } : { todo: count("todo"), doing: count("doing"), done: count("done") }} note={hidden ? "Veriler gizlendi." : `${count("todo")} görevin ${taskGroups[0].items.filter((item) => item.urgent).length} tanesi acil.`} />
      </section>

      <StatBoard hidden={hidden} />
    </div>
  );
}

function StatBoard({ hidden }: { hidden: boolean }) {
  const [selected, setSelected] = useState(statGroups[0].id);
  const group = statGroups.find((item) => item.id === selected) ?? statGroups[0];
  const urgentCount = group.items.filter((item) => item.urgent).length;

  return (
    <section className="home-band" aria-label="Sipariş istatistikleri">
      <div className="home-band-title">
        <h2>Sipariş istatistikleri</h2>
        <span>{hidden ? "•••" : statGroups.reduce((sum, item) => sum + item.items.length, 0)} kayıt</span>
      </div>
      <div className="home-stat-grid" role="tablist">
        {statGroups.map((item) => {
          const late = item.id === "late";
          const warn = item.items.some((row) => row.urgent);
          const quiet = item.items.length === 0;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === selected}
              className={[item.id === selected ? "active" : "", late ? "late" : warn ? "warn" : "", quiet ? "quiet" : ""].filter(Boolean).join(" ")}
              onClick={() => setSelected(item.id)}
            >
              <span>{item.label}</span>
              <b>
                {hidden ? "•" : item.items.length}
                {(warn || late) && !hidden && <WarnIcon label={late ? "Teslim tarihi geçmiş" : "Teslim tarihi yakın"} />}
              </b>
              <small>{item.hint}</small>
            </button>
          );
        })}
      </div>
      <article className="analytics-card home-sheet" role="tabpanel">
        <header>
          <div>
            <p className="eyebrow">{group.hint}</p>
            <h2>{group.label}</h2>
          </div>
          <Link href={group.href}>Listeye git</Link>
        </header>
        {hidden ? <p className="home-detail-empty">Veriler gizlendi.</p> : group.items.length === 0 ? (
          <p className="home-detail-empty">Bu başlıkta bekleyen kayıt yok.</p>
        ) : (
          <ul>
            {urgentCount > 0 && <li className="home-sheet-note">{urgentCount} kaydın teslimi bugün ya da geçmiş.</li>}
            {group.items.map((item) => (
              <li key={item.code}>
                <Link href={group.section ? o(item.code, group.section) : o(item.code)}>
                  <b>{item.title}</b>
                  <small>{item.code} · {item.who}</small>
                </Link>
                <em>{item.when}{item.urgent && <WarnIcon label="Teslim tarihi yakın" />}</em>
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  );
}

function WarnIcon({ label }: { label: string }) {
  return (
    <svg className="home-warn" viewBox="0 0 24 24" aria-label={label} role="img">
      <path fill="currentColor" d="M12 3.2 1.8 20.2a1.2 1.2 0 0 0 1.04 1.8h18.32a1.2 1.2 0 0 0 1.04-1.8L12 3.2Zm0 6.1a1 1 0 0 1 1 1v4.2a1 1 0 1 1-2 0v-4.2a1 1 0 0 1 1-1Zm0 9.15a1.15 1.15 0 1 1 0-2.3 1.15 1.15 0 0 1 0 2.3Z" />
    </svg>
  );
}
