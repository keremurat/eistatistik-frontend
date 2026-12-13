"use client";

import { AdminShell } from "../admin/AdminShell";
import { TimeGreeting } from "../components/TimeGreeting";
import { DashAgenda, DashHead, DashStats, DashSummary, DashUpdates, DashWorkList, TaskPlanCard, toDashAgenda, toDashStats, toDashUpdates, toDashWork } from "../components/home/DashboardParts";
import { ResourceStatus } from "../components/ResourceStatus";
import { getDashboard, demoDashboard } from "@/lib/api/dashboard";
import { useResource } from "@/lib/api/useResource";
import { longDayLabel, nowFor, shortDayLabel } from "@/lib/api/dates";
import { hrefFor } from "@/lib/api/targets";

const VIEWER = "editor" as const;
const orders = hrefFor({ kind: "orders" }, VIEWER);
const tasks = hrefFor({ kind: "tasks" }, VIEWER);

export default function EditorPage() {
  const state = useResource(() => getDashboard(VIEWER), [], { demoInitial: () => demoDashboard(VIEWER) });
  const data = state.data;
  const plan = data?.taskPlan ?? { todo: 0, doing: 0, done: 0, urgentTodo: 0 };
  return (
    <AdminShell>
      <div className="cd-page cd-staff">
        {!data ? <ResourceStatus state={state} label="Anasayfa" /> : <>
        <DashHead date={longDayLabel(data.date)} title={<TimeGreeting name="Editör" />} summary={<DashSummary segments={data.summary} />} action={{ label: "Siparişler", href: orders, icon: "orders" }} />

        <DashStats label="Editör çalışma özeti" items={toDashStats(data.stats, VIEWER)} />

        <section className="cd-grid">
          <DashAgenda id="editor-today-title" badge={shortDayLabel(data.date)} items={toDashAgenda(data.agenda ?? [], VIEWER)} />
          <TaskPlanCard id="editor-plan-title" href={tasks} counts={{ todo: plan.todo, doing: plan.doing, done: plan.done }} note={`Bugün için ${plan.todo + plan.doing} açık görev bulunuyor.`} />
        </section>

        <DashWorkList id="editor-watch-title" title="Takip edilmesi gerekenler" link={{ label: "Tüm siparişler", href: orders }} items={toDashWork(data.workList ?? [], VIEWER)} />

        <DashUpdates id="editor-updates-title" items={toDashUpdates(data.updates, VIEWER, nowFor(VIEWER, "home"))} />
        </>}
      </div>
    </AdminShell>
  );
}
