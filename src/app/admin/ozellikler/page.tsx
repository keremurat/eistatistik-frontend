"use client";

import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { useToast } from "../../components/ToastProvider";
import { MenuIcon } from "../../components/MenuIcon";
import { ALL_FLAGS, FEATURE_ROLES, resetFeatureConfig, setFeatureRoles, useFeatureRoles, type FlagDefinition, type FeatureRole } from "@/lib/features";

// Özellik bayrakları (design.md §0.8): sistemdeki bütün özellikler ve menü öğeleri; her biri rol bazında açılır/kapanır.

function FlagRow({ flag }: { flag: FlagDefinition }) {
  const toast = useToast();
  const active = useFeatureRoles(flag.key).split(",").filter(Boolean) as FeatureRole[];

  function toggle(role: FeatureRole) {
    const next = active.includes(role) ? active.filter(item => item !== role) : [...active, role];
    const label = FEATURE_ROLES.find(item => item.key === role)?.label ?? role;
    setFeatureRoles(flag.key, next)
      .then(() => toast.success(`${flag.label}: ${label} için ${next.includes(role) ? "açıldı" : "kapatıldı"}.`))
      .catch((error: Error) => toast.error(error.message));
  }

  return <li className="feature-row">
    <div className="fav-copy">
      <strong>{flag.label}</strong>
      {flag.description && <small>{flag.description}</small>}
    </div>
    <div className="feature-roles">
      {FEATURE_ROLES.map(role => {
        const eligible = flag.eligible.includes(role.key);
        const locked = flag.locked.includes(role.key);
        const on = eligible && active.includes(role.key);
        if (!eligible) return <span key={role.key} className="feature-role feature-role-na" title={`${role.label} için bu öğe yok`}><span>{role.label}</span><i aria-hidden="true">—</i></span>;
        return <label key={role.key} className="feature-role" title={locked ? `${role.label} için her zaman açık` : undefined}>
          <span>{role.label}</span>
          <button type="button" role="switch" aria-checked={on} aria-label={`${flag.label} – ${role.label}`} disabled={locked} className={`role-switch${on ? " on" : ""}`} onClick={() => toggle(role.key)}><span /></button>
        </label>;
      })}
    </div>
  </li>;
}

export default function FeatureFlagsPage() {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const groups = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr");
    const map = new Map<string, FlagDefinition[]>();
    ALL_FLAGS.filter(flag => !needle || `${flag.label} ${flag.description ?? ""} ${flag.group}`.toLocaleLowerCase("tr").includes(needle))
      .forEach(flag => map.set(flag.group, [...(map.get(flag.group) ?? []), flag]));
    return Array.from(map.entries());
  }, [query]);

  function setGroup(flags: FlagDefinition[], open: boolean) {
    Promise.all(flags.map(flag => setFeatureRoles(flag.key, open ? flag.eligible : flag.locked)))
      .then(() => toast.success(open ? "Gruptaki bütün öğeler uygun rollerde açıldı." : "Gruptaki öğeler kapatıldı (kilitli olanlar hariç)."))
      .catch((error: Error) => toast.error(error.message));
  }

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div><h1>Özellik bayrakları <span>{ALL_FLAGS.length}</span></h1></div>
          <button type="button" className="cd-action cd-action-quiet" onClick={() => { resetFeatureConfig().then(() => toast.success("Bütün bayraklar varsayılana döndü.")).catch((error: Error) => toast.error(error.message)); }}><MenuIcon name="refresh" size={15} />Varsayılanlara dön</button>
        </header>

        <section className="fav-card feature-search-card" aria-label="Bayrak arama">
          <label className="fav-search"><MenuIcon name="search" size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Menü veya özellik ara (ör. Görüşmeler, Takvim, Fiyat)" aria-label="Bayraklarda ara" /></label>
        </section>

        {groups.map(([group, flags]) => <section className="fav-card feature-group" key={group} aria-label={group}>
          <header className="cd-card-head">
            <h2>{group} <span className="fav-count">{flags.length}</span></h2>
            <div className="feature-group-actions">
              <button type="button" className="cd-text-link" onClick={() => setGroup(flags, true)}>Hepsini aç</button>
              <button type="button" className="cd-text-link" onClick={() => setGroup(flags, false)}>Hepsini kapat</button>
            </div>
          </header>
          <ul className="fav-list feature-list">{flags.map(flag => <FlagRow key={flag.key} flag={flag} />)}</ul>
        </section>)}
        {groups.length === 0 && <section className="fav-card fav-empty"><strong>Eşleşen öğe yok</strong><p>Aramayı değiştirin.</p></section>}

        <p className="feature-note">Bir menü öğesinin görünmesi için hem bayrağının açık olması hem de rolün yetkisinin (Rol Yönetimi) bulunması gerekir.
          “—” o rolde bu öğenin bir ekranı olmadığını gösterir. Gerçek sistemde ayarın kalıcı ve herkes için geçerli olması backend tarafında sağlanmalıdır.</p>
      </div>
    </AdminShell>
  );
}
