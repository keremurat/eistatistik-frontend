"use client";

import Link from "next/link";
import { useState, useMemo, useEffect, useRef } from "react";
import { AdminShell } from "../AdminShell";
import { kisiAdi } from "../../lib/nameFormat";
import { NavCaret } from "../../components/NavCaret";

// ── Tipler ────────────────────────────────────────────────────────────────────
type ViewMode = "ay" | "hafta" | "gun";

interface CalEvent {
  id: number;
  dateStr: string; // "YYYY-MM-DD"
  time: string;    // "HH:MM"
  code: string;
  isEk: boolean;
  type: "sa" | "pa";
  atanan: string;
}

// ── Sabitler ──────────────────────────────────────────────────────────────────
const USERS = [
  "eistatistik ANALİZÖR", "KEREM MURAT", "MEHMET MEŞE", "KAAN KARAKAYA",
  "YASİN YILDIRIM", "SÜMEYYE İNAN", "RABİA AKTAŞ", "ESRA ÖZTÜRK",
  "eistatistik Genel Analizör", "E YÖNETİM", "ALİİHSAN ŞÜKÜR", "FATİH AKAR", "NACİ YILMAZ",
];

const DAYS   = ["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];
const WEEKDAY_LONG = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const HOURS  = ["08","09","10","11","12","13","14","15","16","17","18","19"];

// ── Mock veri (Ağustos 2026) ──────────────────────────────────────────────────
const ALL_EVENTS: CalEvent[] = [
  // Jul 27
  { id:1,  dateStr:"2026-07-27", time:"16:51", code:"SA260716006", isEk:false, type:"sa", atanan:"NACİ YILMAZ" },
  // Jul 31
  { id:2,  dateStr:"2026-07-31", time:"09:00", code:"SA260711005", isEk:true,  type:"sa", atanan:"SÜMEYYE İNAN" },
  // Aug 3
  { id:3,  dateStr:"2026-08-03", time:"09:00", code:"SA260725002", isEk:true,  type:"sa", atanan:"MEHMET MEŞE" },
  { id:4,  dateStr:"2026-08-03", time:"09:00", code:"SA260729013", isEk:true,  type:"sa", atanan:"NACİ YILMAZ" },
  { id:5,  dateStr:"2026-08-03", time:"09:43", code:"SA260730002", isEk:true,  type:"sa", atanan:"KEREM MURAT" },
  { id:6,  dateStr:"2026-08-03", time:"10:24", code:"SA260617010", isEk:false, type:"sa", atanan:"ALİİHSAN ŞÜKÜR" },
  { id:7,  dateStr:"2026-08-03", time:"11:45", code:"SA260721006", isEk:false, type:"sa", atanan:"SÜMEYYE İNAN" },
  { id:8,  dateStr:"2026-08-03", time:"13:37", code:"SA260722004", isEk:false, type:"sa", atanan:"eistatistik ANALİZÖR" },
  { id:9,  dateStr:"2026-08-03", time:"15:03", code:"SA260727022", isEk:false, type:"sa", atanan:"FATİH AKAR" },
  { id:10, dateStr:"2026-08-03", time:"16:21", code:"SA260713005", isEk:false, type:"sa", atanan:"ESRA ÖZTÜRK" },
  { id:11, dateStr:"2026-08-03", time:"16:43", code:"SA260713020", isEk:false, type:"sa", atanan:"RABİA AKTAŞ" },
  // Aug 4
  { id:12, dateStr:"2026-08-04", time:"09:00", code:"SA260728012", isEk:false, type:"sa", atanan:"NACİ YILMAZ" },
  { id:13, dateStr:"2026-08-04", time:"10:47", code:"SA260731002", isEk:false, type:"sa", atanan:"KEREM MURAT" },
  { id:14, dateStr:"2026-08-04", time:"11:17", code:"SA260723009", isEk:false, type:"sa", atanan:"MEHMET MEŞE" },
  { id:15, dateStr:"2026-08-04", time:"11:25", code:"SA260723020", isEk:false, type:"sa", atanan:"SÜMEYYE İNAN" },
  { id:16, dateStr:"2026-08-04", time:"11:53", code:"SA260723003", isEk:false, type:"sa", atanan:"eistatistik ANALİZÖR" },
  // Aug 5
  { id:17, dateStr:"2026-08-05", time:"09:00", code:"SA260716018", isEk:true,  type:"sa", atanan:"ALİİHSAN ŞÜKÜR" },
  { id:18, dateStr:"2026-08-05", time:"10:47", code:"SA260723011", isEk:false, type:"sa", atanan:"FATİH AKAR" },
  { id:19, dateStr:"2026-08-05", time:"10:50", code:"PA260727004", isEk:false, type:"pa", atanan:"ESRA ÖZTÜRK" },
  { id:20, dateStr:"2026-08-05", time:"12:11", code:"SA260729009", isEk:false, type:"sa", atanan:"KEREM MURAT" },
  { id:21, dateStr:"2026-08-05", time:"13:23", code:"SA260724005", isEk:false, type:"sa", atanan:"NACİ YILMAZ" },
  { id:22, dateStr:"2026-08-05", time:"14:13", code:"SA260730003", isEk:false, type:"sa", atanan:"MEHMET MEŞE" },
  { id:23, dateStr:"2026-08-05", time:"15:10", code:"SA260725003", isEk:false, type:"sa", atanan:"SÜMEYYE İNAN" },
  // Aug 6
  { id:24, dateStr:"2026-08-06", time:"09:00", code:"SA260708004", isEk:false, type:"sa", atanan:"eistatistik ANALİZÖR" },
  { id:25, dateStr:"2026-08-06", time:"09:00", code:"SA260724001", isEk:false, type:"sa", atanan:"RABİA AKTAŞ" },
  { id:26, dateStr:"2026-08-06", time:"09:00", code:"SA260730007", isEk:false, type:"sa", atanan:"ALİİHSAN ŞÜKÜR" },
  { id:27, dateStr:"2026-08-06", time:"09:00", code:"SA260731015", isEk:false, type:"sa", atanan:"KEREM MURAT" },
  { id:28, dateStr:"2026-08-06", time:"09:00", code:"SA260801002", isEk:true,  type:"sa", atanan:"FATİH AKAR" },
  { id:29, dateStr:"2026-08-06", time:"11:03", code:"SA260728003", isEk:false, type:"sa", atanan:"NACİ YILMAZ" },
  { id:30, dateStr:"2026-08-06", time:"11:27", code:"SA260727017", isEk:false, type:"sa", atanan:"MEHMET MEŞE" },
  { id:31, dateStr:"2026-08-06", time:"11:39", code:"SA260612011", isEk:false, type:"sa", atanan:"SÜMEYYE İNAN" },
  { id:32, dateStr:"2026-08-06", time:"14:37", code:"PA260731006", isEk:false, type:"pa", atanan:"ESRA ÖZTÜRK" },
  // Aug 7
  { id:33, dateStr:"2026-08-07", time:"09:00", code:"SA260624016", isEk:false, type:"sa", atanan:"eistatistik ANALİZÖR" },
  { id:34, dateStr:"2026-08-07", time:"09:00", code:"SA260725014", isEk:false, type:"sa", atanan:"KEREM MURAT" },
  { id:35, dateStr:"2026-08-07", time:"11:38", code:"SA260801005", isEk:false, type:"sa", atanan:"RABİA AKTAŞ" },
  { id:36, dateStr:"2026-08-07", time:"12:04", code:"SA260729003", isEk:false, type:"sa", atanan:"ALİİHSAN ŞÜKÜR" },
  { id:37, dateStr:"2026-08-07", time:"12:19", code:"SA260718006", isEk:false, type:"sa", atanan:"NACİ YILMAZ" },
  { id:38, dateStr:"2026-08-07", time:"15:54", code:"SA260719004", isEk:false, type:"sa", atanan:"MEHMET MEŞE" },
  { id:39, dateStr:"2026-08-07", time:"16:58", code:"SA260720012", isEk:false, type:"sa", atanan:"SÜMEYYE İNAN" },
  // Aug 10
  { id:40, dateStr:"2026-08-10", time:"09:00", code:"SA260716021", isEk:true,  type:"sa", atanan:"KEREM MURAT" },
  { id:41, dateStr:"2026-08-10", time:"14:20", code:"SA260730004", isEk:false, type:"sa", atanan:"MEHMET MEŞE" },
  // Aug 11
  { id:42, dateStr:"2026-08-11", time:"09:00", code:"SA260730008", isEk:true,  type:"sa", atanan:"NACİ YILMAZ" },
  { id:43, dateStr:"2026-08-11", time:"09:00", code:"SA260731011", isEk:true,  type:"sa", atanan:"SÜMEYYE İNAN" },
  { id:44, dateStr:"2026-08-11", time:"09:00", code:"SA260731013", isEk:true,  type:"sa", atanan:"eistatistik ANALİZÖR" },
  { id:45, dateStr:"2026-08-11", time:"09:00", code:"SA260731014", isEk:true,  type:"sa", atanan:"KEREM MURAT" },
  { id:46, dateStr:"2026-08-11", time:"09:00", code:"SA260802003", isEk:true,  type:"sa", atanan:"RABİA AKTAŞ" },
  { id:47, dateStr:"2026-08-11", time:"09:47", code:"SA260803004", isEk:true,  type:"sa", atanan:"ALİİHSAN ŞÜKÜR" },
  { id:48, dateStr:"2026-08-11", time:"11:18", code:"PA260723005", isEk:false, type:"pa", atanan:"ESRA ÖZTÜRK" },
  { id:49, dateStr:"2026-08-11", time:"13:37", code:"SA260722003", isEk:false, type:"sa", atanan:"FATİH AKAR" },
  { id:50, dateStr:"2026-08-11", time:"15:54", code:"SA260731003", isEk:false, type:"sa", atanan:"MEHMET MEŞE" },
  { id:51, dateStr:"2026-08-11", time:"16:43", code:"SA260721013", isEk:false, type:"sa", atanan:"NACİ YILMAZ" },
  // Aug 12
  { id:52, dateStr:"2026-08-12", time:"09:00", code:"SA260731011", isEk:true,  type:"sa", atanan:"SÜMEYYE İNAN" },
  { id:53, dateStr:"2026-08-12", time:"12:11", code:"PA260724006", isEk:false, type:"pa", atanan:"ESRA ÖZTÜRK" },
  // Aug 13
  { id:54, dateStr:"2026-08-13", time:"09:00", code:"SA260724003", isEk:false, type:"sa", atanan:"KEREM MURAT" },
  { id:55, dateStr:"2026-08-13", time:"09:00", code:"SA260724008", isEk:false, type:"sa", atanan:"MEHMET MEŞE" },
  { id:56, dateStr:"2026-08-13", time:"09:00", code:"SA260724013", isEk:false, type:"sa", atanan:"NACİ YILMAZ" },
  // Aug 17
  { id:57, dateStr:"2026-08-17", time:"09:00", code:"SA260810001", isEk:false, type:"sa", atanan:"SÜMEYYE İNAN" },
  { id:58, dateStr:"2026-08-17", time:"10:30", code:"SA260810002", isEk:true,  type:"sa", atanan:"KEREM MURAT" },
  { id:59, dateStr:"2026-08-17", time:"13:15", code:"PA260810003", isEk:false, type:"pa", atanan:"ESRA ÖZTÜRK" },
  // Aug 18
  { id:60, dateStr:"2026-08-18", time:"09:00", code:"SA260811001", isEk:false, type:"sa", atanan:"NACİ YILMAZ" },
  { id:61, dateStr:"2026-08-18", time:"11:00", code:"SA260811004", isEk:false, type:"sa", atanan:"MEHMET MEŞE" },
  { id:62, dateStr:"2026-08-18", time:"14:00", code:"PA260811002", isEk:false, type:"pa", atanan:"ESRA ÖZTÜRK" },
  // Aug 19
  { id:63, dateStr:"2026-08-19", time:"09:00", code:"SA260812003", isEk:true,  type:"sa", atanan:"ALİİHSAN ŞÜKÜR" },
  { id:64, dateStr:"2026-08-19", time:"11:30", code:"SA260812005", isEk:false, type:"sa", atanan:"FATİH AKAR" },
  // Aug 20
  { id:65, dateStr:"2026-08-20", time:"10:15", code:"SA260813004", isEk:false, type:"sa", atanan:"RABİA AKTAŞ" },
  { id:66, dateStr:"2026-08-20", time:"13:00", code:"SA260813007", isEk:true,  type:"sa", atanan:"eistatistik ANALİZÖR" },
  // Aug 21
  { id:67, dateStr:"2026-08-21", time:"09:00", code:"SA260814005", isEk:false, type:"sa", atanan:"KEREM MURAT" },
  { id:68, dateStr:"2026-08-21", time:"14:30", code:"SA260814008", isEk:false, type:"sa", atanan:"SÜMEYYE İNAN" },
  // Aug 24
  { id:69, dateStr:"2026-08-24", time:"09:00", code:"SA260817001", isEk:false, type:"sa", atanan:"NACİ YILMAZ" },
  { id:70, dateStr:"2026-08-24", time:"11:30", code:"SA260817002", isEk:true,  type:"sa", atanan:"FATİH AKAR" },
  { id:71, dateStr:"2026-08-24", time:"15:00", code:"PA260817006", isEk:false, type:"pa", atanan:"ESRA ÖZTÜRK" },
  // Aug 25
  { id:72, dateStr:"2026-08-25", time:"09:00", code:"SA260818003", isEk:false, type:"sa", atanan:"MEHMET MEŞE" },
  { id:73, dateStr:"2026-08-25", time:"11:00", code:"SA260818006", isEk:false, type:"sa", atanan:"ALİİHSAN ŞÜKÜR" },
  // Aug 26
  { id:74, dateStr:"2026-08-26", time:"10:00", code:"SA260819004", isEk:false, type:"sa", atanan:"KEREM MURAT" },
  { id:75, dateStr:"2026-08-26", time:"14:00", code:"SA260819007", isEk:true,  type:"sa", atanan:"RABİA AKTAŞ" },
  // Aug 27
  { id:76, dateStr:"2026-08-27", time:"09:00", code:"SA260820005", isEk:false, type:"sa", atanan:"NACİ YILMAZ" },
  { id:77, dateStr:"2026-08-27", time:"13:45", code:"PA260820008", isEk:false, type:"pa", atanan:"ESRA ÖZTÜRK" },
  // Aug 28
  { id:78, dateStr:"2026-08-28", time:"09:00", code:"SA260821002", isEk:false, type:"sa", atanan:"eistatistik ANALİZÖR" },
  { id:79, dateStr:"2026-08-28", time:"14:30", code:"SA260821006", isEk:true,  type:"sa", atanan:"MEHMET MEŞE" },
  // Aug 31
  { id:80, dateStr:"2026-08-31", time:"09:00", code:"SA260824001", isEk:false, type:"sa", atanan:"ALİİHSAN ŞÜKÜR" },
  { id:81, dateStr:"2026-08-31", time:"11:30", code:"SA260824004", isEk:false, type:"sa", atanan:"FATİH AKAR" },
  // Sep 1
  { id:82, dateStr:"2026-09-01", time:"09:00", code:"SA260825001", isEk:false, type:"sa", atanan:"KEREM MURAT" },
  // Sep 2
  { id:83, dateStr:"2026-09-02", time:"10:00", code:"SA260826003", isEk:true,  type:"sa", atanan:"NACİ YILMAZ" },
];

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
const eventHref = (ev: CalEvent, basePath: string) => `${basePath}/${ev.code}?section=${ev.type === "pa" ? "appointments" : "overview"}`;

type IName = "file" | "video" | "calendar";
function Icon({ name, size = 16 }: { name: IName; size?: number }) {
  const p: Record<IName, React.ReactNode> = {
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>,
    video: <><rect x="3" y="5" width="14" height="14" rx="2" /><path d="m17 10 4-2v8l-4-2" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p[name]}</svg>;
}

function UserFilterSelect({ value, onChange }: { value: string | null; onChange: (value: string | null) => void }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const selectedLabel = value ? kisiAdi(value) : "Tümü";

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
      {USERS.map(user => <button type="button" role="option" aria-selected={value === user} className={`cs-option${value === user ? " active" : ""}`} key={user} title={kisiAdi(user)} onClick={() => { onChange(user); setOpen(false); }}>{kisiAdi(user)}</button>)}
    </div>}
  </div>;
}

function EventPill({ ev, basePath, compact = false }: { ev: CalEvent; basePath: string; compact?: boolean }) {
  const label = `${ev.code}${ev.isEk ? " · Ek" : ""}`;
  return <Link className={`analyst-cal-event ${typeClass(ev)} ${compact ? "compact" : ""}`} href={eventHref(ev, basePath)} title={`${ev.time} · ${typeLabel(ev)} · ${label} · ${kisiAdi(ev.atanan)}`} onClick={(e) => e.stopPropagation()}>
    <span /><b>{ev.time}</b><span>{label}</span>
  </Link>;
}

const TODAY = "2026-08-03";
const MAX_IN_CELL = 2;

/**
 * Yönetici / editör / asistan takvimi (design.md §7.6.2.2 "Takvim ekranları"): analizör takvimiyle aynı tasarım.
 * Başlık + araç çubuğu (ay okları, tür filtresi, kişi seçici) + ay/hafta/gün görünümü + sağda seçili günün planı.
 */
export function CalendarContent({ basePath = "/admin/siparisler" }: { basePath?: string; showOwner?: boolean; onePage?: boolean }) {
  const [view, setView] = useState<ViewMode>("ay");
  const [selected, setSelected] = useState(TODAY);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [types, setTypes] = useState({ sa: true, pa: true });

  const filtered = useMemo(() => ALL_EVENTS.filter(e => types[e.type] && (!selectedUser || e.atanan === selectedUser)), [selectedUser, types]);
  const byDay = useMemo(() => byDateMap(filtered), [filtered]);
  const cursor = fromStr(selected);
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
        <UserFilterSelect value={selectedUser} onChange={setSelectedUser} />
      </div>
    </section>

    <div className="analyst-calendar-workspace">
      <section className="analyst-calendar-main">
        {view === "ay" && <div className="analyst-month-view">
          {DAYS.map(d => <span className="analyst-cal-day-head" key={d}>{d}</span>)}
          {monthCells(cursor).map(date => {
            const iso = toStr(date);
            const list = byDay[iso] ?? [];
            const pick = () => setSelected(iso);
            return <div key={iso} className={`analyst-month-cell ${date.getMonth() !== cursor.getMonth() ? "other" : ""} ${iso === TODAY ? "today" : ""} ${iso === selected ? "selected" : ""}`} role="button" tabIndex={0} aria-label={`${date.getDate()} ${MONTHS[date.getMonth()]}, ${list.length} kayıt — planı göster`} onClick={pick} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } }}>
              <span className="analyst-date-row"><span className="analyst-date-number">{date.getDate()}</span>{list.length > 0 && <span className="analyst-day-count" title={`${list.length} kayıt`}>{list.length}</span>}</span>
              <div>{list.slice(0, MAX_IN_CELL).map(ev => <EventPill ev={ev} basePath={basePath} compact key={ev.id} />)}</div>
            </div>;
          })}
        </div>}
        {view === "hafta" && <div className="analyst-week-view staff-week-view">
          <div className="analyst-week-header"><span />{week.map((date, i) => { const iso = toStr(date); const count = (byDay[iso] ?? []).length; return <button type="button" className={`${iso === TODAY ? "today" : ""} ${iso === selected ? "selected" : ""}`} onClick={() => setSelected(iso)} key={iso}><small>{DAYS[i]}{count ? ` · ${count}` : ""}</small><strong>{date.getDate()}</strong></button>; })}</div>
          {HOURS.map(h => <div className="analyst-week-hour" key={h}><span>{h}:00</span>{week.map(date => <div key={toStr(date)}>{(byDay[toStr(date)] ?? []).filter(e => e.time.startsWith(h)).map(ev => <EventPill ev={ev} basePath={basePath} compact key={ev.id} />)}</div>)}</div>)}
        </div>}
        {view === "gun" && <div className="analyst-day-view">
          {HOURS.map(h => <div className="analyst-day-hour" key={h}><span>{h}:00</span><div>{dayEvents.filter(e => e.time.startsWith(h)).map(ev => <EventPill ev={ev} basePath={basePath} key={ev.id} />)}</div></div>)}
        </div>}
      </section>

      <aside className="analyst-day-agenda">
        <header><p className="eyebrow">Seçili gün</p><div><strong>{cursor.getDate()}</strong><span>{MONTHS[cursor.getMonth()]}<small>{cursor.getFullYear()} · {WEEKDAY_LONG[cursor.getDay()]} · {dayEvents.length} kayıt</small></span></div></header>
        <div className="analyst-day-events">{dayEvents.length ? dayEvents.map(ev => <Link className="analyst-day-event-link" href={eventHref(ev, basePath)} key={ev.id} aria-label={`${ev.code} ayrıntılarını aç`}>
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
