"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { MenuIcon } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { statusClass } from "./AppointmentEditor";
import { listAppointments, demoAppointments, type Appointment } from "@/lib/api/appointments";
import { useResource } from "@/lib/api/useResource";
import { localParts } from "@/lib/api/dates";

type Tab = "upcoming" | "past";

function PlusIcon() {
  return (
    <MenuIcon name="plus" size={16} />
  );
}

const MEET_URL = "https://meet.google.com/";

function MeetIcon() {
  return (
    <MenuIcon name="video" size={12} />
  );
}

function Caret() {
  return (
    <MenuIcon name="chevronRight" size={16} />
  );
}

function statusLabel(status: Appointment["status"]) {
  return status === "planned" ? "Planlandı" : status === "cancelled" ? "İptal" : "Tamamlandı";
}

function clock(date: Date) {
  // Türkiye saati: sunucu çıktısı ile tarayıcı aynı metni üretir (hydration).
  return date.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
}

export default function AppointmentsPage() {
  const [tab, setTab] = useState<Tab>("upcoming");
  const state = useResource(() => listAppointments(), [], { demoInitial: demoAppointments });
  const appointments = useMemo(() => state.data ?? [], [state.data]);
  const [query, setQuery] = useState("");

  const { upcoming, past } = useMemo(() => {
    const now = new Date();
    return {
      upcoming: appointments.filter((item) => item.status === "planned" && new Date(item.endsAt) >= now).sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt)),
      past: appointments.filter((item) => item.status !== "planned" || new Date(item.endsAt) < now).sort((a, b) => +new Date(b.startsAt) - +new Date(a.startsAt)),
    };
  }, [appointments]);

  const pool = tab === "upcoming" ? upcoming : past;
  const needle = query.trim().toLocaleLowerCase("tr-TR");
  const visible = needle
    ? pool.filter((item) => `${item.title} ${item.customer.name} ${item.assignee.name} ${item.id} ${item.description}`.toLocaleLowerCase("tr-TR").includes(needle))
    : pool;

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Randevular <span>{appointments.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/randevular/ekle"><PlusIcon />Yeni randevu</Link>
        </header>

        <section className="fav-card" aria-label="Randevu listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Başlık, müşteri, kişi veya ID ara" aria-label="Randevularda ara" />
          </label>
          <div className="role-heads" role="tablist" aria-label="Randevu durumu">
            <button type="button" role="tab" aria-selected={tab === "upcoming"} className={tab === "upcoming" ? "on" : ""} onClick={() => setTab("upcoming")}>Yaklaşan <span>{upcoming.length}</span></button>
            <button type="button" role="tab" aria-selected={tab === "past"} className={tab === "past" ? "on" : ""} onClick={() => setTab("past")}>Geçmiş <span>{past.length}</span></button>
          </div>

          {!state.data ? <ResourceStatus state={state} label="Randevular" /> : visible.length === 0 ? (
            <div className="fav-empty">
              <strong>{needle ? "Eşleşen randevu yok" : "Bu bölümde randevu yok"}</strong>
              <p>{needle ? "Aramayı değiştirin." : "Yeni bir görüşme planladığınızda tarih ve katılımcı bilgileri burada görünecek."}</p>
            </div>
          ) : (
            <ul className="fav-list">
              {visible.map((record) => {
                const start = new Date(record.startsAt);
                const end = new Date(record.endsAt);
                const month = start.toLocaleDateString("tr-TR", { month: "short", timeZone: "Europe/Istanbul" }).replace(".", "");
                const day = localParts(record.startsAt).date.slice(8);
                return (
                  <li key={record.id}>
                    <div className="appt-row">
                      <Link href={`/admin/randevular/${record.id}`}>
                        <span className="appt-day"><strong>{day}</strong><small>{month}</small></span>
                        <span className="fav-copy">
                          <strong>{record.title}</strong>
                          <small className="mtpl-snippet">{clock(start)} – {clock(end)} · {record.customer.name} · {record.assignee.name}</small>
                        </span>
                        <span className={statusClass(record.status)}>{statusLabel(record.status)}</span>
                        <Caret />
                      </Link>
                      <a className="appt-meet-btn" href={record.meetUrl ?? MEET_URL} target="_blank" rel="noopener noreferrer">
                        <MeetIcon />Meet
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
