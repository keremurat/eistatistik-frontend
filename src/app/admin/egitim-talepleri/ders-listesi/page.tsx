"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "../../AdminShell";
import { Ders, readLessons } from "./data";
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

function Play() {
  return (
    <MenuIcon name="play" size={18} />
  );
}

export default function DersListesiPage() {
  const pathname = usePathname();
  const basePath = pathname.startsWith("/editor") ? "/editor/egitim-talepleri/ders-listesi" : "/admin/egitim-talepleri/ders-listesi";
  const [items, setItems] = useState<Ders[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => setItems(readLessons()));
    return () => cancelAnimationFrame(frame);
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return items;
    return items.filter((item) => `${item.adi} ${item.aciklama} ${item.modul}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [items, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Ders Listesi <span>{items.length}</span></h1>
            
          </div>
          <Link className="orders-create" href={`${basePath}/ekle`}><PlusIcon />Yeni ders</Link>
        </header>

        <section className="fav-card" aria-label="Ders listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ders adı, açıklama veya modül ara" aria-label="Derslerde ara" />
          </label>

          {visible.length === 0 ? (
            <div className="fav-empty">
              <strong>{items.length === 0 ? "Henüz ders yok" : "Eşleşen ders yok"}</strong>
              <p>{items.length === 0 ? "İlk dersi oluşturun." : "Aramayı değiştirin ya da yeni bir ders ekleyin."}</p>
            </div>
          ) : (
            <ul className="fav-list">
              {visible.map((item) => (
                <li key={item.id}>
                  <Link href={`${basePath}/${item.id}`}>
                    <span className="fav-mark"><Play /></span>
                    <span className="fav-copy">
                      <strong>{item.adi}</strong>
                      <small className="mtpl-snippet">{item.aciklama || item.modul || "Modül seçilmedi"}</small>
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
