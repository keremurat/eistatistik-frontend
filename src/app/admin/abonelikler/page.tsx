"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { MenuIcon } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoSubscriptionsInitial, formatFee, listSubscriptions, PAYMENT_STATUS_LABEL, SUBSCRIPTION_STATUS_LABEL, type SubscriptionStatus } from "@/lib/api/subscriptions";
import { dayFromIsoDay } from "@/lib/api/contentDates";

function Caret() {
  return (
    <MenuIcon name="chevronRight" size={16} />
  );
}

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("");
}

function statusClass(status: SubscriptionStatus) {
  if (status === "cancelled") return "user-chip iptal";
  return `stype-status ${status === "active" ? "aktif" : "pasif"}`;
}

export default function AboneliklerPage() {
  const state = useResource(() => listSubscriptions(), [], { demoInitial: demoSubscriptionsInitial });
  const rows = useMemo(() => state.data?.items ?? [], [state.data]);
  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return rows;
    return rows.filter((item) => `${item.customer.name} ${SUBSCRIPTION_STATUS_LABEL[item.status]} ${PAYMENT_STATUS_LABEL[item.paymentStatus]}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [rows, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Abonelikler <span>{state.data?.total ?? rows.length}</span></h1>
            
          </div>
        </header>

        {!state.data ? <ResourceStatus state={state} label="Abonelikler" /> : <section className="fav-card" aria-label="Abonelik listesi">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Müşteri, durum veya ödemede ara" aria-label="Aboneliklerde ara" />
          </label>

          {visible.length === 0 ? (
            <div className="fav-empty">
              <strong>Abonelik bulunamadı.</strong>
              <p>Aramayı değiştirin.</p>
            </div>
          ) : (
            <ul className="fav-list elist-rows user-rows">
              {visible.map((item) => (
                <li key={item.id}>
                  <Link href={`/admin/abonelikler/${item.id}`}>
                    <span className="fav-mark user-initials">{initials(item.customer.name)}</span>
                    <span className="fav-copy">
                      <strong>{item.customer.name}</strong>
                      <small className="mtpl-snippet">{dayFromIsoDay(item.startsOn)} – {dayFromIsoDay(item.endsOn)} · {PAYMENT_STATUS_LABEL[item.paymentStatus]}</small>
                    </span>
                    <span className="fav-count">{formatFee(item.fee)}</span>
                    <span className={statusClass(item.status)}>{SUBSCRIPTION_STATUS_LABEL[item.status]}</span>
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
