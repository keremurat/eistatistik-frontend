"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import { useFeature } from "@/lib/features";

/** Fiyatla ilgili satırlar (`price: true`) yalnızca `price_visibility` bayrağı açık rollerde gösterilir (design.md §0.8). */
function usePriceFilter<T extends { price?: boolean }>(items: T[]): T[] {
  const priceVisible = useFeature("price_visibility");
  return priceVisible ? items : items.filter(item => !item.price);
}

// Rol anasayfalarının ortak parçaları (design.md §7.6.2.2 "Rol anasayfaları"). Müşteri anasayfasında kurulan
// `cd-*` dili; her rol yalnızca kendi verisini ve bağlantılarını verir. Her kart ve satır, ilgili listenin
// doğru sekmesine (`?tab=`) ya da ilgili siparişin doğru bölümüne (`?section=`) doğrudan gider.

export type DashIconName = "arrow" | "bell" | "book" | "calendar" | "card" | "check" | "chevron" | "clock" | "file" | "message" | "plus" | "tasks" | "upload" | "users" | "video";

export function DashIcon({ name, size = 20 }: { name: DashIconName; size?: number }) {
  const paths: Record<DashIconName, ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    card: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>,
    message: <path d="M21 12a8 8 0 0 1-9 8 9 9 0 0 1-4-.9L3 21l1.9-5A9 9 0 1 1 21 12Z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    tasks: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="m3 6 1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2" /></>,
    upload: <><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M5 14v5h14v-5" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3 20c0-4 2-7 6-7s6 3 6 7" /><circle cx="17" cy="8" r="2" /><path d="M16 14c3 0 5 2 5 6" /></>,
    video: <><rect x="3" y="5" width="14" height="14" rx="2" /><path d="m17 10 4-2v8l-4-2" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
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
          <span className="fav-mark"><DashIcon name={item.icon ?? "file"} size={18} /></span>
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
