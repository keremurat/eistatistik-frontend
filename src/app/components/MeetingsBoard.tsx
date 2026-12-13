"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useParamState } from "@/lib/queryState";
import type { AccountRole } from "@/lib/api/auth";
import type { Meeting } from "@/lib/api/meetings";
import { localParts } from "@/lib/api/dates";
import { hrefFor } from "@/lib/api/targets";

// Görüşmeler ekranı gövdesi (design.md §7.6.2.2 "Görüşmeler"): müşteri `/gorusmelerim` ve analizör
// `/analizor/gorusmeler` aynı bileşeni kullanır. Solda durum sekmeleri + arama + liste, sağda çalışan takvim.
// Takvimde güne tıklamak soldaki listeyi o güne süzer; ay okları ve "Bugün" gezinir.

export type BoardMeeting = { id: number; date: string; time: string; duration: string; minutes: number; title: string; person: string; order: string; note: string; href: string };
export type MeetingTab = "all" | "today" | "upcoming" | "completed";
export const meetingTabs: MeetingTab[] = ["all", "today", "upcoming", "completed"];

const TAB_LABELS: Record<MeetingTab, string> = { all: "Tüm görüşmeler", today: "Bugün", upcoming: "Yaklaşan", completed: "Tamamlanan" };
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const MONTHS_SHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

const iso = (year: number, month: number, day: number) => `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
const parts = (date: string) => { const [year, month, day] = date.split("-").map(Number); return { year, month: month - 1, day }; };
const longDate = (date: string) => { const { year, month, day } = parts(date); return `${day} ${MONTHS[month]} ${year}`; };

function Icon({ name, size = 18 }: { name: "arrow" | "calendar" | "clock" | "search" | "close" | "chevron"; size?: number }) {
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    close: <path d="M6 6l12 12M18 6 6 18" />,
    chevron: <path d="m9 18 6-6-6-6" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

/** API görüşmesini (`Meeting`) panonun satırına çevirir; kişi sütunu rolün karşı tarafıdır. */
export function toBoardMeeting(meeting: Meeting, viewer: AccountRole): BoardMeeting {
  const { date, time } = localParts(meeting.startsAt);
  const person = viewer === "musteri" ? meeting.analyst.name : viewer === "analizor" ? meeting.customer.name : `${meeting.customer.name} · Analizör: ${meeting.analyst.name}`;
  return { id: meeting.id, date, time, duration: `${meeting.durationMinutes} dk.`, minutes: meeting.durationMinutes, title: meeting.title, person, order: meeting.orderCode, note: meeting.note, href: hrefFor({ kind: "order", code: meeting.orderCode, section: "appointments" }, viewer) };
}

function VideoIcon() {
  return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="14" height="14" rx="2" /><path d="m17 10 4-2v8l-4-2" /></svg>;
}

/** Başlık alanındaki "Sıradaki görüşme" kartı: bugünden itibaren ilk görüşme. */
export function NextMeetingCard({ meetings, today }: { meetings: BoardMeeting[]; today: string }) {
  const next = [...meetings].filter(meeting => meeting.date >= today).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0];
  if (!next) return null;
  const { month, day } = parts(next.date);
  return <aside className="next-meeting-card"><span className="next-meeting-icon"><VideoIcon /></span><div><small>Sıradaki görüşme</small><strong>{next.date === today ? "Bugün" : `${day} ${MONTHS[month]}`} · {next.time}</strong><p>{next.person} · {next.minutes} dakika</p></div><Link className="next-meeting-join" href={next.href}>Görüşmeye katıl</Link></aside>;
}

function monthCells(year: number, month: number) {
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const previousDays = new Date(year, month, 0).getDate();
  const cells: { date: string; day: number; outside: boolean }[] = [];
  for (let index = lead; index > 0; index--) {
    const day = previousDays - index + 1;
    cells.push({ date: month === 0 ? iso(year - 1, 11, day) : iso(year, month - 1, day), day, outside: true });
  }
  for (let day = 1; day <= days; day++) cells.push({ date: iso(year, month, day), day, outside: false });
  for (let day = 1; cells.length % 7 !== 0; day++) cells.push({ date: month === 11 ? iso(year + 1, 0, day) : iso(year, month + 1, day), day, outside: true });
  return cells;
}

export function MeetingsBoard({ meetings, today, tab, personLabel, searchPlaceholder }: { meetings: BoardMeeting[]; today: string; tab: MeetingTab; personLabel: string; searchPlaceholder: string }) {
  const [filter, setFilter] = useParamState<MeetingTab>(tab);
  const [query, setQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [view, setView] = useState(() => { const { year, month } = parts(today); return { year, month }; });

  const statusOf = (meeting: BoardMeeting): Exclude<MeetingTab, "all"> => meeting.date === today ? "today" : meeting.date > today ? "upcoming" : "completed";
  const sorted = useMemo(() => [...meetings].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)), [meetings]);
  const counts = Object.fromEntries(meetingTabs.map(key => [key, key === "all" ? meetings.length : meetings.filter(meeting => statusOf(meeting) === key).length])) as Record<MeetingTab, number>;
  const byDate = useMemo(() => { const map = new Map<string, BoardMeeting[]>(); sorted.forEach(meeting => map.set(meeting.date, [...(map.get(meeting.date) ?? []), meeting])); return map; }, [sorted]);

  const normalized = query.toLocaleLowerCase("tr");
  const visible = sorted.filter(meeting =>
    (selectedDate ? meeting.date === selectedDate : filter === "all" || statusOf(meeting) === filter) &&
    `${meeting.title} ${meeting.person} ${meeting.order}`.toLocaleLowerCase("tr").includes(normalized));

  const cells = monthCells(view.year, view.month);
  const monthPrefix = iso(view.year, view.month, 1).slice(0, 7);
  const monthMeetings = sorted.filter(meeting => meeting.date.startsWith(monthPrefix));
  const selectedMeetings = selectedDate ? byDate.get(selectedDate) ?? [] : [];

  function shiftMonth(step: number) {
    setView(current => { const next = new Date(current.year, current.month + step, 1); return { year: next.getFullYear(), month: next.getMonth() }; });
  }
  function pickDate(date: string) {
    if (selectedDate === date) { setSelectedDate(null); return; }
    const { year, month } = parts(date);
    if (year !== view.year || month !== view.month) setView({ year, month });
    setSelectedDate(date);
  }
  function goToday() { const { year, month } = parts(today); setView({ year, month }); setSelectedDate(today); }

  return <>
    <nav className="order-tabs" aria-label="Görüşme durumları">
      {meetingTabs.map(key => <button key={key} className={!selectedDate && filter === key ? "active" : ""} onClick={() => { setFilter(key); setSelectedDate(null); }}>{TAB_LABELS[key]}<span>{counts[key]}</span></button>)}
    </nav>

    <div className="meetings-workspace">
      <section className="meeting-schedule">
        <section className="orders-toolbar" aria-label="Görüşme arama">
          <label className="orders-search"><Icon name="search" /><input value={query} onChange={event => setQuery(event.target.value)} placeholder={searchPlaceholder} aria-label="Görüşmelerde ara" /></label>
          {selectedDate
            ? <button type="button" className="meeting-day-filter" onClick={() => setSelectedDate(null)} aria-label={`${longDate(selectedDate)} filtresini kaldır`}><Icon name="calendar" size={15} />{longDate(selectedDate)}<Icon name="close" size={14} /></button>
            : <span className="result-count">{visible.length} görüşme</span>}
        </section>
        <div className="meeting-schedule-list">
          {visible.map(meeting => {
            const status = statusOf(meeting);
            const { month, day } = parts(meeting.date);
            return <article className={`meeting-schedule-row ${status}`} key={meeting.id}>
              <span className="meeting-date"><strong>{String(day).padStart(2, "0")}</strong><small>{MONTHS_SHORT[month]}</small></span>
              <div className="meeting-main"><span className={`meeting-status ${status}`}>{TAB_LABELS[status]}</span><h3>{meeting.title}</h3><p>{meeting.person} · {meeting.order}</p><small>{meeting.note}</small></div>
              <div className="meeting-time"><Icon name="clock" size={16} /><span><strong>{meeting.time}</strong><small>{meeting.duration}</small></span></div>
              <Link className={`meeting-row-action${status === "today" ? " primary" : ""}`} href={meeting.href}>{status === "completed" ? "Notları görüntüle" : status === "today" ? "Görüşmeye katıl" : "Görüşmeyi aç"}<Icon name="arrow" size={15} /></Link>
            </article>;
          })}
          {visible.length === 0 && <div className="meetings-empty"><Icon name="calendar" size={25} />
            <h3>{selectedDate ? "Bu gün için görüşme yok" : "Görüşme bulunamadı"}</h3>
            <p>{selectedDate ? `${longDate(selectedDate)} tarihinde planlanmış bir görüşmeniz bulunmuyor.` : "Arama metnini veya durum filtresini değiştirin."}</p>
            {selectedDate && <button type="button" className="meeting-day-clear" onClick={() => setSelectedDate(null)}>Tüm görüşmeleri göster</button>}
          </div>}
        </div>
      </section>

      <aside className="meeting-calendar-card" aria-label="Görüşme takvimi">
        <div className="section-title">
          <div><h2>{MONTHS[view.month]} {view.year}</h2></div>
          <div className="calendar-nav">
            <button type="button" className="calendar-today" onClick={goToday}>Bugün</button>
            <button type="button" onClick={() => shiftMonth(-1)} aria-label="Önceki ay"><span className="calendar-arrow prev"><Icon name="chevron" size={16} /></span></button>
            <button type="button" onClick={() => shiftMonth(1)} aria-label="Sonraki ay"><span className="calendar-arrow"><Icon name="chevron" size={16} /></span></button>
          </div>
        </div>
        <div className="weekdays">{WEEKDAYS.map(day => <span key={day}>{day}</span>)}</div>
        <div className="calendar-grid">
          {cells.map(cell => {
            const count = byDate.get(cell.date)?.length ?? 0;
            const classes = [cell.outside ? "muted" : "", cell.date === selectedDate ? "selected" : "", cell.date === today ? "today" : "", count ? "has-event" : ""].filter(Boolean).join(" ");
            return <button type="button" key={cell.date} className={classes} aria-pressed={cell.date === selectedDate} aria-label={`${longDate(cell.date)}${count ? `, ${count} görüşme` : ""}`} onClick={() => pickDate(cell.date)}>{cell.day}</button>;
          })}
        </div>
        <div className="calendar-legend"><span><i className="legend-today" />Bugün</span><span><i className="legend-event" />Görüşme var</span></div>

        <div className="selected-meeting-day">
          {selectedDate ? <>
            <span><strong>{parts(selectedDate).day}</strong><small>{MONTHS[parts(selectedDate).month]}</small></span>
            <div>{selectedMeetings.length
              ? selectedMeetings.map(meeting => <Link key={meeting.id} href={meeting.href} className="selected-meeting-item"><b>{meeting.time}</b><span>{meeting.title}<small>{personLabel}: {meeting.person} · {meeting.duration}</small></span></Link>)
              : <p className="empty-day">Bu gün için görüşme yok.</p>}</div>
          </> : <>
            <span><strong>{monthMeetings.length}</strong><small>görüşme</small></span>
            <div><p className="empty-day">{MONTHS[view.month]} ayında {monthMeetings.length} görüşme var. Bir güne tıklayarak listeyi o güne göre süzün.</p></div>
          </>}
        </div>
      </aside>
    </div>
  </>;
}
