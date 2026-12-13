"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { Sablon, readSablonlar } from "./data";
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

export default function AnalizSablonlariPage() {
  const [rows, setRows] = useState<Sablon[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => setRows(readSablonlar()));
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
            <h1>Şablonlar <span>{rows.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/analiz-sablonlari/ekle"><PlusIcon />Yeni şablon</Link>
        </header>

        <section className="fav-card" aria-label="Şablon listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Başlık veya açıklamada ara" aria-label="Şablonlarda ara" />
          </label>

          {visible.length === 0 ? (
            <div className="fav-empty">
              <strong>{rows.length === 0 ? "Henüz şablon eklenmemiş." : "Eşleşen şablon yok"}</strong>
              <p>{rows.length === 0 ? "Yeni bir şablon oluşturarak başlayın." : "Aramayı değiştirin."}</p>
            </div>
          ) : (
            <ul className="fav-list">
              {visible.map((item) => (
                <li key={item.id}>
                  <Link href={`/admin/analiz-sablonlari/${item.id}`}>
                    <span className="fav-mark">{item.sira}</span>
                    <span className="fav-copy">
                      <strong>{item.baslik}</strong>
                      <small className="mtpl-snippet">{[item.videoUrl ? "Video" : "", item.dosya ? "Dosya" : ""].filter(Boolean).join(" · ") || "Kaynak yok"}</small>
                    </span>
                    <span className={`stype-status ${item.yayinda ? "aktif" : "pasif"}`}>{item.yayinda ? "Yayında" : "Taslak"}</span>
                    <Caret />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
