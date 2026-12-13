"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { Icerik, readBultenler, readIcerikler } from "../bultenler/data";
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

const MONTHS = ["", "Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const KIND: Record<Icerik["tur"], string> = { video: "Video", dosya: "Dosya", metin: "Metin" };

export default function OzelIceriklerPage() {
  const [rows, setRows] = useState<Icerik[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setRows(readIcerikler());
      setNames(Object.fromEntries(readBultenler().map((item) => [item.id, item.baslik])));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return rows;
    return rows.filter((item) => `${item.baslik} ${item.aciklama} ${KIND[item.tur]} ${names[item.bultenId] ?? ""}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [rows, names, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>İçerikler <span>{rows.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/icerikler/ekle"><PlusIcon />Yeni içerik</Link>
        </header>

        <section className="fav-card" aria-label="İçerik listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Başlık, tür veya bültende ara" aria-label="İçeriklerde ara" />
          </label>

          {visible.length === 0 ? (
            <div className="fav-empty">
              <strong>{rows.length === 0 ? "Henüz içerik yok" : "Eşleşen içerik yok"}</strong>
              <p>{rows.length === 0 ? "Yeni bir içerik oluşturarak başlayın." : "Aramayı değiştirin."}</p>
            </div>
          ) : (
            <ul className="fav-list">
              {visible.map((item) => {
                const [day, month] = item.yayinTarihi.split(".");
                return (
                  <li key={item.id}>
                    <Link href={`/admin/icerikler/${item.id}`}>
                      <span className="appt-day"><strong>{day}</strong><small>{MONTHS[Number(month)] ?? month}</small></span>
                      <span className="fav-copy">
                        <strong>{item.baslik}</strong>
                        <small className="mtpl-snippet">{KIND[item.tur]} · {names[item.bultenId] || "Bülten seçilmedi"}</small>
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
