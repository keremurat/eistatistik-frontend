"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { ABONELIKLER, Abonelik, formatUcret } from "./data";
import { MenuIcon } from "../../components/MenuIcon";

function Caret() {
  return (
    <MenuIcon name="chevronRight" size={16} />
  );
}

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("");
}

function statusClass(status: Abonelik["durum"]) {
  if (status === "İptal") return "user-chip iptal";
  return `stype-status ${status === "Aktif" ? "aktif" : "pasif"}`;
}

export default function AboneliklerPage() {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return ABONELIKLER;
    return ABONELIKLER.filter((item) => `${item.musteri} ${item.durum} ${item.odeme}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Abonelikler <span>{ABONELIKLER.length}</span></h1>
            
          </div>
        </header>

        <section className="fav-card" aria-label="Abonelik listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Müşteri, durum veya ödemede ara" aria-label="Aboneliklerde ara" />
          </label>

          {visible.length === 0 ? (
            <div className="fav-empty">
              <strong>Abonelik bulunamadı.</strong>
              <p>Aramayı değiştirin.</p>
            </div>
          ) : (
            <ul className="fav-list elist-rows user-rows">
              {visible.map((item) => (
                <li key={item.id}>
                  <Link href={`/admin/abonelikler/${item.id}`}>
                    <span className="fav-mark user-initials">{initials(item.musteri)}</span>
                    <span className="fav-copy">
                      <strong>{item.musteri}</strong>
                      <small className="mtpl-snippet">{item.baslangic} – {item.bitis} · {item.odeme}</small>
                    </span>
                    <span className="fav-count">{formatUcret(item.ucret)}</span>
                    <span className={statusClass(item.durum)}>{item.durum}</span>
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
