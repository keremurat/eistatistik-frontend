"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { DatePicker } from "../../components/DatePicker";
import { SystemDropdown } from "../../components/SystemDropdown";
import { TimePicker } from "../../components/TimePicker";
import { localParts } from "@/lib/api/dates";
import type { Appointment, AppointmentInput, AppointmentParticipants, AppointmentStatus } from "@/lib/api/appointments";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";
import { FormPageTitle } from "../../components/FormPageTitle";

const STATUS_OPTIONS = [
  { value: "planned", label: "Planlandı" },
  { value: "completed", label: "Tamamlandı" },
  { value: "cancelled", label: "İptal" },
];

const ICONS = {
  back: "back",
  calendar: "calendar",
  video: "video",
  refresh: "refresh",
} as const satisfies Record<string, MenuIconName>;

export type AppointmentDraft = {
  title: string;
  customerId: string;
  assigneeId: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  description: string;
  status: AppointmentStatus;
};

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

/** "gg.aa.yyyy" + "SS:DD" → yerel tarih. */
export function parseAppointmentDate(date: string, time: string) {
  const [day, month, year] = date.split(".").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  if (![day, month, year, hour, minute].every(Number.isFinite)) return null;
  const value = new Date(year, month - 1, day, hour, minute);
  return Number.isNaN(value.getTime()) ? null : value;
}

/** Form taslağını API girdisine çevirir; değişmeyen başlangıç/bitiş özgün değeriyle gönderilir. */
export function draftToInput(value: AppointmentDraft, initial?: Appointment): AppointmentInput | null {
  const start = parseAppointmentDate(value.startDate, value.startTime);
  const end = parseAppointmentDate(value.endDate, value.endTime);
  if (!start || !end) return null;
  const sameStart = initial && isoToDate(initial.startsAt) === value.startDate && isoToTime(initial.startsAt) === value.startTime;
  const sameEnd = initial && isoToDate(initial.endsAt) === value.endDate && isoToTime(initial.endsAt) === value.endTime;
  return {
    title: value.title,
    customerId: Number(value.customerId),
    assigneeId: Number(value.assigneeId),
    startsAt: sameStart ? initial.startsAt : start.toISOString(),
    endsAt: sameEnd ? initial.endsAt : end.toISOString(),
    description: value.description,
    status: value.status,
  };
}

export function isoToDate(iso: string) {
  const [year, month, day] = localParts(iso).date.split("-");
  return `${day}.${month}.${year}`;
}

export function isoToTime(iso: string) {
  return localParts(iso).time;
}

function statusLabel(status: AppointmentStatus) {
  return STATUS_OPTIONS.find((item) => item.value === status)?.label ?? "Planlandı";
}

export function statusClass(status: AppointmentStatus) {
  if (status === "cancelled") return "user-chip iptal";
  if (status === "completed") return "user-chip tamamlandi";
  return "user-chip devam";
}

export function AppointmentEditor({
  initial,
  participants,
  basePath,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: Appointment;
  participants: AppointmentParticipants;
  basePath: string;
  submitLabel: string;
  onSubmit: (value: AppointmentDraft) => void;
  onCancel?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [customerId, setCustomerId] = useState(initial ? String(initial.customer.id) : "");
  const [assigneeId, setAssigneeId] = useState(initial ? String(initial.assignee.id) : "");
  const [startDate, setStartDate] = useState(initial ? isoToDate(initial.startsAt) : "");
  const [startTime, setStartTime] = useState(initial ? isoToTime(initial.startsAt) : "");
  const [endDate, setEndDate] = useState(initial ? isoToDate(initial.endsAt) : "");
  const [endTime, setEndTime] = useState(initial ? isoToTime(initial.endsAt) : "");
  const [status, setStatus] = useState<AppointmentStatus>(initial?.status ?? "planned");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [meetRefreshed, setMeetRefreshed] = useState(false);

  const customerOptions = participants.customers.map((person) => ({ value: String(person.id), label: person.name }));
  const assigneeOptions = participants.assignees.map((person) => ({ value: String(person.id), label: person.name }));
  const customer = customerOptions.find((item) => item.value === customerId)?.label ?? "Seçilmedi";
  const assignee = assigneeOptions.find((item) => item.value === assigneeId)?.label ?? "Seçilmedi";
  const when = startTime && endTime ? `${startTime} – ${endTime}` : "—";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const start = parseAppointmentDate(startDate, startTime);
    const end = parseAppointmentDate(endDate, endTime);
    if (!title.trim() || !customerId || !assigneeId || !start || !end) {
      setError("Başlık, müşteri, atanan kişi, başlangıç ve bitiş bilgileri zorunludur.");
      return;
    }
    if (end <= start) {
      setError("Bitiş zamanı başlangıç zamanından sonra olmalıdır.");
      return;
    }
    onSubmit({ title: title.trim(), customerId, assigneeId, startDate, startTime, endDate, endTime, description: description.trim(), status });
  }

  return (
    <div className="fav-page stype-page">
      <Link className="fav-back" href={basePath}><Icon name="back" size={16} />Randevulara dön</Link>
      <FormPageTitle create="Yeni randevu" edit="Randevuyu düzenle" />
      <form className="stype-layout" onSubmit={submit}>
        <div className="stype-stack">
          <section className="fav-card stype-section">
            <header><span className="fav-mark"><Icon name="calendar" /></span><h2>Randevu bilgileri</h2></header>
            <label className="stype-field">
              <span>Başlık</span>
              <input value={title} onChange={(event) => { setTitle(event.target.value); setError(""); }} placeholder="Örn. Tez veri analizi kapsam görüşmesi" autoFocus />
            </label>
            <div className="stype-grid two">
              <label className="stype-field">
                <span>Müşteri</span>
                <SystemDropdown value={customerId} onChange={(value) => { setCustomerId(value); setError(""); }} placeholder="Müşteri seçin" ariaLabel="Randevu müşterisi" searchable searchPlaceholder="Müşteri ara…" options={customerOptions} />
              </label>
              <label className="stype-field">
                <span>Atanan kişi</span>
                <SystemDropdown value={assigneeId} onChange={(value) => { setAssigneeId(value); setError(""); }} placeholder="Ekip üyesi seçin" ariaLabel="Randevuya atanan kişi" searchable searchPlaceholder="Kişi ara…" options={assigneeOptions} />
              </label>
            </div>
            <div className="stype-grid two">
              <label className="stype-field">
                <span>Başlangıç</span>
                <div className="appt-when">
                  <DatePicker id="appointment-start-date" value={startDate} onChange={(value) => { setStartDate(value); setError(""); }} />
                  <TimePicker id="appointment-start-time" value={startTime} onChange={(value) => { setStartTime(value); setError(""); }} />
                </div>
              </label>
              <label className="stype-field">
                <span>Bitiş</span>
                <div className="appt-when">
                  <DatePicker id="appointment-end-date" value={endDate} onChange={(value) => { setEndDate(value); setError(""); }} />
                  <TimePicker id="appointment-end-time" value={endTime} onChange={(value) => { setEndTime(value); setError(""); }} />
                </div>
              </label>
            </div>
            {initial && (
              <label className="stype-field">
                <span>Durum</span>
                <SystemDropdown value={status} onChange={(value) => setStatus(value as AppointmentStatus)} ariaLabel="Randevu durumu" options={STATUS_OPTIONS} />
              </label>
            )}
            <label className="stype-field">
              <span>Açıklama</span>
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Görüşmede ele alınacak konuları ve hazırlık notlarını yazın" />
            </label>
          </section>
          <div className="fav-actions">
            {error && <p role="alert">{error}</p>}
            {onCancel && status !== "cancelled" && (confirming ? (
              <>
                <p>Bu işlem geri alınamaz.</p>
                <button className="user-cancel" type="button" onClick={() => setConfirming(false)}>Vazgeç</button>
                <button className="fav-delete fav-delete-confirm" type="button" onClick={onCancel}>Evet, iptal et</button>
              </>
            ) : <button className="fav-delete" type="button" onClick={() => setConfirming(true)}>Randevuyu iptal et</button>)}
            <button className="fav-save" type="submit">{submitLabel}</button>
          </div>
        </div>

        <aside className="fav-card acct-summary" aria-label="Randevu özeti">
          <header><span className="fav-mark"><Icon name="calendar" /></span><h2>Özet</h2></header>
          <span className={statusClass(status)}>{statusLabel(status)}</span>
          <p className="acct-figure">{when}</p>
          <dl className="acct-rows">
            <div><dt>Başlık</dt><dd className="wrap">{title.trim() || "Başlık"}</dd></div>
            <div><dt>Müşteri</dt><dd>{customer}</dd></div>
            <div><dt>Atanan</dt><dd>{assignee}</dd></div>
            <div><dt>Tarih</dt><dd>{startDate || "—"}</dd></div>
          </dl>
          <p className="llist-empty">{description.trim() || "Açıklama burada görünecek."}</p>
          {initial && (
            <div className="appt-meet">
              <a href={initial.meetUrl ?? "https://meet.google.com/"} target="_blank" rel="noopener noreferrer"><Icon name="video" size={16} />Meet linkine git</a>
              <button type="button" onClick={() => { setMeetRefreshed(true); window.setTimeout(() => setMeetRefreshed(false), 2000); }}>
                <Icon name="refresh" size={16} />{meetRefreshed ? "Yenilendi" : "Yenile"}
              </button>
            </div>
          )}
        </aside>
      </form>
    </div>
  );
}
