"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { Duyuru, readAnnouncements } from "./data";
import { MenuIcon } from "../../components/MenuIcon";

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
  const [rows, setRows] = useState<Duyuru[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => setRows(readAnnouncements().sort((a, b) => b.id - a.id)));
    return () => cancelAnimationFrame(frame);
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return rows;
    return rows.filter((item) => `${item.baslik} ${plainPreview(item.icerik)}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [rows, query]);

  return (
    <div className="fav-page">
      <header className="fav-head">
        <div>
          <h1>Duyurular <span>{rows.length}</span></h1>
          
        </div>
        <Link className="orders-create" href={`${basePath}/ekle`}><PlusIcon />Duyuru ekle</Link>
      </header>

      <section className="fav-card" aria-label="Duyuru listesi">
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
                    <strong>{item.baslik}</strong>
                    <small className="mtpl-snippet">{plainPreview(item.icerik)}</small>
                  </span>
                  <span className="fav-count">{item.yayinTarihi}</span>
                  <span className={`stype-status ${item.durum === "Aktif" ? "aktif" : "pasif"}`}>{item.durum}</span>
                  <Caret />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
