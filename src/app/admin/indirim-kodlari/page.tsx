"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { MenuIcon } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoDiscountCodesInitial, formatDiscountValue, listDiscountCodes } from "@/lib/api/discountCodes";
import { dayFromIsoDay } from "@/lib/api/contentDates";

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

function Tag() {
  return (
    <MenuIcon name="tag" size={18} />
  );
}

export default function IndirimKoduListesiPage() {
  const pathname = usePathname();
  const basePath = pathname.startsWith("/editor") ? "/editor/indirim-kodlari" : "/admin/indirim-kodlari";
  const state = useResource(() => listDiscountCodes(), [], { demoInitial: demoDiscountCodesInitial });
  const items = useMemo(() => state.data?.items ?? [], [state.data]);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return items;
    return items.filter((item) => `${item.code} ${item.description}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [items, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>İndirim Kodları <span>{state.data?.total ?? items.length}</span></h1>
            
          </div>
          <Link className="orders-create" href={`${basePath}/ekle`}><PlusIcon />Yeni kod</Link>
        </header>

        {!state.data ? <ResourceStatus state={state} label="İndirim kodları" /> : <section className="fav-card" aria-label="İndirim kodu listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kod veya açıklamada ara" aria-label="İndirim kodlarında ara" />
          </label>

          {visible.length === 0 ? (
            <div className="fav-empty">
              <strong>{items.length === 0 ? "Henüz indirim kodu yok" : "Eşleşen kod yok"}</strong>
              <p>{items.length === 0 ? "İlk kodu oluşturun." : "Aramayı değiştirin ya da yeni bir kod ekleyin."}</p>
            </div>
          ) : (
            <ul className="fav-list elist-rows">
              {visible.map((item) => {
                const amount = formatDiscountValue(item.discountType, Number(item.value));
                return (
                  <li key={item.id}>
                    <Link href={`${basePath}/${item.id}`}>
                      <span className="fav-mark"><Tag /></span>
                      <span className="fav-copy">
                        <strong>{item.code}</strong>
                        <small className="mtpl-snippet">{item.description || "Açıklama yok"} · {dayFromIsoDay(item.startsOn)} – {dayFromIsoDay(item.endsOn)}</small>
                      </span>
                      <span className="fav-count" title={amount}>{amount}</span>
                      <span className={`stype-status ${item.usedCount >= item.usageLimit ? "pasif" : "aktif"}`}>{item.usageLimit} / {item.usedCount}</span>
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
