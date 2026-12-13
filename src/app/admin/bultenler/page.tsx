"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { Bulten, readBultenler, readIcerikler } from "./data";
import { MenuIcon } from "../../components/MenuIcon";

function PlusIcon() {
  return (
    <MenuIcon name="plus" size={16} />
  );
}

const MONTHS = ["", "Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

function Caret() {
  return (
    <MenuIcon name="chevronRight" size={16} />
  );
}

export default function BultenlerPage() {
  const [rows, setRows] = useState<Bulten[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [query, setQuery] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setRows(readBultenler());
      const next: Record<string, number> = {};
      readIcerikler().forEach((item) => { next[item.bultenId] = (next[item.bultenId] ?? 0) + 1; });
      setCounts(next);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return rows;
    return rows.filter((item) => `${item.baslik} ${item.aciklama}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [rows, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Bültenler <span>{rows.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/bultenler/ekle"><PlusIcon />Yeni bülten</Link>
        </header>

        <section className="fav-card" aria-label="Bülten listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Başlık veya açıklamada ara" aria-label="Bültenlerde ara" />
          </label>

          {visible.length === 0 ? (
            <div className="fav-empty">
              <strong>{rows.length === 0 ? "Henüz bülten yok" : "Eşleşen bülten yok"}</strong>
              <p>{rows.length === 0 ? "Yeni bir bülten oluşturarak başlayın." : "Aramayı değiştirin."}</p>
            </div>
          ) : (
            <ul className="fav-list elist-rows">
              {visible.map((item) => {
                const [day, month] = item.yayinTarihi.split(".");
                return (
                <li key={item.id}>
                  <Link href={`/admin/bultenler/${item.id}`}>
                    <span className="appt-day"><strong>{day}</strong><small>{MONTHS[Number(month)] ?? month}</small></span>
                    <span className="fav-copy">
                      <strong>{item.baslik}</strong>
                      <small className="mtpl-snippet">{item.yayinTarihi} · {counts[item.id] ?? 0} içerik</small>
                    </span>
                    <span className={`stype-status ${item.yayinda ? "aktif" : "pasif"}`}>{item.yayinda ? "Yayında" : "Taslak"}</span>
                    <Caret />
                  </Link>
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
