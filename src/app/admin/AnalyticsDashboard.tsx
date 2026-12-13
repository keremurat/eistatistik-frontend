"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useDataHidden } from "./AdminShell";
import { AreaChart, BarChart, HorizontalBars } from "./charts";
import { SystemDropdown } from "../components/SystemDropdown";
import { ResourceStatus } from "../components/ResourceStatus";
import { getAnalytics, getAnalyticsFilters, demoAnalytics, demoFilters, type AnalyticsPeriod, type AnalyticsQuery } from "@/lib/api/analytics";
import { useResource } from "@/lib/api/useResource";

type Period = AnalyticsPeriod;
type IconName = "archive" | "arrow" | "clock" | "file" | "money" | "orders" | "pending" | "transfer" | "user";

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    archive: <><path d="M4 7h16v13H4z" /><path d="M3 3h18v4H3zM9 12h6" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h5M9 13h6M9 17h5" /></>,
    money: <><path d="M3 6h18v12H3z" /><path d="M7 12h.01M17 12h.01" /><circle cx="12" cy="12" r="2.5" /></>,
    orders: <><rect x="8" y="3" width="8" height="4" rx="1" /><path d="M9 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3M9 12h6M9 16h4" /></>,
    pending: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 17h.01" /></>,
    transfer: <><path d="M4 7h16M6 3h12l2 4H4zM6 11v7M10 11v7M14 11v7M18 11v7M3 21h18" /></>,
    user: <><circle cx="12" cy="8" r="3" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const ALL = "Tümü";
const MONTHS_SHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

/** "2025-09" → "Eyl 25"; yalnız ilk ay ve ocak yıl taşır. */
const monthLabel = (month: string, index: number) => {
  const [year, value] = month.split("-").map(Number);
  return `${MONTHS_SHORT[value - 1]}${index === 0 || value === 1 ? ` ${String(year).slice(2)}` : ""}`;
};

/** "23.07.2026" (Türkiye saati). */
const shortDate = (iso: string) => new Date(iso).toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Istanbul" });

const fmt = (value: number) => new Intl.NumberFormat("tr-TR").format(Math.max(0, Math.round(value)));

export function AdminAnalyticsSection() {
  const hidden = useDataHidden();
  const [period, setPeriod] = useState<Period>("all");
  const [analyst, setAnalyst] = useState(ALL);
  const [service, setService] = useState(ALL);
  const filtersState = useResource(() => getAnalyticsFilters(), [], { demoInitial: demoFilters });
  const filters = filtersState.data ?? { analysts: [], services: [] };
  const query: AnalyticsQuery = { period, analystId: analyst === ALL ? undefined : Number(analyst), serviceType: service === ALL ? undefined : service };
  const state = useResource(() => getAnalytics(query), [period, analyst, service], { demoInitial: () => demoAnalytics(query) });
  const analystName = filters.analysts.find(item => String(item.id) === analyst)?.name;
  const serviceLabel = filters.services.find(item => item.key === service)?.label;

  const data = useMemo(() => {
    const result = state.data;
    if (!result) return null;
    return {
      ordersTotal: result.ordersTotal,
      monthlyOrders: result.monthly.map(item => item.orders),
      revenue: result.monthly.map(item => Number(item.revenue.amount)),
      monthLabels: result.monthly.map((item, index) => monthLabel(item.month, index)),
      periodRevenue: Number(result.revenue.amount),
      selectedOrders: result.recentOrders,
      performance: result.analystPerformance.map(item => ({ label: item.analyst.name, values: [item.total, item.delivered] })),
      result,
    };
  }, [state.data]);

  const mask = (value: string | number) => hidden ? "•••" : value;
  if (!data) return <div className="admin-analytics"><ResourceStatus state={state} label="Analitik veriler" /></div>;
  const { result, monthLabels } = data;
  const filteredPerformance = data.performance;
  const attention = [
    { label: "Teslim tarihi geçen", value: fmt(result.attention.overdue) },
    { label: "Teslimi yaklaşan", value: fmt(result.attention.dueSoon) },
    { label: "Ücretlendirme bekleyen", value: fmt(result.attention.pricingPending) },
    { label: "Zamanında teslim", value: `%${result.attention.onTimeRate.replace(".", ",")}` },
  ];
  const metrics = [
    { icon: "money" as IconName, value: `${fmt(data.periodRevenue)} TL`, label: "Dönem geliri", tone: "green", featured: true },
    { icon: "orders" as IconName, value: fmt(data.ordersTotal), label: "Toplam sipariş", tone: "navy" },
    { icon: "clock" as IconName, value: fmt(result.activeOrders), label: "Aktif sipariş", tone: "orange" },
    { icon: "pending" as IconName, value: fmt(result.pricingPending), label: "Ücretlendirme", tone: "violet" },
  ];

  return (
    <div className="admin-analytics">
      <section className="analytics-filter" aria-label="Dashboard filtreleri">
        <div className="analytics-periods" role="group" aria-label="Tarih aralığı">
          {(["all", "month", "year", "custom"] as Period[]).map(item => <button key={item} className={period === item ? "active" : ""} onClick={() => setPeriod(item)}>{item === "all" ? "Tüm zamanlar" : item === "month" ? "Bu ay" : item === "year" ? "Bu yıl" : "Özel filtre"}</button>)}
        </div>
        <div className="analytics-selects">
          <label><span>Analizör</span><SystemDropdown ariaLabel="Analizör filtresi" value={analyst} onChange={setAnalyst} options={[{ value: ALL, label: ALL }, ...filters.analysts.map(item => ({ value: String(item.id), label: item.name }))]} /></label>
          <label><span>Sipariş türü</span><SystemDropdown ariaLabel="Sipariş türü filtresi" value={service} onChange={setService} options={[{ value: ALL, label: ALL }, ...filters.services.map(item => ({ value: item.key, label: item.label }))]} /></label>
          <p><strong>{analystName ?? "Tüm analizörler"}</strong><span>{serviceLabel ?? "Tüm hizmetler"}</span></p>
        </div>
      </section>

      <section className="analytics-metrics dash-metrics" aria-label="Özet metrikler">
        {metrics.map(metric => <article key={metric.label} className={metric.featured ? "featured" : ""}><i className={metric.tone}><Icon name={metric.icon} /></i><div><strong>{mask(metric.value)}</strong><span>{metric.label}</span></div></article>)}
      </section>

      <section className="dash-hero">
        <article className="analytics-card analytics-orders-chart">
          <header>
            <div><p className="eyebrow">SİPARİŞ HACMİ</p><h2>Aylık sipariş sayısı</h2></div>
            <strong className="dash-figure">{mask(fmt(data.ordersTotal))}</strong>
          </header>
          <div className="analytics-chart-body"><BarChart values={hidden ? data.monthlyOrders.map(() => 0) : data.monthlyOrders} labels={monthLabels} /></div>
        </article>
        <article className="dash-focus">
          <div>
            <p className="eyebrow">BUGÜN</p>
            <h2>Bakılacaklar</h2>
          </div>
          <ul>
            {attention.map((item) => <li key={item.label}><span>{item.label}</span><strong>{mask(item.value)}</strong></li>)}
          </ul>
          <Link href="/admin/siparisler">Siparişlere git</Link>
        </article>
      </section>

      <section className="dash-split">
        <article className="analytics-card analytics-revenue">
          <header><div><p className="eyebrow">FİNANSAL AKIŞ</p><h2>Aylık gelir</h2></div><span>Ödemesi tamamlanan</span></header>
          <div className="analytics-area-wrap"><AreaChart values={hidden ? data.revenue.map(() => 0) : data.revenue} labels={monthLabels} height={210} valueFormatter={value => `${fmt(value)} TL`} /><div className="analytics-axis">{monthLabels.map((label, index) => <span key={label} style={{left:`${(index / (monthLabels.length - 1 || 1)) * 100}%`}}>{label}</span>)}</div></div>
        </article>
        <article className="analytics-card analytics-performance">
          <header><div><p className="eyebrow">EKİP</p><h2>Analizör performansı</h2></div></header>
          <div className="performance-legend"><span><i />Toplam sipariş</span><span><i />Teslim edilen</span></div>
          <HorizontalBars rows={hidden ? filteredPerformance.map(row => ({...row, values:[0,0]})) : filteredPerformance} />
        </article>
      </section>


      <article className="analytics-card analytics-latest"><header><div><p className="eyebrow">SON HAREKETLER</p><h2>Son siparişler</h2></div><Link href="/admin/siparisler">Tümünü görüntüle <Icon name="arrow" size={15} /></Link></header><div className="orders-table analytics-recent-orders"><div className="orders-table-head"><span>Sipariş</span><span>Müşteri</span><span>Hizmet</span><span>Durum</span><span>Tutar</span><span>İşlem</span></div>{hidden ? <div className="masked-cell">Veriler gizlendi</div> : data.selectedOrders.map(row => <article className="orders-row" key={row.code}><Link className="order-row-link" href="/admin/siparisler" aria-label={`${row.title} siparişini görüntüle`} /><div className="order-identity"><span className="order-file"><Icon name="file" /></span><span><strong>{row.title}</strong><small>{row.code} · {shortDate(row.createdAt)}</small></span></div><div className="order-identity"><span className="order-file"><Icon name="user" /></span><span><strong>{row.customerName}</strong><small>Müşteri hesabı</small></span></div><div className="analytics-order-service"><strong>{row.serviceLabel}</strong></div><div className="order-state"><span className={`state-dot ${row.statusGroup === "completed" ? "completed" : row.statusGroup === "action" ? "action" : ""}`} /><span><strong>{row.statusLabel}</strong></span></div><div className="analytics-order-price"><strong>{row.price ? `${fmt(Number(row.price.amount))} TL` : "-"}</strong></div><div className="order-actions"><Link href="/admin/siparisler" className="context-action">Detay <Icon name="arrow" size={15} /></Link></div></article>)}</div></article>
    </div>
  );
}
