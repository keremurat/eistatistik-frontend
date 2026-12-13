"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { AdminShell } from "../../AdminShell";
import { moduleBasePath, toModul } from "./data";
import { listAdminModules, demoAdminModuleList } from "@/lib/api/courseAdmin";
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

function Stack() {
  return (
    <MenuIcon name="archive" size={18} />
  );
}

export default function ModulListesiPage() {
  const pathname = usePathname();
  const basePath = moduleBasePath(pathname);
  const state = useResource(() => listAdminModules(), [], { demoInitial: demoAdminModuleList });
  const items = useMemo(() => (state.data ?? []).map(toModul), [state.data]);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return items;
    return items.filter((item) => `${item.adi} ${item.url} ${item.aciklama}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [items, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Modül Listesi <span>{items.length}</span></h1>
            
          </div>
          <Link className="orders-create" href={`${basePath}/ekle`}><PlusIcon />Yeni modül</Link>
        </header>

        <section className="fav-card" aria-label="Modül listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Modül adı, adres veya açıklama ara" aria-label="Modüllerde ara" />
          </label>

          <ResourceStatus state={state} label="Modüller" />
          {state.data === undefined ? null : visible.length === 0 ? (
            <div className="fav-empty">
              <strong>{items.length === 0 ? "Henüz modül yok" : "Eşleşen modül yok"}</strong>
              <p>{items.length === 0 ? "İlk modülü oluşturun." : "Aramayı değiştirin ya da yeni bir modül ekleyin."}</p>
            </div>
          ) : (
            <ul className="fav-list">
              {visible.map((item) => (
                <li key={item.id}>
                  <Link href={`${basePath}/${item.id}`}>
                    <span className="fav-mark"><Stack /></span>
                    <span className="fav-copy">
                      <strong>{item.adi}</strong>
                      <small className="mtpl-snippet">{item.aciklama || item.url || "Açıklama yok"}</small>
                    </span>
                    <span className="fav-count">#{item.id}</span>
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
