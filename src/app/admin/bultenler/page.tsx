"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { MenuIcon } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoNewslettersInitial, listNewsletters } from "@/lib/api/newsletters";
import { stampFromIso } from "@/lib/api/contentDates";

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
  const state = useResource(() => listNewsletters(), [], { demoInitial: () => demoNewslettersInitial() });
  const rows = useMemo(() => state.data?.items ?? [], [state.data]);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return rows;
    return rows.filter((item) => `${item.title} ${item.description}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [rows, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Bültenler <span>{state.data?.total ?? rows.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/bultenler/ekle"><PlusIcon />Yeni bülten</Link>
        </header>

        {!state.data ? <ResourceStatus state={state} label="Bültenler" /> : <section className="fav-card" aria-label="Bülten listesi">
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
                const stamp = stampFromIso(item.publishAt);
                const [day, month] = stamp.split(".");
                return (
                <li key={item.id}>
                  <Link href={`/admin/bultenler/${item.id}`}>
                    <span className="appt-day"><strong>{day}</strong><small>{MONTHS[Number(month)] ?? month}</small></span>
                    <span className="fav-copy">
                      <strong>{item.title}</strong>
                      <small className="mtpl-snippet">{stamp} · {item.contentCount} içerik</small>
                    </span>
                    <span className={`stype-status ${item.published ? "aktif" : "pasif"}`}>{item.published ? "Yayında" : "Taslak"}</span>
                    <Caret />
                  </Link>
                </li>
                );
              })}
            </ul>
          )}
        </section>}
      </div>
    </AdminShell>
  );
}
