"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { use, useEffect, useMemo, useRef, useState } from "react";
import { pickParam, useParamState, type PageSearchParams, type QueryValue } from "../../../lib/queryState";
import { AdminShell } from "../AdminShell";
import { kisiAdi } from "../../lib/nameFormat";
import { useFavorites } from "../FavoritesContext";
import { cssRect, cssViewport } from "../../../lib/uiZoom";
import { useFeature } from "@/lib/features";

// ── Tipler ────────────────────────────────────────────────────────
type IconName    = "arrow" | "file" | "plus" | "search" | "user";
type CtxIconName = "activity" | "archive" | "star" | "starFill" | "eye" | "folder" | "messageOff" | "plus" | "trash" | "truck" | "user" | "userPlus" | "x";
type StatusGroup = "action" | "active" | "completed" | "cancelled";
type TabKey      = "all" | StatusGroup;
type StatusKey   = "siparis-verildi" | "yapiliyor" | "yapildi" | "ek-ucret" | "ek-yapiliyor" | "teslim" | "iptal";

type Order = {
  code: string; date: string; statusKey: StatusKey;
  delivery: string; remaining: string; customer: string; analyst: string;
};
type ActivityRow = {
  v: number; time: string; actor: string; code: string; title: string; status: string;
  ilkUcret: string; sonUcret: string; odemeDurumu: string; odemeZamani: string;
  teslimatZamani: string; teslimatTipi: string; musteriId: string; analizorId: string;
  parentId: string; kuponId: string; kuponZamani: string;
};
type ConfirmCfg = { type: "cancel" | "delete"; code: string };

// ── İkon bileşenleri ──────────────────────────────────────────────
function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow:  <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    file:   <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>,
    plus:   <path d="M12 5v14M5 12h14" />,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    user:   <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function CtxIcon({ name }: { name: CtxIconName }) {
  const paths: Record<CtxIconName, React.ReactNode> = {
    activity:     <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
    archive:      <><rect x="2" y="3" width="20" height="4" rx="1" /><path d="M4 7v11a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7" /><path d="M10 12h4" /></>,
    star:         <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z" />,
    starFill:     <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z" />,
    eye:          <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
    folder:       <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />,
    messageOff:   <><path d="M21 12a8 8 0 0 1-9 8 9 9 0 0 1-4-.9L3 21l1.9-5A9 9 0 1 1 21 12Z" /><path d="m9 9 6 6M15 9l-6 6" /></>,
    plus:         <path d="M12 5v14M5 12h14" />,
    trash:        <><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></>,
    truck:        <><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11v13H5Z" /><path d="M14 8h4l3 5v2h-7V8Z" /><circle cx="7.5" cy="17.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></>,
    user:         <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
    userPlus:     <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" /></>,
    x:            <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
  };
  const filled = name === "starFill";
  return <svg width={16} height={16} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function DotsIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
      <circle cx="12" cy="5" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="12" cy="19" r="1.8" />
    </svg>
  );
}

// ── Mock veriler ──────────────────────────────────────────────────
const statuses = [
  { key: "siparis-verildi" as StatusKey, label: "Sipariş verildi",              group: "action"    as StatusGroup },
  { key: "yapiliyor"       as StatusKey, label: "Yapılıyor",                    group: "active"    as StatusGroup },
  { key: "yapildi"         as StatusKey, label: "Yapıldı",                      group: "active"    as StatusGroup },
  { key: "ek-ucret"        as StatusKey, label: "Ek Analiz - Ücret belirlendi", group: "active"    as StatusGroup },
  { key: "ek-yapiliyor"    as StatusKey, label: "Ek Analiz - Yapılıyor",        group: "active"    as StatusGroup },
  { key: "teslim"          as StatusKey, label: "Teslim edildi",                group: "completed" as StatusGroup },
  { key: "iptal"           as StatusKey, label: "İptal edildi",                 group: "cancelled" as StatusGroup },
];

const statusMap = Object.fromEntries(statuses.map((s) => [s.key, s])) as Record<StatusKey, typeof statuses[number]>;

const DOT: Record<StatusGroup, string> = {
  action: "state-dot action", active: "state-dot", completed: "state-dot completed", cancelled: "state-dot cancelled",
};

const PREFIX_LABELS: Record<string, string> = {
  SA: "Standart Analiz", PA: "Power Analizi", DS: "Danışmanlık", PR: "Proforma Teklif",
};

const customers  = ["ECE GÜNER", "BÜŞRA NUR GÖR", "AYTEN YILMAZ YAVUZ", "ELİF ARYA BULUT", "MELİS OYA ATEŞ", "ESRA İNCESU ÇİNKA", "MUSTAFA TETİK", "SİNA SAYGILI", "TOLGA UYSAL", "HATİCE SEVMEZ", "ZEYNEP KAYA", "MEHMET DEMİR", "ALİ VURAL", "SELİN DOĞAN"];
const analysts   = ["Yasin Yıldırım", "Esra Öztürk", "Rabia Aksoy", "Kaan Kara", "Ali İhsan D.", "Fatih Akar", "—"];
const deliveries = ["2 iş günü", "4 iş günü", "7 iş günü", "14 iş günü", "30 iş günü"];
const remainings = ["6 gün", "Süre bitti.", "—", "3 gün", "12 gün", "1 gün"];
const prefixes   = ["SA", "PA", "DS", "PR"];

const allOrders: Order[] = Array.from({ length: 46 }, (_, i) => {
  const status = statuses[i % statuses.length];
  const day    = 31 - (i % 20);
  const seq    = String((i * 7 + 3) % 40).padStart(3, "0");
  const hour   = String(9 + (i % 9)).padStart(2, "0");
  const minute = String((i * 13) % 60).padStart(2, "0");
  const prefix = prefixes[i % prefixes.length];
  return {
    code:      `${prefix}2607${String(day).padStart(2, "0")}${seq}`,
    date:      `${String(day).padStart(2, "0")}.07.2026 ${hour}:${minute}`,
    statusKey: status.key,
    delivery:  deliveries[i % deliveries.length],
    remaining: remainings[i % remainings.length],
    customer:  customers[i % customers.length],
    analyst:   analysts[i % analysts.length],
  };
});

const analystOptions = Array.from(new Set(allOrders.map((order) => order.analyst)))
  .sort((a, b) => {
    if (a === "—") return 1;
    if (b === "—") return -1;
    return a.localeCompare(b, "tr");
  });

function orderTimestamp(date: string) {
  const [datePart, timePart] = date.split(" ");
  const [day, month, year] = datePart.split(".").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute).getTime();
}

function AnalystFilterDropdown({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const selectedLabel = value === "all" ? "Tümü" : value === "—" ? "Atanmamış" : value;

  useEffect(() => {
    function closeOutside(event: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    }
    function closeEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("mousedown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, []);

  const options = ["all", ...analystOptions];

  return (
    <div className="cs-wrap orders-analyst-filter" ref={wrapRef}>
      <button
        type="button"
        className={`cs-trigger${open ? " open" : ""}`}
        aria-label={`Analizöre göre filtrele: ${selectedLabel}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="orders-analyst-filter-label"><small>Analizör</small><strong>{selectedLabel}</strong></span>
        <span className="cs-arrow" aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="cs-panel" role="listbox" aria-label="Analizör seçenekleri">
          {options.map((option) => {
            const label = option === "all" ? "Tümü" : option === "—" ? "Atanmamış" : option;
            return (
              <button
                type="button"
                role="option"
                aria-selected={value === option}
                className={`cs-option${value === option ? " active" : ""}`}
                key={option}
                onClick={() => { onChange(option); setOpen(false); }}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const tabs: { key: TabKey; label: string }[] = [
  { key: "all", label: "Tümü" }, { key: "action", label: "Bekleyen" },
  { key: "active", label: "Aktif" }, { key: "completed", label: "Teslim edilen" },
  { key: "cancelled", label: "İptal edilen" },
];

const ACTIVITY_ROWS: ActivityRow[] = [
  { v: 1, time: "31/07/2026 16:26", actor: "KEREM MURAT(customer)", code: "—",           title: "Kerem Murat Deneme", status: "{}",        ilkUcret: "0", sonUcret: "0", odemeDurumu: "false", odemeZamani: "—", teslimatZamani: "—", teslimatTipi: "2", musteriId: "1",   analizorId: "6050", parentId: "—", kuponId: "—", kuponZamani: "—" },
  { v: 2, time: "31/07/2026 16:26", actor: "KEREM MURAT(customer)", code: "SA260731010", title: "—",                   status: "—",         ilkUcret: "—", sonUcret: "—", odemeDurumu: "—",     odemeZamani: "—", teslimatZamani: "—", teslimatTipi: "—", musteriId: "—",   analizorId: "—",    parentId: "—", kuponId: "—", kuponZamani: "—" },
  { v: 3, time: "31/07/2026 16:26", actor: "KEREM MURAT(customer)", code: "—",           title: "—",                   status: "{ordered}", ilkUcret: "—", sonUcret: "—", odemeDurumu: "—",     odemeZamani: "—", teslimatZamani: "—", teslimatTipi: "—", musteriId: "—",   analizorId: "—",    parentId: "—", kuponId: "—", kuponZamani: "—" },
  { v: 4, time: "31/07/2026 16:26", actor: "KEREM MURAT(customer)", code: "—",           title: "—",                   status: "—",         ilkUcret: "—", sonUcret: "—", odemeDurumu: "—",     odemeZamani: "—", teslimatZamani: "—", teslimatTipi: "—", musteriId: "—",   analizorId: "—",    parentId: "—", kuponId: "—", kuponZamani: "—" },
  { v: 5, time: "31/07/2026 16:26", actor: "Sistem",                code: "—",           title: "—",                   status: "—",         ilkUcret: "—", sonUcret: "—", odemeDurumu: "—",     odemeZamani: "—", teslimatZamani: "—", teslimatTipi: "—", musteriId: "—",   analizorId: "—",    parentId: "—", kuponId: "—", kuponZamani: "—" },
];

// ── Modal: Aktivite Günlüğü ────────────────────────────────────────
function ActivityModal({ orderCode, onClose }: { orderCode: string; onClose: () => void }) {
  const priceVisible = useFeature("price_visibility");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="dm-backdrop" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="dm-modal dm-wide" role="dialog" aria-modal="true" aria-labelledby="dm-act-title">
        <header className="dm-header">
          <div>
            <p className="eyebrow admin-orders-modal-eyebrow">SİPARİŞ AKTİVİTESİ</p>
            <h2 id="dm-act-title">Sipariş Aktivite Günlüğü — {orderCode}</h2>
          </div>
          <button className="dm-close" onClick={onClose} aria-label="Kapat">✕</button>
        </header>
        <div className="dm-body">
          <div className="dm-table-wrap">
            <table className="dm-table">
              <thead>
                <tr>
                  <th>Versiyon</th><th>İşlem Zamanı</th><th>İşlemi Yapan Kullanıcı</th>
                  <th>Kod</th><th>Başlık</th><th>Durum</th>
                  {priceVisible && <><th>İlk Ücret</th><th>Son Ücret</th><th>Ödeme Durumu</th><th>Ödeme Zamanı</th></>}
                  <th>Teslimat Zamanı</th>
                  <th>Teslimat Tipi</th><th>Müşteri ID</th><th>Analizör ID</th>
                  <th>Parent ID</th><th>Kupon ID</th><th>Kupon Zamanı</th>
                </tr>
              </thead>
              <tbody>
                {ACTIVITY_ROWS.map((row) => (
                  <tr key={row.v}>
                    <td className="dm-cell-center">{row.v}</td>
                    <td>{row.time}</td>
                    <td>{row.actor}</td>
                    <td className={row.code !== "—" ? "dm-order-code" : undefined}>{row.code}</td>
                    <td>{row.title}</td>
                    <td><code className="dm-status-code">{row.status}</code></td>
                    {priceVisible && <>
                      <td className="dm-cell-center">{row.ilkUcret}</td>
                      <td className="dm-cell-center">{row.sonUcret}</td>
                      <td>{row.odemeDurumu}</td>
                      <td>{row.odemeZamani}</td>
                    </>}
                    <td>{row.teslimatZamani}</td>
                    <td className="dm-cell-center">{row.teslimatTipi}</td>
                    <td className="dm-cell-center">{row.musteriId}</td>
                    <td className="dm-cell-center">{row.analizorId}</td>
                    <td>{row.parentId}</td>
                    <td>{row.kuponId}</td>
                    <td>{row.kuponZamani}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <footer className="dm-footer">
          <button className="dm-close-btn" onClick={onClose}>Kapat</button>
        </footer>
      </section>
    </div>,
    document.body
  );
}

// ── Modal: İlişkili Siparişler ────────────────────────────────────
function RelatedOrdersModal({ orderCode, relatedOrders, detailHref, onClose }: { orderCode: string; relatedOrders: Order[]; detailHref: (code: string) => string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="dm-backdrop" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="dm-modal dm-medium" role="dialog" aria-modal="true" aria-labelledby="dm-rel-title">
        <header className="dm-header">
          <div>
            <p className="eyebrow admin-orders-modal-eyebrow">SİPARİŞ</p>
            <h2 id="dm-rel-title">İlişkili Siparişler — {orderCode}</h2>
          </div>
          <button className="dm-close" onClick={onClose} aria-label="Kapat">✕</button>
        </header>
        <div className="dm-body">
          {relatedOrders.length === 0 ? (
            <p className="related-orders-empty">
              Bu siparişle ilişkili başka sipariş bulunamadı.
            </p>
          ) : (
            <div className="dm-table-wrap">
              <table className="dm-table">
                <thead>
                  <tr><th>Kod</th><th>Tür</th><th>Durum</th><th>Teslimat</th><th>Müşteri</th><th>Analizör</th></tr>
                </thead>
                <tbody>
                  {relatedOrders.map((o) => (
                    <tr key={o.code}>
                      <td>
                        <Link className="related-order-link" href={detailHref(o.code)} onClick={onClose}>
                          {o.code}
                        </Link>
                      </td>
                      <td>{PREFIX_LABELS[o.code.slice(0, 2)] ?? "Analiz Talebi"}</td>
                      <td>
                        <span className="related-order-status">
                          <span className={DOT[statusMap[o.statusKey].group]} />
                          {statusMap[o.statusKey].label}
                        </span>
                      </td>
                      <td>{o.delivery}</td>
                      <td>{o.customer}</td>
                      <td>{o.analyst}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <footer className="dm-footer">
          <button className="dm-close-btn" onClick={onClose}>Kapat</button>
        </footer>
      </section>
    </div>,
    document.body
  );
}

// ── Modal: Onay ───────────────────────────────────────────────────
function ConfirmModal({ cfg, onConfirm, onClose }: { cfg: ConfirmCfg; onConfirm: () => void; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const isDel = cfg.type === "delete";

  return createPortal(
    <div className="dm-backdrop" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dm-confirm" role="dialog" aria-modal="true">
        <h3>{isDel ? "Siparişi Sil" : "Siparişi İptal Et"}</h3>
        <p>
          <strong>{cfg.code}</strong> kodlu sipariş{" "}
          {isDel
            ? "iptal edilerek sistemden kalıcı olarak silinecektir."
            : "iptal edilecek; veriler korunmaya devam edecektir."}{" "}
          Bu işlemi onaylıyor musunuz?
        </p>
        <div className="dm-confirm-actions">
          <button className="dm-confirm-cancel" onClick={onClose}>Vazgeç</button>
          <button className="dm-confirm-danger" onClick={() => { onConfirm(); onClose(); }}>
            {isDel ? "Evet, Sil" : "Evet, İptal Et"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ── 3-nokta bağlam menüsü ─────────────────────────────────────────
interface CtxMenuProps {
  detailHref: string;
  isFavorite: boolean;
  favoritesOn: boolean;
  isMessageClosed: boolean;
  onFavoriteToggle: () => void;
  onCancelRequest: () => void;
  onDeleteRequest: () => void;
  onArchive: () => void;
  onCloseMessage: () => void;
  onShowActivity: () => void;
  onShowRelated: () => void;
}

function OrderContextMenu({ detailHref, isFavorite, favoritesOn, isMessageClosed, onFavoriteToggle, onCancelRequest, onDeleteRequest, onArchive, onCloseMessage, onShowActivity, onShowRelated }: CtxMenuProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos]   = useState({ top: 0, right: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function update() {
      const btn = btnRef.current;
      if (!btn) return;
      const r     = cssRect(btn);
      const menuH = menuRef.current?.offsetHeight ?? 460;
      const top   = cssViewport().height - r.bottom - 8 < menuH ? r.top - menuH - 4 : r.bottom + 4;
      setPos({ top, right: cssViewport().width - r.right });
    }
    function onDown(e: MouseEvent) {
      if (btnRef.current?.contains(e.target as Node)) return;
      if (menuRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    update();
    window.addEventListener("scroll", update, true);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", update, true);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle() {
    if (!btnRef.current) return;
    const r      = cssRect(btnRef.current);
    const MENU_H = 460; // sabit tahmini yükseklik — flicker önler
    const top    = cssViewport().height - r.bottom - 8 < MENU_H ? r.top - MENU_H - 4 : r.bottom + 4;
    setPos({ top, right: cssViewport().width - r.right });
    setOpen((o) => !o);
  }

  function act(fn: () => void) { fn(); setOpen(false); }
  const close = () => setOpen(false);

  return (
    <>
      <button ref={btnRef} className={`dots-btn${open ? " open" : ""}`} onClick={toggle}
        aria-label="İşlemler menüsü" aria-expanded={open} aria-haspopup="menu">
        <DotsIcon />
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <div ref={menuRef} className="order-ctx-menu" role="menu"
          style={{ top: pos.top, right: pos.right }}>

          {/* Görüntüle grubu */}
          <Link className="ctx-item" role="menuitem" href={detailHref} onClick={close}>
            <CtxIcon name="user" />Müşteri Görüntüle
          </Link>
          <Link className="ctx-item" role="menuitem" href={detailHref} onClick={close}>
            <CtxIcon name="eye" />Görüntüle
          </Link>
          {favoritesOn && <button className={`ctx-item${isFavorite ? " favorite-active" : ""}`} role="menuitem" onClick={() => act(onFavoriteToggle)}>
            <CtxIcon name={isFavorite ? "starFill" : "star"} />
            {isFavorite ? "Favorilerden Çıkar" : "Favorilere Ekle"}
          </button>}

          <div className="ctx-separator" role="separator" />

          {/* İşlem grubu */}
          <Link className="ctx-item" role="menuitem" href={detailHref} onClick={close}>
            <CtxIcon name="truck" />Teslim Et
          </Link>
          <button className="ctx-item ctx-danger" role="menuitem" onClick={() => act(onCancelRequest)}>
            <CtxIcon name="x" />İptal Et
          </button>

          <div className="ctx-separator" role="separator" />

          {/* Tehlikeli */}
          <button className="ctx-item ctx-danger" role="menuitem" onClick={() => act(onDeleteRequest)}>
            <CtxIcon name="trash" />Sil
          </button>

          <div className="ctx-separator" role="separator" />

          {/* Yönetim grubu */}
          <button className="ctx-item" role="menuitem" onClick={() => act(onArchive)}>
            <CtxIcon name="archive" />Arşivle
          </button>
          <button className="ctx-item" role="menuitem" onClick={() => act(onShowActivity)}>
            <CtxIcon name="activity" />Aktivite
          </button>
          <button className="ctx-item" role="menuitem" onClick={() => act(onShowRelated)}>
            <CtxIcon name="folder" />İlişkili Siparişler
          </button>
          <button className="ctx-item" role="menuitem"
            onClick={() => { if (!isMessageClosed) act(onCloseMessage); }}
            disabled={isMessageClosed}>
            <CtxIcon name="messageOff" />{isMessageClosed ? "Mesaj Kapatıldı" : "Mesajı Kapat"}
          </button>
          <button className="ctx-item ctx-placeholder" role="menuitem" onClick={close}>
            <CtxIcon name="plus" />Ürün Ata
          </button>
          <Link className="ctx-item" role="menuitem" href={`${detailHref}?section=analyst`} onClick={close}>
            <CtxIcon name="userPlus" />Analizör Ata
          </Link>
        </div>,
        document.body
      )}
    </>
  );
}

// ── Ana sayfa ─────────────────────────────────────────────────────
const FALLBACK_PER_PAGE = 6;   // masaüstü ölçümü hazır olana / mobilde kullanılır
const ROW_HEIGHT = 64;         // .edu-table sabit satır yüksekliği (globals.css)

export default function AdminOrdersPage({ searchParams }: { searchParams: PageSearchParams }) {
  return <AdminShell><SharedOrdersList tab={use(searchParams).tab} /></AdminShell>;
}

export function SharedOrdersList({ basePath = "/admin/siparisler", tab }: { basePath?: string; tab?: QueryValue }) {
  const router = useRouter();
  const [activeTab,      setActiveTab]      = useParamState<TabKey>(pickParam(tab, tabs.map((item) => item.key), "all"));
  const [query,          setQuery]          = useState("");
  const [analystFilter,  setAnalystFilter]  = useState("all");
  const { isFav, toggle: toggleFav }         = useFavorites();
  const favoritesOn = useFeature("favorites");
  const [cancelledSet,   setCancelledSet]   = useState<Set<string>>(new Set());
  const [deletedSet,     setDeletedSet]     = useState<Set<string>>(new Set());
  const [archivedSet,    setArchivedSet]    = useState<Set<string>>(new Set());
  const [msgClosedSet,   setMsgClosedSet]   = useState<Set<string>>(new Set());
  const [activityFor,    setActivityFor]    = useState<string | null>(null);
  const [relatedFor,     setRelatedFor]     = useState<string | null>(null);
  const [confirmCfg,     setConfirmCfg]     = useState<ConfirmCfg | null>(null);
  const [page,           setPage]           = useState(1);
  // Her sipariş satırı kendi detayını açar.
  const detailHref = (code: string) => `${basePath}/${code}`;
  const createHref = basePath.startsWith("/editor/") ? "/editor/yeni-analiz-talebi" : "/admin/yeni-analiz-talebi";
  const showAnalystFilter = basePath.startsWith("/admin/");

  // Sayfa başına satır: masaüstünde tablo alanının boş yüksekliğine göre dinamik
  // hesaplanır (ekran büyüdükçe daha çok satır); mobilde sabit kalır. (Eğitim Listesi mantığı)
  const wrapRef = useRef<HTMLDivElement>(null);
  const [perPage, setPerPage] = useState(FALLBACK_PER_PAGE);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const desktop = window.matchMedia("(min-width:761px)");
    function recompute() {
      if (!wrap || !desktop.matches) { setPerPage(FALLBACK_PER_PAGE); return; }
      const thead = wrap.querySelector("thead");
      const headH = thead ? thead.getBoundingClientRect().height : 34;
      setPerPage(Math.max(3, Math.floor((wrap.clientHeight - headH) / ROW_HEIGHT)));
    }
    recompute();
    const ro = new ResizeObserver(recompute);
    ro.observe(wrap);
    desktop.addEventListener("change", recompute);
    return () => { ro.disconnect(); desktop.removeEventListener("change", recompute); };
  }, []);

  // Siparişlere durum override'ları uygula
  const displayOrders = useMemo(() =>
    allOrders
      .filter(o => !deletedSet.has(o.code))
      .map(o => {
        if (cancelledSet.has(o.code)) return { ...o, statusKey: "iptal"  as StatusKey };
        if (archivedSet.has(o.code))  return { ...o, statusKey: "teslim" as StatusKey };
        return o;
      }),
  [cancelledSet, deletedSet, archivedSet]);

  const analystFilteredOrders = useMemo(
    () => analystFilter === "all" ? displayOrders : displayOrders.filter((order) => order.analyst === analystFilter),
    [analystFilter, displayOrders],
  );

  const counts = useMemo(() => ({
    all:       analystFilteredOrders.length,
    action:    analystFilteredOrders.filter(o => statusMap[o.statusKey].group === "action").length,
    active:    analystFilteredOrders.filter(o => statusMap[o.statusKey].group === "active").length,
    completed: analystFilteredOrders.filter(o => statusMap[o.statusKey].group === "completed").length,
    cancelled: analystFilteredOrders.filter(o => statusMap[o.statusKey].group === "cancelled").length,
  }), [analystFilteredOrders]);

  const filtered = useMemo(() => {
    const q = query.toLocaleLowerCase("tr").trim();
    return analystFilteredOrders.filter(o => {
      if (activeTab !== "all" && statusMap[o.statusKey].group !== activeTab) return false;
      if (q && !`${o.code} ${o.customer} ${o.analyst}`.toLocaleLowerCase("tr").includes(q)) return false;
      return true;
    }).sort((a, b) => orderTimestamp(b.date) - orderTimestamp(a.date));
  }, [activeTab, query, analystFilteredOrders]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage   = Math.min(page, totalPages);
  const pageItems  = filtered.slice((safePage - 1) * perPage, safePage * perPage);
  const emptyRows  = pageItems.length > 0 ? Math.max(0, perPage - pageItems.length) : 0;
  function changePage(p: number) { setPage(Math.max(1, Math.min(totalPages, p))); }

  // İlişkili siparişler — aynı müşterinin diğer siparişleri
  const relatedOrders = useMemo(() => {
    if (!relatedFor) return [];
    const target = allOrders.find(o => o.code === relatedFor);
    if (!target) return [];
    return allOrders.filter(o => o.customer === target.customer && o.code !== relatedFor).slice(0, 8);
  }, [relatedFor]);

  function toggleFavorite(order: Order) {
    toggleFav({
      id:    order.code,
      label: PREFIX_LABELS[order.code.slice(0, 2)] ?? "Analiz Talebi",
      code:  order.code,
      sub:   `${order.customer} · ${order.date.split(" ")[0]}`,
      href:  detailHref(order.code),
    });
  }
  function archive(code: string)      { setArchivedSet(prev  => new Set(prev).add(code)); }
  function closeMessage(code: string) { setMsgClosedSet(prev => new Set(prev).add(code)); }

  function executeConfirm() {
    if (!confirmCfg) return;
    setCancelledSet(prev => new Set(prev).add(confirmCfg.code));
    if (confirmCfg.type === "delete") setDeletedSet(prev => new Set(prev).add(confirmCfg.code));
  }

  return (
    <>
      <div className="st-page education-list-page admin-orders-onepage">
        <div className="admin-orders-head">
          <header className="orders-hero">
            <div>
              <div className="orders-title"><h1>Mevcut Siparişler</h1><span className="orders-count">{counts.all} sipariş</span></div>
              
            </div>
            <Link className="orders-create" href={createHref}><Icon name="plus" size={16} />Sipariş Ver</Link>
          </header>

          <nav className="order-tabs" aria-label="Sipariş durumları">
            {tabs.map((tab) => (
              <button key={tab.key} className={activeTab === tab.key ? "active" : ""}
                onClick={() => { setActiveTab(tab.key); setPage(1); }}>
                {tab.label}<span>{counts[tab.key]}</span>
              </button>
            ))}
          </nav>
        </div>

        <section className="detail-panel st-list-panel">
          <div className="edu-list-toolbar" aria-label="Sipariş arama">
            <label className="orders-search edu-list-search">
              <Icon name="search" size={17} />
              <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                placeholder="Sipariş kodu, müşteri veya analizör ara…" aria-label="Siparişlerde ara" />
            </label>
            {showAnalystFilter && <AnalystFilterDropdown value={analystFilter} onChange={(v) => { setAnalystFilter(v); setPage(1); }} />}
            <span className="result-count">{filtered.length} sipariş</span>
          </div>

          <div className="ur-table-wrap" ref={wrapRef}>
            <table className="ur-table edu-table admin-orders-edu-table">
              <colgroup>
                <col className="admin-orders-col-order" />
                <col className="admin-orders-col-updated" />
                <col className="admin-orders-col-status" />
                <col className="admin-orders-col-delivery" />
                <col className="admin-orders-col-remaining" />
                <col className="admin-orders-col-customer" />
                <col className="admin-orders-col-analyst" />
                <col className="admin-orders-col-actions" />
              </colgroup>
              <thead>
                <tr>
                  <th>Sipariş</th>
                  <th className="nowrap">Son güncelleme</th>
                  <th>Durum</th>
                  <th>Teslimat</th>
                  <th>Kalan</th>
                  <th>Müşteri</th>
                  <th>Analizör</th>
                  <th aria-label="İşlemler"></th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((order, rowIndex) => {
                  const status = statusMap[order.statusKey];
                  const [dateDay, dateTime] = order.date.split(" ");
                  const title = PREFIX_LABELS[order.code.slice(0, 2)] ?? "Analiz Talebi";
                  return (
                    <tr key={`${order.code}-${(safePage - 1) * perPage + rowIndex}`} className="ao-row-link" role="link" tabIndex={0}
                      aria-label={`${title} — ${order.code} detayını aç`}
                      onClick={() => router.push(detailHref(order.code))}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); router.push(detailHref(order.code)); } }}>
                      <td className="edu-summary-cell">
                        <span className="edu-name-link" title={title}>{title}</span>
                        <small title={order.code}>{order.code}</small>
                      </td>
                      <td className="nowrap"><span className="aoc-2line"><strong>{dateDay}</strong><small>{dateTime}</small></span></td>
                      <td className="nowrap"><span className="aoc-state"><span className={DOT[status.group]} />{status.label}</span></td>
                      <td className="nowrap"><strong className="aoc-strong">{order.delivery}</strong></td>
                      <td className="nowrap"><strong className="aoc-strong">{order.remaining}</strong></td>
                      <td className="nowrap"><strong className="aoc-strong">{kisiAdi(order.customer)}</strong></td>
                      <td className="nowrap"><span className="aoc-muted">{order.analyst}</span></td>
                      <td className="edu-actions-cell" onClick={(e) => e.stopPropagation()}>
                        <OrderContextMenu
                          detailHref={detailHref(order.code)}
                          isFavorite={isFav(order.code)}
                          favoritesOn={favoritesOn}
                          isMessageClosed={msgClosedSet.has(order.code)}
                          onFavoriteToggle={() => toggleFavorite(order)}
                          onCancelRequest={() => setConfirmCfg({ type: "cancel", code: order.code })}
                          onDeleteRequest={() => setConfirmCfg({ type: "delete", code: order.code })}
                          onArchive={() => archive(order.code)}
                          onCloseMessage={() => closeMessage(order.code)}
                          onShowActivity={() => setActivityFor(order.code)}
                          onShowRelated={() => setRelatedFor(order.code)}
                        />
                      </td>
                    </tr>
                  );
                })}
                {pageItems.length === 0 && (
                  <tr>
                    <td className="admin-orders-empty" colSpan={8}>
                      Sipariş bulunamadı. <button className="aoc-clear" onClick={() => { setQuery(""); setActiveTab("all"); setAnalystFilter("all"); setPage(1); }}>Filtreleri temizle</button>
                    </td>
                  </tr>
                )}
                {Array.from({ length: emptyRows }, (_, index) => (
                  <tr className="edu-placeholder-row" aria-hidden="true" key={`empty-${index}`}>
                    <td colSpan={8}></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="ms-pagination" role="navigation" aria-label="Sayfalama">
              <button disabled={safePage === 1} onClick={() => changePage(safePage - 1)}>‹ Önceki</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button key={p} className={p === safePage ? "active" : ""}
                  aria-current={p === safePage ? "page" : undefined}
                  onClick={() => changePage(p)}>{p}</button>
              ))}
              <button disabled={safePage === totalPages} onClick={() => changePage(safePage + 1)}>Sonraki ›</button>
            </div>
          )}
        </section>
      </div>

      {/* Modaller */}
      {activityFor && <ActivityModal orderCode={activityFor} onClose={() => setActivityFor(null)} />}
      {relatedFor  && <RelatedOrdersModal orderCode={relatedFor} relatedOrders={relatedOrders} detailHref={detailHref} onClose={() => setRelatedFor(null)} />}
      {confirmCfg  && <ConfirmModal cfg={confirmCfg} onConfirm={executeConfirm} onClose={() => setConfirmCfg(null)} />}
    </>
  );
}
