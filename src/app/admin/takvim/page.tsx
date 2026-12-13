"use client";

import Link from "next/link";
import { useState, useMemo, useEffect, useRef } from "react";
import { AdminShell } from "../AdminShell";
import { kisiAdi } from "../../lib/nameFormat";
import { NavCaret } from "../../components/NavCaret";
import { ResourceStatus } from "../../components/ResourceStatus";
import { listCalendarAssignees, listCalendarEvents, demoAssignees, demoCalendarEvents, type CalendarEvent } from "@/lib/api/calendar";
import type { Person } from "@/lib/api/meetings";
import { useResource } from "@/lib/api/useResource";
import { localParts, todayFor } from "@/lib/api/dates";
import { hrefFor } from "@/lib/api/targets";

// ── Tipler ────────────────────────────────────────────────────────────────────
type ViewMode = "ay" | "hafta" | "gun";

interface CalEvent {
  id: number;
  dateStr: string; // "YYYY-MM-DD"
  time: string;    // "HH:MM"
  code: string;
  isEk: boolean;
  type: "sa" | "pa";
  atananId: number;
  atanan: string;
  href: string;
}

/** API kaydını (`CalendarEvent`) takvim hücresine çevirir: teslim → "sa" (Analiz), görüşme → "pa" (Görüşme). */
const toCalEvent = (event: CalendarEvent, role: StaffRole): CalEvent => {
  const { date, time } = localParts(event.startsAt);
  return { id: event.id, dateStr: date, time, code: event.orderCode, isEk: event.additional, type: event.type === "meeting" ? "pa" : "sa", atananId: event.assignee.id, atanan: event.assignee.name, href: hrefFor(event.target, role) };
};

// ── Sabitler ──────────────────────────────────────────────────────────────────
const DAYS   = ["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];
const WEEKDAY_LONG = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const HOURS  = ["08","09","10","11","12","13","14","15","16","17","18","19"];

// ── Yardımcı fonksiyonlar ─────────────────────────────────────────────────────
const toStr = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const fromStr = (value: string) => { const [y, m, d] = value.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const mondayOf = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));

/** Pazartesiden başlayan ay ızgarası; yalnızca ayın düştüğü haftalar. */
function monthCells(cursor: Date): Date[] {
  const start = mondayOf(new Date(cursor.getFullYear(), cursor.getMonth(), 1));
  const last = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
  const total = Math.ceil(((last.getTime() - start.getTime()) / 86400000 + 1) / 7) * 7;
  return Array.from({ length: total }, (_, i) => addDays(start, i));
}

function byDateMap(events: CalEvent[]): Record<string, CalEvent[]> {
  const m: Record<string, CalEvent[]> = {};
  events.forEach(e => { (m[e.dateStr] ??= []).push(e); });
  Object.values(m).forEach(list => list.sort((a, b) => a.time.localeCompare(b.time)));
  return m;
}

const typeClass = (ev: CalEvent) => ev.type === "pa" ? "task" : "";
const typeLabel = (ev: CalEvent) => ev.type === "pa" ? "Görüşme" : ev.isEk ? "Ek analiz" : "Analiz teslimi";

type IName = "file" | "video" | "calendar";
function Icon({ name, size = 16 }: { name: IName; size?: number }) {
  const p: Record<IName, React.ReactNode> = {
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>,
    video: <><rect x="3" y="5" width="14" height="14" rx="2" /><path d="m17 10 4-2v8l-4-2" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p[name]}</svg>;
}

function UserFilterSelect({ users, value, onChange }: { users: Person[]; value: number | null; onChange: (value: number | null) => void }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const selectedName = users.find(user => user.id === value)?.name;
  const selectedLabel = selectedName ? kisiAdi(selectedName) : "Tümü";

  useEffect(() => {
    function closeOutside(event: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    }
    function closeEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("mousedown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, []);

  return <div className="cal-user-filter" ref={wrapRef}>
    <button type="button" className={`cal-user-filter-trigger${open ? " open" : ""}`} onClick={() => setOpen(current => !current)} aria-haspopup="listbox" aria-expanded={open} title={`Kişi: ${selectedLabel}`}>
      <small>Kişi</small><span className="cal-user-filter-value">{selectedLabel}</span><NavCaret />
    </button>
    {open && <div className="cs-panel cal-user-filter-panel" role="listbox">
      <button type="button" role="option" aria-selected={!value} className={`cs-option${!value ? " active" : ""}`} onClick={() => { onChange(null); setOpen(false); }}>Tümü</button>
      {users.map(user => <button type="button" role="option" aria-selected={value === user.id} className={`cs-option${value === user.id ? " active" : ""}`} key={user.id} title={kisiAdi(user.name)} onClick={() => { onChange(user.id); setOpen(false); }}>{kisiAdi(user.name)}</button>)}
    </div>}
  </div>;
}

function EventPill({ ev, compact = false }: { ev: CalEvent; compact?: boolean }) {
  const label = `${ev.code}${ev.isEk ? " · Ek" : ""}`;
  return <Link className={`analyst-cal-event ${typeClass(ev)} ${compact ? "compact" : ""}`} href={ev.href} title={`${ev.time} · ${typeLabel(ev)} · ${label} · ${kisiAdi(ev.atanan)}`} onClick={(e) => e.stopPropagation()}>
    <span /><b>{ev.time}</b><span>{label}</span>
  </Link>;
}

const MAX_IN_CELL = 2;
export type StaffRole = "admin" | "editor" | "asistan";

/**
 * Yönetici / editör / asistan takvimi (design.md §7.6.2.2 "Takvim ekranları"): analizör takvimiyle aynı tasarım.
 * Başlık + araç çubuğu (ay okları, tür filtresi, kişi seçici) + ay/hafta/gün görünümü + sağda seçili günün planı.
 */
export function CalendarContent({ role = "admin" }: { role?: StaffRole }) {
  const TODAY = todayFor(role);
  const [view, setView] = useState<ViewMode>("ay");
  const [selected, setSelected] = useState(TODAY);
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [types, setTypes] = useState({ sa: true, pa: true });

  const cursor = fromStr(selected);
  const grid = monthCells(cursor);
  const range = { from: toStr(grid[0]), to: toStr(grid[grid.length - 1]) };
  const state = useResource(() => listCalendarEvents(role, range), [role, range.from, range.to], { demoInitial: () => demoCalendarEvents(role, range) });
  const usersState = useResource(() => listCalendarAssignees(), [], { demoInitial: demoAssignees });
  const filtered = useMemo(() => (state.data ?? []).map(event => toCalEvent(event, role)).filter(e => types[e.type] && (!selectedUser || e.atananId === selectedUser)), [state.data, role, selectedUser, types]);
  const byDay = useMemo(() => byDateMap(filtered), [filtered]);
  const week = Array.from({ length: 7 }, (_, i) => addDays(mondayOf(cursor), i));
  const dayEvents = byDay[selected] ?? [];
  const monthPrefix = selected.slice(0, 7);
  const monthCount = filtered.filter(e => e.dateStr.startsWith(monthPrefix)).length;

  function shift(step: number) {
    if (view === "ay") setSelected(toStr(new Date(cursor.getFullYear(), cursor.getMonth() + step, 1)));
    else setSelected(toStr(addDays(cursor, view === "hafta" ? step * 7 : step)));
  }
  const title = view === "gun"
    ? `${cursor.getDate()} ${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`
    : view === "hafta"
      ? (week[0].getMonth() === week[6].getMonth()
        ? `${week[0].getDate()}–${week[6].getDate()} ${MONTHS[week[6].getMonth()]} ${week[6].getFullYear()}`
        : `${week[0].getDate()} ${MONTHS[week[0].getMonth()]} – ${week[6].getDate()} ${MONTHS[week[6].getMonth()]} ${week[6].getFullYear()}`)
      : `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`;
  const period = view === "ay" ? "ay" : view === "hafta" ? "hafta" : "gün";

  return <div className="analyst-calendar-page staff-calendar">
    <header className="analyst-calendar-hero">
      <div><div className="orders-title"><h1>Takvim</h1><span className="orders-count">{monthCount} kayıt</span></div></div>
      <div className="calendar-hero-actions">
        <button type="button" onClick={() => setSelected(TODAY)}>Bugüne dön</button>
        <div>{(["ay", "hafta", "gun"] as ViewMode[]).map(v => <button type="button" key={v} className={view === v ? "active" : ""} onClick={() => setView(v)}>{v === "ay" ? "Ay" : v === "hafta" ? "Hafta" : "Gün"}</button>)}</div>
      </div>
    </header>

    <section className="analyst-calendar-toolbar">
      <div><button type="button" onClick={() => shift(-1)} aria-label={`Önceki ${period}`}>‹</button><h2>{title}</h2><button type="button" onClick={() => shift(1)} aria-label={`Sonraki ${period}`}>›</button></div>
      <div className="staff-calendar-tools">
        <div className="calendar-type-filters">
          <button type="button" className={types.sa ? "active meeting" : ""} onClick={() => setTypes(t => ({ ...t, sa: !t.sa }))}><span />Analiz</button>
          <button type="button" className={types.pa ? "active task" : ""} onClick={() => setTypes(t => ({ ...t, pa: !t.pa }))}><span />Görüşme</button>
        </div>
        <UserFilterSelect users={usersState.data ?? []} value={selectedUser} onChange={setSelectedUser} />
      </div>
    </section>

    <ResourceStatus state={state} label="Takvim" />
    <div className="analyst-calendar-workspace">
      <section className="analyst-calendar-main">
        {view === "ay" && <div className="analyst-month-view">
          {DAYS.map(d => <span className="analyst-cal-day-head" key={d}>{d}</span>)}
          {grid.map(date => {
            const iso = toStr(date);
            const list = byDay[iso] ?? [];
            const pick = () => setSelected(iso);
            return <div key={iso} className={`analyst-month-cell ${date.getMonth() !== cursor.getMonth() ? "other" : ""} ${iso === TODAY ? "today" : ""} ${iso === selected ? "selected" : ""}`} role="button" tabIndex={0} aria-label={`${date.getDate()} ${MONTHS[date.getMonth()]}, ${list.length} kayıt — planı göster`} onClick={pick} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } }}>
              <span className="analyst-date-row"><span className="analyst-date-number">{date.getDate()}</span>{list.length > 0 && <span className="analyst-day-count" title={`${list.length} kayıt`}>{list.length}</span>}</span>
              <div>{list.slice(0, MAX_IN_CELL).map(ev => <EventPill ev={ev} compact key={ev.id} />)}</div>
            </div>;
          })}
        </div>}
        {view === "hafta" && <div className="analyst-week-view staff-week-view">
          <div className="analyst-week-header"><span />{week.map((date, i) => { const iso = toStr(date); const count = (byDay[iso] ?? []).length; return <button type="button" className={`${iso === TODAY ? "today" : ""} ${iso === selected ? "selected" : ""}`} onClick={() => setSelected(iso)} key={iso}><small>{DAYS[i]}{count ? ` · ${count}` : ""}</small><strong>{date.getDate()}</strong></button>; })}</div>
          {HOURS.map(h => <div className="analyst-week-hour" key={h}><span>{h}:00</span>{week.map(date => <div key={toStr(date)}>{(byDay[toStr(date)] ?? []).filter(e => e.time.startsWith(h)).map(ev => <EventPill ev={ev} compact key={ev.id} />)}</div>)}</div>)}
        </div>}
        {view === "gun" && <div className="analyst-day-view">
          {HOURS.map(h => <div className="analyst-day-hour" key={h}><span>{h}:00</span><div>{dayEvents.filter(e => e.time.startsWith(h)).map(ev => <EventPill ev={ev} key={ev.id} />)}</div></div>)}
        </div>}
      </section>

      <aside className="analyst-day-agenda">
        <header><p className="eyebrow">Seçili gün</p><div><strong>{cursor.getDate()}</strong><span>{MONTHS[cursor.getMonth()]}<small>{cursor.getFullYear()} · {WEEKDAY_LONG[cursor.getDay()]} · {dayEvents.length} kayıt</small></span></div></header>
        <div className="analyst-day-events">{dayEvents.length ? dayEvents.map(ev => <Link className="analyst-day-event-link" href={ev.href} key={ev.id} aria-label={`${ev.code} ayrıntılarını aç`}>
          <span className={`agenda-event-icon ${typeClass(ev)}`}><Icon name={ev.type === "pa" ? "video" : "file"} /></span>
          <div><small>{ev.time} · {typeLabel(ev)}</small><strong>{ev.code}</strong><p>{kisiAdi(ev.atanan)}</p></div>
          <span className="analyst-event-open" aria-hidden="true">→</span>
        </Link>) : <div className="analyst-day-empty"><Icon name="calendar" size={23} /><strong>Plan boş</strong><p>Bu gün için kayıt bulunmuyor.</p></div>}</div>
        <footer><div><span className="meeting" />Analiz</div><div><span className="task" />Görüşme</div></footer>
      </aside>
    </div>
  </div>;
}

export default function TakvimPage() {
  return <AdminShell><CalendarContent /></AdminShell>;
}
