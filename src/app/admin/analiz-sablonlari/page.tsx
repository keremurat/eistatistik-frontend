"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { MenuIcon } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoAnalysisTemplatesInitial, listAnalysisTemplates } from "@/lib/api/analysisTemplates";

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
  const state = useResource(() => listAnalysisTemplates(), [], { demoInitial: () => demoAnalysisTemplatesInitial() });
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
            <h1>Şablonlar <span>{state.data?.total ?? rows.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/analiz-sablonlari/ekle"><PlusIcon />Yeni şablon</Link>
        </header>

        {!state.data ? <ResourceStatus state={state} label="Şablonlar" /> : <section className="fav-card" aria-label="Şablon listesi">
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
                    <span className="fav-mark">{item.position}</span>
                    <span className="fav-copy">
                      <strong>{item.title}</strong>
                      <small className="mtpl-snippet">{[item.videoUrl ? "Video" : "", item.file ? "Dosya" : ""].filter(Boolean).join(" · ") || "Kaynak yok"}</small>
                    </span>
                    <span className={`stype-status ${item.published ? "aktif" : "pasif"}`}>{item.published ? "Yayında" : "Taslak"}</span>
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
