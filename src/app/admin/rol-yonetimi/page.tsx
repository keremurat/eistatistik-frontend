"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { listRoles, type RoleRecord } from "@/lib/api/roles";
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

function Shield() {
  return (
    <MenuIcon name="role" size={18} />
  );
}

export default function RolYonetimiPage() {
  const pathname = usePathname();
  const basePath = pathname.startsWith("/editor") ? "/editor/rol-yonetimi" : "/admin/rol-yonetimi";
  const [roles, setRoles] = useState<RoleRecord[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    listRoles().then(setRoles).catch(() => setError("Roller yüklenemedi."));
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!roles || !needle) return roles ?? [];
    return roles.filter((role) => `${role.name} ${role.description} ${role.key}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [roles, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Rol Yönetimi <span>{roles?.length ?? 0}</span></h1>
            
          </div>
          <Link className="orders-create" href={`${basePath}/ekle`}><PlusIcon />Yeni rol</Link>
        </header>

        <section className="fav-card" aria-label="Rol listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rol adı veya açıklama ara" aria-label="Rollerde ara" />
          </label>

          {error ? (
            <div className="fav-empty"><strong>Roller yüklenemedi</strong><p>{error}</p></div>
          ) : roles === null ? (
            <div className="fav-empty"><strong>Roller yükleniyor</strong><p>Liste hazırlanıyor.</p></div>
          ) : visible.length === 0 ? (
            <div className="fav-empty">
              <strong>{roles.length === 0 ? "Henüz rol yok" : "Eşleşen rol yok"}</strong>
              <p>{roles.length === 0 ? "İlk rolü oluşturun." : "Aramayı değiştirin ya da yeni bir rol ekleyin."}</p>
            </div>
          ) : (
            <ul className="fav-list elist-rows">
              {visible.map((role) => (
                <li key={role.key}>
                  <Link href={`${basePath}/${role.key}`}>
                    <span className="fav-mark"><Shield /></span>
                    <span className="fav-copy">
                      <strong>{role.name}</strong>
                      <small className="mtpl-snippet">{role.description || "Açıklama yok"}</small>
                    </span>
                    <span className="fav-count">{role.permissions.length} yetki</span>
                    <span className={`stype-status ${role.assignable ? "aktif" : "pasif"}`}>{role.assignable ? "Atanır" : "Atanmaz"}</span>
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
