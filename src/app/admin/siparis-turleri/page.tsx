"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { readServiceTypes, ServiceType } from "./serviceTypeData";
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

export default function SiparisTurleriPage() {
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => setServiceTypes(readServiceTypes()));
    return () => cancelAnimationFrame(frame);
  }, []);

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
            <h1>Sipariş Türleri <span>{serviceTypes.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/siparis-turleri/ekle"><PlusIcon />Yeni sipariş türü</Link>
        </header>

        <section className="fav-card" aria-label="Sipariş türleri listesi">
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
                    <span className={`stype-code${type.status === "pasif" ? " quiet" : ""}`}>{type.code}</span>
                    <span className="fav-copy">
                      <strong>{type.title}</strong>
                      <small>{type.description || `Sıra ${type.order}`}</small>
                    </span>
                    <span className={`stype-status ${type.status}`}>{type.status === "aktif" ? "Aktif" : "Pasif"}</span>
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
