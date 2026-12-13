"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { MenuIcon } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoNewsletterContentsInitial, listNewsletterContents, type NewsletterContentKind } from "@/lib/api/newsletters";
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

const MONTHS = ["", "Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const KIND: Record<NewsletterContentKind, string> = { video: "Video", file: "Dosya", text: "Metin" };

export default function OzelIceriklerPage() {
  const state = useResource(() => listNewsletterContents(), [], { demoInitial: () => demoNewsletterContentsInitial() });
  const rows = useMemo(() => state.data?.items ?? [], [state.data]);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return rows;
    return rows.filter((item) => `${item.title} ${item.description} ${KIND[item.kind]} ${item.newsletter?.title ?? ""}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [rows, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>İçerikler <span>{state.data?.total ?? rows.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/icerikler/ekle"><PlusIcon />Yeni içerik</Link>
        </header>

        {!state.data ? <ResourceStatus state={state} label="İçerikler" /> : <section className="fav-card" aria-label="İçerik listesi">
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
                const [day, month] = stampFromIso(item.publishAt).split(".");
                return (
                  <li key={item.id}>
                    <Link href={`/admin/icerikler/${item.id}`}>
                      <span className="appt-day"><strong>{day}</strong><small>{MONTHS[Number(month)] ?? month}</small></span>
                      <span className="fav-copy">
                        <strong>{item.title}</strong>
                        <small className="mtpl-snippet">{KIND[item.kind]} · {item.newsletter?.title || "Bülten seçilmedi"}</small>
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
