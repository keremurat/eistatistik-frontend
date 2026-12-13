"use client";

import { AssistantHeader } from "./AssistantHeader";
import { TimeGreeting } from "../components/TimeGreeting";
import { DashAgenda, DashHead, DashStats, DashSummary, DashUpdates, DashWorkList, TaskPlanCard, toDashAgenda, toDashStats, toDashUpdates, toDashWork } from "../components/home/DashboardParts";
import { ResourceStatus } from "../components/ResourceStatus";
import { getDashboard, demoDashboard } from "@/lib/api/dashboard";
import { useResource } from "@/lib/api/useResource";
import { longDayLabel, nowFor, shortDayLabel } from "@/lib/api/dates";
import { hrefFor } from "@/lib/api/targets";

const VIEWER = "asistan" as const;
const orders = hrefFor({ kind: "orders" }, VIEWER);

export default function AssistantHomePage() {
  const state = useResource(() => getDashboard(VIEWER), [], { demoInitial: () => demoDashboard(VIEWER) });
  const data = state.data;
  const plan = data?.taskPlan ?? { todo: 0, doing: 0, done: 0, urgentTodo: 0 };
  return (
    <div className="app-shell customer-shell">
      <a className="skip-link" href="#assistant-main">İçeriğe geç</a>
      <AssistantHeader />

      <main id="assistant-main" className="dashboard cd-page">
        {!data ? <ResourceStatus state={state} label="Anasayfa" /> : <>
        <DashHead date={longDayLabel(data.date)} title={<TimeGreeting name="Asistan" />} summary={<DashSummary segments={data.summary} />} action={{ label: "Siparişler", href: orders, icon: "orders" }} />

        <DashStats label="Asistan operasyon özeti" items={toDashStats(data.stats, VIEWER)} />

        <section className="cd-grid">
          <DashAgenda id="assistant-today-title" badge={shortDayLabel(data.date)} items={toDashAgenda(data.agenda ?? [], VIEWER)} />
          <TaskPlanCard id="assistant-plan-title" href={hrefFor({ kind: "tasks" }, VIEWER)} counts={{ todo: plan.todo, doing: plan.doing, done: plan.done }} note={`Bugün için ${plan.todo + plan.doing} açık görev bulunuyor.`} />
        </section>

        <DashWorkList id="assistant-watch-title" title="Takip edilmesi gerekenler" link={{ label: "Tüm siparişler", href: orders }} items={toDashWork(data.workList ?? [], VIEWER)} />

        <DashUpdates id="assistant-updates-title" items={toDashUpdates(data.updates, VIEWER, nowFor(VIEWER, "home"))} />
        </>}
      </main>
    </div>
  );
}
