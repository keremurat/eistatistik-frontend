"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { MenuIcon } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoGuideStepsInitial, listGuideSteps } from "@/lib/api/siteContent";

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

export default function GuideStepsPage() {
  const state = useResource(() => listGuideSteps(), [], { demoInitial: demoGuideStepsInitial });
  const steps = useMemo(() => state.data?.items ?? [], [state.data]);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return steps;
    return steps.filter((step) => `${step.title} ${step.serviceCodes} ${step.target} ${step.type === "tour" ? "tur adımı" : "modal"}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [steps, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Rehber Adımları <span>{state.data?.total ?? steps.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/rehber-adimlari/ekle"><PlusIcon />Yeni adım</Link>
        </header>

        {!state.data ? <ResourceStatus state={state} label="Rehber adımları" /> : <section className="fav-card" aria-label="Rehber adımları listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Başlık, iş türü veya hedef ara" aria-label="Rehber adımlarında ara" />
          </label>

          {visible.length === 0 ? (
            <div className="fav-empty">
              <strong>{steps.length === 0 ? "Henüz rehber adımı eklenmedi" : "Eşleşen adım yok"}</strong>
              <p>{steps.length === 0 ? "Sipariş formundaki ilk yönlendirme adımını oluşturun." : "Aramayı değiştirin."}</p>
              {steps.length === 0 && <Link className="orders-create" href="/admin/rehber-adimlari/ekle">Yeni adım ekle</Link>}
            </div>
          ) : (
            <ul className="fav-list elist-rows">
              {visible.map((step) => (
                <li key={step.id}>
                  <Link href={`/admin/rehber-adimlari/${step.id}`}>
                    <span className="appt-day"><strong>{step.position}</strong></span>
                    <span className="fav-copy">
                      <strong>{step.title}</strong>
                      <small className="mtpl-snippet">{step.target || "Ekrana bağlı"} · {step.serviceCodes || "Tüm hizmetler"} · {step.images.length} görsel</small>
                    </span>
                    <span className="fav-count">{step.type === "tour" ? "Tur adımı" : "Modal"}</span>
                    <span className={`stype-status ${step.active ? "aktif" : "pasif"}`}>{step.active ? "Aktif" : "Pasif"}</span>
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
