"use client";

import Link from "next/link";
import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import { useFeature } from "@/lib/features";
import type { AccountRole } from "@/lib/api/auth";
import type { DashboardAgendaItem, DashboardStat, DashboardStatKey, DashboardUpdate, DashboardWorkItem, TextSegment } from "@/lib/api/dashboard";
import type { NotificationKind } from "@/lib/api/notifications";
import { hrefFor } from "@/lib/api/targets";
import { relativeTime } from "@/lib/api/dates";
import { MenuIcon, type MenuIconName } from "../MenuIcon";

/** Fiyatla ilgili satırlar (`price: true`) yalnızca `price_visibility` bayrağı açık rollerde gösterilir (design.md §0.8). */
function usePriceFilter<T extends { price?: boolean }>(items: T[]): T[] {
  const priceVisible = useFeature("price_visibility");
  return priceVisible ? items : items.filter(item => !item.price);
}

// Rol anasayfalarının ortak parçaları (design.md §7.6.2.2 "Rol anasayfaları"). Müşteri anasayfasında kurulan
// `cd-*` dili; her rol yalnızca kendi verisini ve bağlantılarını verir. Her kart ve satır, ilgili listenin
// doğru sekmesine (`?tab=`) ya da ilgili siparişin doğru bölümüne (`?section=`) doğrudan gider.

export type DashIconName = "arrow" | "bell" | "book" | "calendar" | "card" | "check" | "chevron" | "clock" | "file" | "message" | "orders" | "plus" | "tasks" | "upload" | "users" | "video";

const dashToMenu: Record<DashIconName, MenuIconName> = { arrow: "arrowRight", chevron: "chevronRight", bell: "bell", book: "book", calendar: "calendar", card: "card", check: "check", clock: "clock", file: "file", message: "message", orders: "orders", plus: "plus", tasks: "tasks", upload: "upload", users: "users", video: "video" };

/** Anasayfa parçalarının ikonu: kabuğun tek ikon setinden (`MenuIcon`, design.md §2.1). */
export function DashIcon({ name, size = 20 }: { name: DashIconName; size?: number }) {
  return <MenuIcon name={dashToMenu[name]} size={size} />;
}

export type DashTone = "blue" | "amber" | "green" | "red" | "neutral";
const toneColor: Record<DashTone, string> = { blue: "#1775a9", amber: "#b66d2e", green: "#287a55", red: "#c85a51", neutral: "#526b7e" };

/** Sade başlık: gri tarih, selamlama, tek cümle özet, sağda birincil aksiyon. */
export function DashHead({ date, title, summary, action }: { date: string; title: ReactNode; summary: ReactNode; action?: { label: string; href: string; icon?: DashIconName } }) {
  return <header className="fav-head cd-head">
    <div>
      <p className="cd-date">{date}</p>
      <h1>{title}</h1>
      <p>{summary}</p>
    </div>
    {action && <Link className="orders-create" href={action.href}>{action.icon && <DashIcon name={action.icon} size={18} />}{action.label}</Link>}
  </header>;
}

export type DashStat = { value: string; label: string; href: string; icon: DashIconName; tone?: DashTone };

/** Özet kartları: her kart ilgili listenin ilgili sekmesini açar. */
export function DashStats({ items, label }: { items: DashStat[]; label: string }) {
  return <section className={`cd-stats${items.length === 4 ? " cd-stats-4" : ""}`} aria-label={label}>
    {items.map(item => <Link key={item.label} className="fav-card cd-stat" href={item.href} style={item.tone && item.tone !== "blue" ? { "--fav": toneColor[item.tone] } as CSSProperties : undefined}>
      <span className="fav-mark"><DashIcon name={item.icon} size={19} /></span>
      <span><strong>{item.value}</strong><small>{item.label}</small></span>
      <DashIcon name="chevron" size={16} />
    </Link>)}
  </section>;
}

export type DashAgendaItem = { price?: boolean; time: string; sub: string; tone: DashTone; type: string; title: string; copy: string; meta?: string[]; action: string; href: string; primary?: boolean };

/** "Bugün" akışı: saat kolonu, sol renk çizgili gövde, tür çipi ve doğrudan aksiyon. */
export function DashAgenda({ id, title = "Bugün", badge, items: allItems }: { id: string; title?: string; badge: string; items: DashAgendaItem[] }) {
  const items = usePriceFilter(allItems);
  return <section className="fav-card cd-today" aria-labelledby={id}>
    <header className="cd-card-head"><h2 id={id}>{title}</h2><span className="fav-count">{badge}</span></header>
    <ol className="cd-agenda">
      {items.map(item => <li key={item.title} className={`cd-tone-${item.tone}`}>
        <div className="cd-agenda-time"><strong>{item.time}</strong><small>{item.sub}</small></div>
        <div className="cd-agenda-body">
          <span className="cd-chip">{item.type}</span>
          <h3>{item.title}</h3>
          <p>{item.copy}</p>
          {item.meta && item.meta.length > 0 && <div className="cd-agenda-meta">{item.meta.map(meta => <span key={meta}>{meta}</span>)}</div>}
        </div>
        <Link className={item.primary ? "orders-create cd-action" : "cd-action cd-action-quiet"} href={item.href}>{item.action} <DashIcon name="arrow" size={15} /></Link>
      </li>)}
    </ol>
  </section>;
}

export type DashWorkItem = { price?: boolean; code: string; name: string; status: string; tone: DashTone; next: string; progress?: number; href: string; icon?: DashIconName };

/** İş / sipariş satırları: kimlik, durum çipi + sonraki adım, ilerleme. */
export function DashWorkList({ id, title, link, items: allItems }: { id: string; title: string; link?: { label: string; href: string }; items: DashWorkItem[] }) {
  const items = usePriceFilter(allItems);
  return <section className="fav-card cd-analyses" aria-labelledby={id}>
    <header className="cd-card-head"><h2 id={id}>{title}</h2>{link && <Link className="cd-text-link" href={link.href}>{link.label} <DashIcon name="arrow" size={15} /></Link>}</header>
    <ul className="fav-list cd-analysis-list">
      {items.map(item => <li key={item.code + item.name}>
        <Link href={item.href}>
          <span className="fav-mark"><DashIcon name={item.icon ?? "orders"} size={18} /></span>
          <span className="fav-copy"><strong>{item.name}</strong><small>{item.code}</small></span>
          <span className={`cd-status cd-tone-${item.tone}`}><span className="cd-chip">{item.status}</span><small>{item.next}</small></span>
          {item.progress === undefined
            ? <span className="cd-progress" aria-hidden="true" />
            : <span className="cd-progress" aria-label={`İlerleme %${item.progress}`}><i><u style={{ width: `${item.progress}%` }} /></i><small>%{item.progress}</small></span>}
          <DashIcon name="chevron" size={16} />
        </Link>
      </li>)}
    </ul>
  </section>;
}

export type DashUpdate = { price?: boolean; id: string; icon: DashIconName; title: string; code?: string; context: string; when: string; href: string; unread?: boolean };

/**
 * Son güncellemeler: önce ne olduğu, altında ilgili sipariş numarası ve bağlam. Satır, olayın gerçekleştiği yere
 * (ör. siparişin dosyalar ya da yazışma bölümüne) doğrudan gider.
 */
export function DashUpdates({ id = "cd-updates-title", items: allItems, className = "" }: { id?: string; items: DashUpdate[]; className?: string }) {
  const items = usePriceFilter(allItems);
  const [readAll, setReadAll] = useState(false);
  const unread = readAll ? 0 : items.filter(item => item.unread).length;
  return <section className={`fav-card cd-updates ${className}`.trim()} aria-labelledby={id}>
    <header className="cd-card-head">
      <h2 id={id}>Son güncellemeler</h2>
      {unread > 0 ? <button type="button" className="cd-text-link" onClick={() => setReadAll(true)}>Tümünü okundu işaretle</button> : <span className="fav-count">Hepsi okundu</span>}
    </header>
    <ul className="fav-list">
      {items.map(item => <li key={item.id} className={item.unread && !readAll ? "cd-unread" : undefined}>
        <Link href={item.href}>
          <span className="fav-mark"><DashIcon name={item.icon} size={17} /></span>
          <span className="fav-copy">
            <strong>{item.title}</strong>
            <small>{item.code && <b className="cd-code">{item.code}</b>}{item.context} · {item.when}</small>
          </span>
          <DashIcon name="chevron" size={16} />
        </Link>
      </li>)}
    </ul>
  </section>;
}

/** İş planı özeti (asistan/editör/yönetici): görev durumlarının sayısı ve tamamlanma oranı; satırlar görev panosuna gider. */
export function TaskPlanCard({ id, href, counts, note }: { id: string; href: string; counts: { todo: number; doing: number; done: number }; note: string }) {
  const total = counts.todo + counts.doing + counts.done;
  const ratio = total ? Math.round((counts.done / total) * 100) : 0;
  const rows: { label: string; value: number; tone: DashTone; icon: DashIconName }[] = [
    { label: "Yapılacak", value: counts.todo, tone: "amber", icon: "clock" },
    { label: "Yapılıyor", value: counts.doing, tone: "blue", icon: "tasks" },
    { label: "Tamamlandı", value: counts.done, tone: "green", icon: "check" },
  ];
  return <section className="fav-card cd-plan" aria-labelledby={id}>
    <header className="cd-card-head"><h2 id={id}>İş planı</h2><Link className="cd-text-link" href={href}>Tüm görevler <DashIcon name="arrow" size={15} /></Link></header>
    <ul className="fav-list">
      {rows.map(row => <li key={row.label}><Link href={href}>
        <span className="fav-mark" style={{ "--fav": toneColor[row.tone] } as CSSProperties}><DashIcon name={row.icon} size={17} /></span>
        <span className="fav-copy"><strong>{row.label}</strong></span>
        <b className="cd-plan-count">{row.value}</b>
        <DashIcon name="chevron" size={16} />
      </Link></li>)}
    </ul>
    <footer className="cd-plan-foot">
      <div className="cd-progress cd-progress-wide"><i><u style={{ width: `${ratio}%` }} /></i><small>İş planının %{ratio}’si tamamlandı · {note}</small></div>
    </footer>
  </section>;
}

/* ── API verisinden parçaların satırlarına (docs/api/dashboard.md). Bağlantılar `hrefFor(target, rol)` ile çözülür. ── */

const STAT_STYLE: Record<DashboardStatKey, { icon: DashIconName; tone?: DashTone }> = {
  active_orders: { icon: "orders" },
  pending_actions: { icon: "clock", tone: "amber" },
  upcoming_meetings: { icon: "calendar", tone: "green" },
  open_tasks: { icon: "tasks", tone: "green" },
  overdue_deliveries: { icon: "clock", tone: "red" },
  pricing_pending: { icon: "card", tone: "amber" },
  transfer_approvals: { icon: "check", tone: "green" },
  awaiting_reply: { icon: "message" },
};

const UPDATE_ICON: Record<NotificationKind, DashIconName> = {
  order_created: "orders", order_assigned: "orders", file_added: "file", file_uploaded: "upload", delivery_added: "upload",
  message: "message", meeting_scheduled: "calendar", meeting_upcoming: "calendar", calendar_updated: "calendar", task_plan: "tasks",
  price_offer: "card", payment_notice: "card", user_registered: "users", deadline_reminder: "clock", overdue_orders: "clock",
};

export const toDashStats = (stats: DashboardStat[], role: AccountRole): DashStat[] =>
  stats.map(stat => ({ value: String(stat.value), label: stat.label, href: hrefFor(stat.target, role), ...STAT_STYLE[stat.key] }));

export const toDashAgenda = (items: DashboardAgendaItem[], role: AccountRole): DashAgendaItem[] =>
  items.map(item => ({ price: item.priceRelated, time: item.time, sub: item.sub, tone: item.tone, type: item.label, title: item.title, copy: item.copy, meta: item.meta, action: item.actionLabel, href: hrefFor(item.target, role), primary: item.primary }));

export const toDashWork = (items: DashboardWorkItem[], role: AccountRole): DashWorkItem[] =>
  items.map(item => ({ price: item.priceRelated, code: item.customerName ? `${item.orderCode} · ${item.customerName}` : item.orderCode, name: item.title, status: item.statusLabel, tone: item.tone, next: item.next, progress: item.progress ?? undefined, href: hrefFor(item.target, role) }));

export const toDashUpdates = (items: DashboardUpdate[], role: AccountRole, now: string): DashUpdate[] =>
  items.map(item => ({ price: item.priceRelated, id: item.id, icon: UPDATE_ICON[item.kind] ?? "bell", title: item.title, code: item.orderCode ?? undefined, context: item.context, when: relativeTime(item.occurredAt, now), href: hrefFor(item.target, role), unread: !item.read }));

/** Özet cümlesi: `strong` parçalar kalın. */
export function DashSummary({ segments }: { segments: TextSegment[] }) {
  return <>{segments.map((segment, index) => segment.strong ? <strong key={index}>{segment.text}</strong> : <Fragment key={index}>{segment.text}</Fragment>)}</>;
}
