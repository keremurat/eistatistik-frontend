"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { toKullanici } from "./data";
import { MenuIcon } from "../../components/MenuIcon";
import { demoUserList, listUsers } from "@/lib/api/users";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../components/ResourceStatus";

/** Liste tek istekte alınır; arama ekranda süzülür (kullanıcı sayısı sayfa başına sınırın altında). */
const LIST_QUERY = { perPage: 500 };

function Caret() {
  return (
    <MenuIcon name="chevronRight" size={16} />
  );
}

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("");
}

export default function KullaniciListesiPage() {
  return <AdminShell><UserListContent /></AdminShell>;
}

export function UserListContent({ basePath = "/admin/kullanici-yonetimi" }: { basePath?: string }) {
  const usersState = useResource(() => listUsers(LIST_QUERY), [], { demoInitial: () => demoUserList(LIST_QUERY) });
  const items = useMemo(() => (usersState.data?.items ?? []).map(user => toKullanici(user)), [usersState.data]);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return items;
    return items.filter((user) => `${user.adSoyad} ${user.eposta} ${user.gsm} ${user.id} ${user.rol}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [items, query]);

  return (
    <div className="fav-page">
      <header className="fav-head">
        <div>
          <h1>Kullanıcılar <span>{usersState.data?.total ?? items.length}</span></h1>
          
        </div>
      </header>

      <ResourceStatus state={usersState} label="Kullanıcılar" />
      {usersState.data && <section className="fav-card" aria-label="Kullanıcı listesi">
        <label className="fav-search">
          <MenuIcon name="search" size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ad, e-posta, GSM veya ID ara" aria-label="Kullanıcılarda ara" />
        </label>

        {visible.length === 0 ? (
          <div className="fav-empty">
            <strong>{items.length === 0 ? "Henüz kullanıcı yok" : "Eşleşen kullanıcı yok"}</strong>
            <p>{items.length === 0 ? "Liste boş." : "Aramayı değiştirin."}</p>
          </div>
        ) : (
          <ul className="fav-list elist-rows user-rows">
            {visible.map((user) => (
              <li key={user.id}>
                <Link href={`${basePath}/${user.id}`}>
                  <span className="fav-mark user-initials">{initials(user.adSoyad)}</span>
                  <span className="fav-copy">
                    <strong>{user.adSoyad}</strong>
                    <small className="mtpl-snippet">#{user.id} · {user.eposta} · {user.gsm}</small>
                  </span>
                  <span className="fav-count">{user.rol}</span>
                  <span className={`stype-status ${user.durum === "Aktif" ? "aktif" : "pasif"}`}>{user.durum}</span>
                  <Caret />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>}
    </div>
  );
}
