"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { templateSnippet } from "./messageTemplateData";
import { MenuIcon } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { demoMessageTemplateList, listMessageTemplates } from "@/lib/api/messageTemplates";
import { useResource } from "@/lib/api/useResource";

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

function Envelope() {
  return (
    <MenuIcon name="mail" size={18} />
  );
}

export default function MesajSablonlariPage() {
  const templatesState = useResource(() => listMessageTemplates(), [], { demoInitial: demoMessageTemplateList });
  const templates = useMemo(() => templatesState.data ?? [], [templatesState.data]);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return templates;
    return templates.filter((template) => `${template.title} ${template.body}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [query, templates]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Mesaj Şablonları <span>{templates.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/mesaj-sablonlari/ekle"><PlusIcon />Yeni şablon</Link>
        </header>

        <ResourceStatus state={templatesState} label="Mesaj şablonları" />
        {templatesState.data && <section className="fav-card" aria-label="Mesaj şablonları listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Başlık veya mesaj ara" aria-label="Mesaj şablonlarında ara" />
          </label>

          {visible.length === 0 ? (
            <div className="fav-empty">
              <strong>{templates.length === 0 ? "Henüz mesaj şablonu yok" : "Eşleşen şablon yok"}</strong>
              <p>{templates.length === 0 ? "İlk mesaj şablonunu oluşturun." : "Aramayı değiştirin ya da yeni bir şablon ekleyin."}</p>
            </div>
          ) : (
            <ul className="fav-list">
              {visible.map((template) => (
                <li key={template.id}>
                  <Link href={`/admin/mesaj-sablonlari/${template.id}`}>
                    <span className="fav-mark"><Envelope /></span>
                    <span className="fav-copy">
                      <strong>{template.title}</strong>
                      <small className="mtpl-snippet">{templateSnippet(template.body)}</small>
                    </span>
                    {/^\d+$/.test(template.id) && <span className="fav-count">#{template.id}</span>}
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
