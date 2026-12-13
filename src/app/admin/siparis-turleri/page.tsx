"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { MenuIcon } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoServiceTypesInitial, listServiceTypes } from "@/lib/api/serviceTypes";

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

export default function SiparisTurleriPage() {
  const state = useResource(() => listServiceTypes(), [], { demoInitial: demoServiceTypesInitial });
  const serviceTypes = useMemo(() => state.data?.items ?? [], [state.data]);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return serviceTypes;
    return serviceTypes.filter((type) => `${type.code} ${type.title} ${type.description}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [query, serviceTypes]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Sipariş Türleri <span>{state.data?.total ?? serviceTypes.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/siparis-turleri/ekle"><PlusIcon />Yeni sipariş türü</Link>
        </header>

        {!state.data ? <ResourceStatus state={state} label="Sipariş türleri" /> : <section className="fav-card" aria-label="Sipariş türleri listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kod, başlık veya açıklama ara" aria-label="Sipariş türlerinde ara" />
          </label>

          {visible.length === 0 ? (
            <div className="fav-empty">
              <strong>{serviceTypes.length === 0 ? "Henüz sipariş türü yok" : "Eşleşen tür yok"}</strong>
              <p>{serviceTypes.length === 0 ? "İlk sipariş türünü oluşturun." : "Aramayı değiştirin ya da yeni bir tür ekleyin."}</p>
            </div>
          ) : (
            <ul className="fav-list">
              {visible.map((type) => (
                <li key={type.id}>
                  <Link href={`/admin/siparis-turleri/${type.id}`}>
                    <span className={`stype-code${type.status === "passive" ? " quiet" : ""}`}>{type.code}</span>
                    <span className="fav-copy">
                      <strong>{type.title}</strong>
                      <small>{type.description || `Sıra ${type.order}`}</small>
                    </span>
                    <span className={`stype-status ${type.status === "active" ? "aktif" : "pasif"}`}>{type.status === "active" ? "Aktif" : "Pasif"}</span>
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
