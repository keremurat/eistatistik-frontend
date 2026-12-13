"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { MenuIcon } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoLandingServicesInitial, listLandingServices } from "@/lib/api/siteContent";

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

export default function HizmetlerPage() {
  const state = useResource(() => listLandingServices(), [], { demoInitial: demoLandingServicesInitial });
  const rows = useMemo(() => state.data?.items ?? [], [state.data]);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return rows;
    return rows.filter((item) => `${item.title} ${item.slug} ${item.summary}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [rows, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Hizmetler <span>{state.data?.total ?? rows.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/hizmetler/ekle"><PlusIcon />Yeni hizmet</Link>
        </header>

        {!state.data ? <ResourceStatus state={state} label="Hizmetler" /> : <section className="fav-card" aria-label="Hizmet listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Başlık, adres veya özette ara" aria-label="Hizmetlerde ara" />
          </label>

          {visible.length === 0 ? (
            <div className="fav-empty">
              <strong>{rows.length === 0 ? "Hizmet bulunamadı." : "Eşleşen hizmet yok"}</strong>
              <p>{rows.length === 0 ? "Yeni bir hizmet oluşturarak başlayın." : "Aramayı değiştirin."}</p>
            </div>
          ) : (
            <ul className="fav-list">
              {visible.map((item) => (
                <li key={item.id}>
                  <Link href={`/admin/hizmetler/${item.id}`}>
                    <span className="fav-mark">{item.position}</span>
                    <span className="fav-copy">
                      <strong>{item.title}</strong>
                      <small className="mtpl-snippet">/hizmetler/{item.slug}{item.videoUrl ? " · Video" : ""}</small>
                    </span>
                    <span className={`stype-status ${item.active ? "aktif" : "pasif"}`}>{item.active ? "Aktif" : "Pasif"}</span>
                    <Caret />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>}
      </div>
    </AdminShell>
  );
}
