"use client";

import { FormEvent, useState } from "react";
import { AdminShell } from "../AdminShell";
import { useToast } from "../../components/ToastProvider";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoSubscriptionPlanInitial, getSubscriptionPlan, updateSubscriptionPlan, type SubscriptionPlan } from "@/lib/api/subscriptions";

type Settings = { planAdi: string; aciklama: string; aylikUcret: string; satisAcik: boolean };

function toSettings(plan: SubscriptionPlan): Settings {
  return { planAdi: plan.name, aciklama: plan.description, aylikUcret: plan.monthlyFee ? String(Number(plan.monthlyFee.amount)) : "", satisAcik: plan.onSale };
}

const ICONS = {
  card: "card",
  chart: "chart",
} as const satisfies Record<string, MenuIconName>;

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

function Switch({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label="Aboneliği satışa aç" className={`role-switch${checked ? " on" : ""}`} onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}

function money(value: number) {
  return `${value.toLocaleString("tr-TR")} TL`;
}

export default function PlanAyarlariPage() {
  const state = useResource(() => getSubscriptionPlan(), [], { demoInitial: demoSubscriptionPlanInitial });
  if (!state.data) {
    return <AdminShell><div className="fav-page"><header className="fav-head"><div><h1>Plan Ayarları</h1></div></header><ResourceStatus state={state} label="Plan ayarları" /></div></AdminShell>;
  }
  return <PlanForm key={JSON.stringify(state.data)} plan={state.data} />;
}

function PlanForm({ plan }: { plan: SubscriptionPlan }) {
  const toast = useToast();
  const [values, setValues] = useState<Settings>(() => toSettings(plan));
  const [error, setError] = useState("");

  function set<K extends keyof Settings>(key: K, value: Settings[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values.planAdi.trim()) {
      setError("Plan adı boş bırakılamaz.");
      return;
    }
    const next = { ...values, planAdi: values.planAdi.trim(), aciklama: values.aciklama.trim() };
    const fee = Number(next.aylikUcret);
    try {
      await updateSubscriptionPlan({ name: next.planAdi, description: next.aciklama, monthlyFee: { amount: (Number.isFinite(fee) && fee > 0 ? fee : 0).toFixed(2), currency: "TRY" }, onSale: next.satisAcik });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Plan ayarları kaydedilemedi.");
      return;
    }
    setValues(next);
    toast.success("Plan ayarları kaydedildi.");
  }

  const fee = Number(values.aylikUcret);
  const amount = Number.isFinite(fee) && fee > 0 ? fee : 0;
  const subscribers = values.satisAcik ? plan.activeSubscriberCount : 0;
  const income = values.satisAcik ? subscribers * amount : 0;

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Plan Ayarları</h1>
            
          </div>
        </header>

        <form className="stype-layout" onSubmit={save}>
          <section className="fav-card stype-section">
            <header><span className="fav-mark"><Icon name="card" /></span><h2>Plan bilgileri</h2></header>
            <label className="stype-field">
              <span>Plan adı</span>
              <input value={values.planAdi} onChange={(event) => set("planAdi", event.target.value)} autoFocus />
            </label>
            <label className="stype-field">
              <span>Açıklama</span>
              <textarea value={values.aciklama} onChange={(event) => set("aciklama", event.target.value)} rows={4} />
            </label>
            <label className="stype-field">
              <span>Aylık ücret</span>
              <input value={values.aylikUcret} onChange={(event) => set("aylikUcret", event.target.value)} type="number" min="0" />
            </label>
            <div className="role-option">
              <span><strong>Aboneliği satışa aç</strong><small>Açıkken plan müşterilere satın alınabilir olur.</small></span>
              <Switch checked={values.satisAcik} onChange={(value) => set("satisAcik", value)} />
            </div>
          </section>

          <aside className="fav-card acct-summary" aria-label="Plan özeti">
            <header><span className="fav-mark"><Icon name="chart" /></span><h2>Plan özeti</h2></header>
            <span className={`stype-status ${values.satisAcik ? "aktif" : "pasif"}`}>{values.satisAcik ? "Aktif" : "Pasif"}</span>
            <p className="acct-figure">{money(income)}</p>
            <dl className="acct-rows">
              <div><dt>Plan</dt><dd className="wrap">{values.planAdi.trim() || "Plan adı"}</dd></div>
              <div><dt>Aylık ücret</dt><dd>{money(amount)}</dd></div>
              <div><dt>Satış</dt><dd>{values.satisAcik ? "Açık" : "Kapalı"}</dd></div>
              <div><dt>Aktif abone</dt><dd>{subscribers}</dd></div>
            </dl>
            <p className="llist-empty">{values.aciklama.trim() || "Aylık gelir, aktif abone sayısı ile aylık ücretin çarpımıdır."}</p>
            {error && <p className="acct-error" role="alert">{error}</p>}
            <button className="fav-save" type="submit">Kaydet</button>
          </aside>
        </form>
      </div>
    </AdminShell>
  );
}
