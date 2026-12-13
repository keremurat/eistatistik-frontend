"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { WorkspaceNav } from "../../components/WorkspaceNav";
import { NotificationMenu } from "../../components/NotificationMenu";
import { ProfileMenu } from "../../components/ProfileMenu";
import { FavoritesMenu } from "../../components/FavoritesMenu";

type ViewMode = "month" | "week" | "day";
type EventType = "meeting" | "delivery" | "task";
type IconName = "calendar" | "clock" | "home" | "tasks" | "video";
type ScheduleEvent = { id: number; date: string; time: string; title: string; meta: string; type: EventType; orderCode: string };

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v11h14V10M9 21v-7h6v7" /></>,
    tasks: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="m3 6 1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2" /></>,
    video: <><rect x="3" y="5" width="14" height="14" rx="2" /><path d="m17 10 4-2v8l-4-2" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

// Analizör takvimi (design.md §7.6.2.2 "Takvim"): gerçek tarihlerle ay / hafta / gün görünümü. Oklar görünüme göre
// bir ay, bir hafta ya da bir gün gezinir; ay hücresinde gün numarasının yanında o günün kayıt sayısı yazar.
const TODAY = "2026-08-04";
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const WEEKDAY_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const WEEKDAY_LONG = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const hours = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
const MAX_IN_CELL = 2;

const events: ScheduleEvent[] = [
  { id: 1, date: "2026-08-04", time: "09:30", title: "Veri seti kontrolü", meta: "SA260803014 · Kerem Murat", type: "task", orderCode: "SA260803014" },
  { id: 2, date: "2026-08-04", time: "14:30", title: "Analiz öncesi görüşme", meta: "Kerem Murat · Google Meet", type: "meeting", orderCode: "SA260803014" },
  { id: 3, date: "2026-08-04", time: "17:00", title: "Analiz raporu teslimi", meta: "SA260803014", type: "delivery", orderCode: "SA260803014" },
  { id: 11, date: "2026-08-04", time: "16:00", title: "Müşteri dosyasını incele", meta: "EA260729004 · Ada Duman", type: "task", orderCode: "EA260729004" },
  { id: 4, date: "2026-08-05", time: "17:00", title: "Regresyon raporu teslimi", meta: "SA260801009 · Barış Ünal", type: "delivery", orderCode: "SA260801009" },
  { id: 5, date: "2026-08-07", time: "11:00", title: "Ek analiz değerlendirmesi", meta: "Barış Ünal · Google Meet", type: "meeting", orderCode: "SA260801009" },
  { id: 6, date: "2026-08-10", time: "10:00", title: "Sonuç tablolarını kontrol et", meta: "SA260801009", type: "task", orderCode: "SA260801009" },
  { id: 7, date: "2026-08-12", time: "15:30", title: "Yöntem ve kapsam görüşmesi", meta: "Ada Duman · Google Meet", type: "meeting", orderCode: "SA260803014" },
  { id: 8, date: "2026-08-14", time: "16:00", title: "Ek analiz teslimi", meta: "EA260729004", type: "delivery", orderCode: "EA260729004" },
  { id: 9, date: "2026-08-18", time: "10:00", title: "Power analizi sonuç sunumu", meta: "Sena Lale · Google Meet", type: "meeting", orderCode: "PA260802006" },
  { id: 10, date: "2026-08-21", time: "17:30", title: "Power analizi teslimi", meta: "PA260802006", type: "delivery", orderCode: "PA260802006" },
  { id: 12, date: "2026-07-31", time: "13:00", title: "Analiz sonuçları görüşmesi", meta: "Hande Saygın · Google Meet", type: "meeting", orderCode: "SA260728002" },
  { id: 13, date: "2026-09-02", time: "11:00", title: "Tez savunması hazırlık görüşmesi", meta: "Kerem Murat · Google Meet", type: "meeting", orderCode: "SA260803014" },
];

const toDate = (value: string) => { const [y, m, d] = value.split("-").map(Number); return new Date(y, m - 1, d); };
const toIso = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const mondayOf = (date: Date) => addDays(date, -((date.getDay() + 6) % 7));

function monthCells(cursor: Date) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const start = mondayOf(first);
  const last = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
  const total = Math.ceil(((last.getTime() - start.getTime()) / 86400000 + 1) / 7) * 7;
  return Array.from({ length: total }, (_, index) => addDays(start, index));
}

function eventHref(event: ScheduleEvent) {
  const section = event.type === "task" ? "items" : event.type === "meeting" ? "appointments" : "delivery";
  return `/analizor/islerim/${event.orderCode}?section=${section}`;
}

function EventPill({ event, compact = false }: { event: ScheduleEvent; compact?: boolean }) {
  return <Link className={`analyst-cal-event ${event.type} ${compact ? "compact" : ""}`} href={eventHref(event)} title={`${event.time} · ${event.title}`} onClick={(clickEvent) => clickEvent.stopPropagation()}><span /><b>{event.time}</b><span>{event.title}</span></Link>;
}

export default function AnalystCalendarPage() {
  const [view, setView] = useState<ViewMode>("month");
  const [selected, setSelected] = useState(TODAY);
  const [types, setTypes] = useState<Record<EventType, boolean>>({ meeting: true, delivery: true, task: true });
  const visibleEvents = useMemo(() => events.filter(event => types[event.type]).sort((a, b) => a.time.localeCompare(b.time)), [types]);
  const eventsOn = (date: string) => visibleEvents.filter(event => event.date === date);
  const cursor = toDate(selected);
  const selectedEvents = eventsOn(selected);
  const week = Array.from({ length: 7 }, (_, index) => addDays(mondayOf(cursor), index));

  const toggleType = (type: EventType) => setTypes(current => ({ ...current, [type]: !current[type] }));
  function shift(step: number) {
    if (view === "month") {
      const target = new Date(cursor.getFullYear(), cursor.getMonth() + step, 1);
      setSelected(toIso(target));
    } else setSelected(toIso(addDays(cursor, view === "week" ? step * 7 : step)));
  }
  const title = view === "day"
    ? `${cursor.getDate()} ${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`
    : view === "week"
      ? (week[0].getMonth() === week[6].getMonth()
        ? `${week[0].getDate()}–${week[6].getDate()} ${MONTHS[week[6].getMonth()]} ${week[6].getFullYear()}`
        : `${week[0].getDate()} ${MONTHS[week[0].getMonth()]} – ${week[6].getDate()} ${MONTHS[week[6].getMonth()]} ${week[6].getFullYear()}`)
      : `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`;
  const periodLabel = view === "month" ? "ay" : view === "week" ? "hafta" : "gün";

  return <div className="app-shell customer-shell">
    <a className="skip-link" href="#analyst-calendar-page">İçeriğe geç</a>
    <header className="topbar">
      <Link className="brand" href="/analizor"><Image className="brand-logo" src="/Siyah e-istatistik.png" alt="eistatistik" width={300} height={69} priority /></Link>
      <WorkspaceNav kind="analyst" />
      <div className="top-actions">
        <a className="istabot-link" href="https://www.istabot.com/" target="_blank" rel="noopener noreferrer"><Image src="/istabot-header.png" alt="İstabot" width={1226} height={404} /></a>
        <FavoritesMenu /><NotificationMenu role="analizor" />
        <ProfileMenu roleLabel="Analizör hesabı" settingsHref="/analizor/ayarlar" ordersHref="/analizor/islerim" ordersLabel="İşlerim" name="Naci Yılmaz" email="analizor@eistatistik.com" initials="NY" />
      </div>
    </header>

    <main id="analyst-calendar-page" className="orders-page analyst-calendar-page">
      <header className="analyst-calendar-hero">
        <div><div className="orders-title"><h1>Takvim</h1><span className="orders-count">{visibleEvents.length} kayıt</span></div></div>
        <div className="calendar-hero-actions"><button onClick={() => setSelected(TODAY)}>Bugüne dön</button><div><button onClick={() => setView("month")} className={view === "month" ? "active" : ""}>Ay</button><button onClick={() => setView("week")} className={view === "week" ? "active" : ""}>Hafta</button><button onClick={() => setView("day")} className={view === "day" ? "active" : ""}>Gün</button></div></div>
      </header>

      <section className="analyst-calendar-toolbar">
        <div><button type="button" onClick={() => shift(-1)} aria-label={`Önceki ${periodLabel}`}>‹</button><h2>{title}</h2><button type="button" onClick={() => shift(1)} aria-label={`Sonraki ${periodLabel}`}>›</button></div>
        <div className="calendar-type-filters">
          <button className={types.meeting ? "active meeting" : ""} onClick={() => toggleType("meeting")}><span />Görüşmeler</button>
          <button className={types.delivery ? "active delivery" : ""} onClick={() => toggleType("delivery")}><span />Teslimler</button>
          <button className={types.task ? "active task" : ""} onClick={() => toggleType("task")}><span />İşler</button>
        </div>
      </section>

      <div className="analyst-calendar-workspace">
        <section className="analyst-calendar-main">
          {view === "month" && <div className="analyst-month-view">
            {WEEKDAY_SHORT.map(day => <span className="analyst-cal-day-head" key={day}>{day}</span>)}
            {monthCells(cursor).map(date => {
              const iso = toIso(date);
              const other = date.getMonth() !== cursor.getMonth();
              const dayEvents = eventsOn(iso);
              const pick = () => setSelected(iso);
              return <div key={iso} className={`analyst-month-cell ${other ? "other" : ""} ${iso === TODAY ? "today" : ""} ${iso === selected ? "selected" : ""}`} role="button" tabIndex={0} aria-label={`${date.getDate()} ${MONTHS[date.getMonth()]}, ${dayEvents.length} kayıt — programı göster`} onClick={pick} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); pick(); } }}>
                <span className="analyst-date-row"><span className="analyst-date-number">{date.getDate()}</span>{dayEvents.length > 0 && <span className="analyst-day-count" title={`${dayEvents.length} kayıt`}>{dayEvents.length}</span>}</span>
                <div>{dayEvents.slice(0, MAX_IN_CELL).map(event => <EventPill event={event} compact key={event.id} />)}</div>
              </div>;
            })}
          </div>}
          {view === "week" && <div className="analyst-week-view">
            <div className="analyst-week-header"><span />{week.map((date, index) => { const iso = toIso(date); const count = eventsOn(iso).length; return <button className={`${iso === TODAY ? "today" : ""} ${iso === selected ? "selected" : ""}`} onClick={() => setSelected(iso)} key={iso}><small>{WEEKDAY_SHORT[index]}{count > 0 ? ` · ${count}` : ""}</small><strong>{date.getDate()}</strong></button>; })}</div>
            {hours.map(hour => <div className="analyst-week-hour" key={hour}><span>{hour}</span>{week.map(date => <div key={toIso(date)}>{eventsOn(toIso(date)).filter(event => event.time.startsWith(hour.slice(0, 2))).map(event => <EventPill event={event} compact key={event.id} />)}</div>)}</div>)}
          </div>}
          {view === "day" && <div className="analyst-day-view">
            {hours.map(hour => <div className="analyst-day-hour" key={hour}><span>{hour}</span><div>{selectedEvents.filter(event => event.time.startsWith(hour.slice(0, 2))).map(event => <EventPill event={event} key={event.id} />)}</div></div>)}
          </div>}
        </section>

        <aside className="analyst-day-agenda">
          <header><p className="eyebrow">Seçili gün</p><div><strong>{cursor.getDate()}</strong><span>{MONTHS[cursor.getMonth()]}<small>{cursor.getFullYear()} · {WEEKDAY_LONG[cursor.getDay()]} · {selectedEvents.length} kayıt</small></span></div></header>
          <div className="analyst-day-events">{selectedEvents.length ? selectedEvents.map(event => <Link className="analyst-day-event-link" href={eventHref(event)} key={event.id} aria-label={`${event.title} ayrıntılarını aç`}><span className={`agenda-event-icon ${event.type}`}>{event.type === "meeting" ? <Icon name="video" size={16} /> : event.type === "delivery" ? <Icon name="calendar" size={16} /> : <Icon name="tasks" size={16} />}</span><div><small>{event.time} · {event.type === "meeting" ? "Görüşme" : event.type === "delivery" ? "Teslim" : "İş"}</small><strong>{event.title}</strong><p>{event.meta}</p></div><span className="analyst-event-open" aria-hidden="true">→</span></Link>) : <div className="analyst-day-empty"><Icon name="calendar" size={23} /><strong>Programınız boş</strong><p>Bu gün için planlanmış bir etkinlik bulunmuyor.</p></div>}</div>
          <footer><div><span className="meeting" />Görüşme</div><div><span className="delivery" />Teslim</div><div><span className="task" />İş</div></footer>
        </aside>
      </div>
    </main>
  </div>;
}
