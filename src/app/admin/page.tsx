"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminShell, useDataHidden } from "./AdminShell";
import { TimeGreeting } from "../components/TimeGreeting";
import { DashHead, DashStats, DashSummary, DashUpdates, TaskPlanCard, toDashStats, toDashUpdates } from "../components/home/DashboardParts";
import { ResourceStatus } from "../components/ResourceStatus";
import { getDashboard, demoDashboard, type OrderBoardGroup } from "@/lib/api/dashboard";
import { useResource } from "@/lib/api/useResource";
import { longDayLabel, nowFor } from "@/lib/api/dates";
import { hrefFor } from "@/lib/api/targets";

const VIEWER = "admin" as const;

export default function AdminHomePage() {
  return <AdminShell><AnalysisHome /></AdminShell>;
}

function AnalysisHome() {
  const hidden = useDataHidden();
  const state = useResource(() => getDashboard(VIEWER), [], { demoInitial: () => demoDashboard(VIEWER) });
  const data = state.data;
  if (!data) return <div className="cd-page cd-staff admin-home"><ResourceStatus state={state} label="Anasayfa" /></div>;
  const plan = data.taskPlan ?? { todo: 0, doing: 0, done: 0, urgentTodo: 0 };

  return (
    <div className="cd-page cd-staff admin-home">
      <DashHead date={longDayLabel(data.date)} title={<TimeGreeting name="Kerem" />} summary={hidden ? "Veriler gizlendi." : <DashSummary segments={data.summary} />} action={{ label: "Siparişler", href: hrefFor({ kind: "orders" }, VIEWER), icon: "orders" }} />
      <DashStats label="Günün özeti" items={toDashStats(data.stats, VIEWER).map((item) => ({ ...item, value: hidden ? "•••" : item.value }))} />

      <section className="cd-grid">
        {hidden ? <section className="fav-card"><p className="home-detail-empty">Veriler gizlendi.</p></section> : <DashUpdates id="admin-updates-title" items={toDashUpdates(data.updates, VIEWER, nowFor(VIEWER, "home"))} />}
        <TaskPlanCard id="admin-plan-title" href={hrefFor({ kind: "tasks" }, VIEWER)} counts={hidden ? { todo: 0, doing: 0, done: 0 } : { todo: plan.todo, doing: plan.doing, done: plan.done }} note={hidden ? "Veriler gizlendi." : `${plan.todo} görevin ${plan.urgentTodo} tanesi acil.`} />
      </section>

      {data.orderBoard && data.orderBoard.length > 0 && <StatBoard hidden={hidden} statGroups={data.orderBoard} />}
    </div>
  );
}

function StatBoard({ hidden, statGroups }: { hidden: boolean; statGroups: OrderBoardGroup[] }) {
  const [selected, setSelected] = useState(statGroups[0].id);
  const group = statGroups.find((item) => item.id === selected) ?? statGroups[0];
  const urgentCount = group.items.filter((item) => item.urgent).length;

  return (
    <section className="home-band" aria-label="Sipariş istatistikleri">
      <div className="home-band-title">
        <h2>Sipariş istatistikleri</h2>
        <span>{hidden ? "•••" : statGroups.reduce((sum, item) => sum + item.items.length, 0)} kayıt</span>
      </div>
      <div className="home-stat-grid" role="tablist">
        {statGroups.map((item) => {
          const late = item.id === "late";
          const warn = item.items.some((row) => row.urgent);
          const quiet = item.items.length === 0;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === selected}
              className={[item.id === selected ? "active" : "", late ? "late" : warn ? "warn" : "", quiet ? "quiet" : ""].filter(Boolean).join(" ")}
              onClick={() => setSelected(item.id)}
            >
              <span>{item.label}</span>
              <b>
                {hidden ? "•" : item.items.length}
                {(warn || late) && !hidden && <WarnIcon label={late ? "Teslim tarihi geçmiş" : "Teslim tarihi yakın"} />}
              </b>
              <small>{item.hint}</small>
            </button>
          );
        })}
      </div>
      <article className="analytics-card home-sheet" role="tabpanel">
        <header>
          <div>
            <p className="eyebrow">{group.hint}</p>
            <h2>{group.label}</h2>
          </div>
          <Link href={hrefFor(group.listTarget, VIEWER)}>Listeye git</Link>
        </header>
        {hidden ? <p className="home-detail-empty">Veriler gizlendi.</p> : group.items.length === 0 ? (
          <p className="home-detail-empty">Bu başlıkta bekleyen kayıt yok.</p>
        ) : (
          <ul>
            {urgentCount > 0 && <li className="home-sheet-note">{urgentCount} kaydın teslimi bugün ya da geçmiş.</li>}
            {group.items.map((item) => (
              <li key={item.code}>
                <Link href={hrefFor({ kind: "order", code: item.code, section: group.section }, VIEWER)}>
                  <b>{item.title}</b>
                  <small>{item.code} · {item.who}</small>
                </Link>
                <em>{item.when}{item.urgent && <WarnIcon label="Teslim tarihi yakın" />}</em>
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  );
}

function WarnIcon({ label }: { label: string }) {
  return (
    <svg className="home-warn" viewBox="0 0 24 24" aria-label={label} role="img">
      <path fill="currentColor" d="M12 3.2 1.8 20.2a1.2 1.2 0 0 0 1.04 1.8h18.32a1.2 1.2 0 0 0 1.04-1.8L12 3.2Zm0 6.1a1 1 0 0 1 1 1v4.2a1 1 0 1 1-2 0v-4.2a1 1 0 0 1 1-1Zm0 9.15a1.15 1.15 0 1 1 0-2.3 1.15 1.15 0 0 1 0 2.3Z" />
    </svg>
  );
}
