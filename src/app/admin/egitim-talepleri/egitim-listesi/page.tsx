"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../../AdminShell";
import { SystemDropdown } from "../../../components/SystemDropdown";
import { toEgitim } from "./data";
import { demoAdminCourseList, listAdminCourses } from "@/lib/api/courseAdmin";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { MenuIcon } from "../../../components/MenuIcon";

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

function Book() {
  return (
    <MenuIcon name="book" size={18} />
  );
}

export default function EgitimListesiPage() {
  return <AdminShell><EducationListContent /></AdminShell>;
}

export function EducationListContent({ basePath = "/admin/egitim-talepleri/egitim-listesi" }: { basePath?: string }) {
  const state = useResource(() => listAdminCourses(), [], { demoInitial: demoAdminCourseList });
  const items = useMemo(() => (state.data ?? []).map(toEgitim), [state.data]);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [capacity, setCapacity] = useState("");
  const [flexible, setFlexible] = useState("");
  const [status, setStatus] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    const quotaNeedle = capacity.replace(/\s/g, "");
    return items.filter((item) => {
      if (needle && !`${item.adi} ${item.aciklama}`.toLocaleLowerCase("tr-TR").includes(needle)) return false;
      if (type && item.tur !== type) return false;
      if (quotaNeedle && !`${item.kota}/${item.katilan}`.includes(quotaNeedle)) return false;
      if (flexible && item.esnekKota !== flexible) return false;
      if (status && item.durum !== status) return false;
      return true;
    });
  }, [capacity, flexible, items, query, status, type]);

  return (
    <div className="fav-page">
      <header className="fav-head">
        <div>
          <h1>Eğitim Listesi <span>{items.length}</span></h1>
          
        </div>
        <Link className="orders-create" href={`${basePath}/ekle`}><PlusIcon />Yeni eğitim</Link>
      </header>

      <section className="fav-card" aria-label="Eğitim listesi">
        <label className="fav-search">
          <MenuIcon name="search" size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Eğitim adı veya açıklama ara" aria-label="Eğitimlerde ara" />
        </label>
        <div className="elist-filters">
          <SystemDropdown ariaLabel="Eğitim türü filtresi" placeholder="Tüm türler" value={type} onChange={setType} options={[{ value: "", label: "Tüm türler" }, { value: "Online", label: "Online" }, { value: "Offline", label: "Offline" }]} />
          <label>
            <span>Kota / katılan</span>
            <input value={capacity} onChange={(event) => setCapacity(event.target.value)} placeholder="30/2" aria-label="Kota ve katılan filtresi" />
          </label>
          <SystemDropdown ariaLabel="Esnek kota filtresi" placeholder="Tüm kota tipleri" value={flexible} onChange={setFlexible} options={[{ value: "", label: "Tüm kota tipleri" }, { value: "Esnek", label: "Esnek" }, { value: "Esnek Değil", label: "Esnek değil" }]} />
          <SystemDropdown ariaLabel="Durum filtresi" placeholder="Tüm durumlar" value={status} onChange={setStatus} options={[{ value: "", label: "Tüm durumlar" }, { value: "Aktif", label: "Aktif" }, { value: "Pasif", label: "Pasif" }]} />
        </div>

        <ResourceStatus state={state} label="Eğitimler" />
        {state.data === undefined ? null : visible.length === 0 ? (
          <div className="fav-empty">
            <strong>{items.length === 0 ? "Henüz eğitim yok" : "Eşleşen eğitim yok"}</strong>
            <p>{items.length === 0 ? "İlk eğitimi oluşturun." : "Aramayı ya da filtreyi değiştirin."}</p>
          </div>
        ) : (
          <ul className="fav-list elist-rows">
            {visible.map((item) => (
              <li key={item.id}>
                <Link href={`${basePath}/${item.id}`}>
                  <span className="fav-mark"><Book /></span>
                  <span className="fav-copy">
                    <strong>{item.adi}</strong>
                    <small className="mtpl-snippet">{item.aciklama} · {item.tur} · {item.katilan}/{item.kota} · {item.baslama}</small>
                  </span>
                  <span className="fav-count">{item.ucret.toLocaleString("tr-TR")} TL</span>
                  <span className={`stype-status ${item.durum === "Aktif" ? "aktif" : "pasif"}`}>{item.durum}</span>
                  <Caret />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
