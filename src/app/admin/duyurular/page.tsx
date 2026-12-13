"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { MenuIcon } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoAnnouncementsInitial, listAnnouncements } from "@/lib/api/announcements";
import { stampFromIso } from "@/lib/api/contentDates";

function PlusIcon() {
  return (
    <MenuIcon name="plus" size={16} />
  );
}

function Caret() {
  return (
    <MenuIcon name="chevronRight" size={16} />
  );
}

function plainPreview(icerik: string) {
  return icerik.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/\s+/g, " ").trim();
}

export default function DuyurularPage() {
  return <AdminShell><AnnouncementsContent /></AdminShell>;
}

export function AnnouncementsContent({ basePath = "/admin/duyurular" }: { basePath?: string }) {
  const state = useResource(() => listAnnouncements(), [], { demoInitial: demoAnnouncementsInitial });
  const rows = useMemo(() => state.data?.items ?? [], [state.data]);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return rows;
    return rows.filter((item) => `${item.title} ${plainPreview(item.body)}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [rows, query]);

  return (
    <div className="fav-page">
      <header className="fav-head">
        <div>
          <h1>Duyurular <span>{state.data?.total ?? rows.length}</span></h1>
          
        </div>
        <Link className="orders-create" href={`${basePath}/ekle`}><PlusIcon />Duyuru ekle</Link>
      </header>

      {!state.data ? <ResourceStatus state={state} label="Duyurular" /> : <section className="fav-card" aria-label="Duyuru listesi">
        <label className="fav-search">
          <MenuIcon name="search" size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Başlık veya açıklamada ara" aria-label="Duyurularda ara" />
        </label>

        {visible.length === 0 ? (
          <div className="fav-empty">
            <strong>{rows.length === 0 ? "Henüz duyuru yok" : "Duyuru bulunamadı."}</strong>
            <p>{rows.length === 0 ? "İlk duyuruyu oluşturun." : "Aramayı değiştirin."}</p>
          </div>
        ) : (
          <ul className="fav-list elist-rows">
            {visible.map((item) => (
              <li key={item.id}>
                <Link href={`${basePath}/${item.id}`}>
                  <span className="appt-day"><strong>{item.id}</strong></span>
                  <span className="fav-copy">
                    <strong>{item.title}</strong>
                    <small className="mtpl-snippet">{plainPreview(item.body)}</small>
                  </span>
                  <span className="fav-count">{stampFromIso(item.publishAt)}</span>
                  <span className={`stype-status ${item.status === "active" ? "aktif" : "pasif"}`}>{item.status === "active" ? "Aktif" : "Pasif"}</span>
                  <Caret />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>}
    </div>
  );
}
