"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { use, useEffect, useRef, useState } from "react";
import { pickParam, useParamState, type PageSearchParams, type QueryValue } from "../../../lib/queryState";
import { AdminShell } from "../AdminShell";
import { kisiAdi } from "../../lib/nameFormat";
import { useFavorites } from "../FavoritesContext";
import { cssRect, cssViewport } from "../../../lib/uiZoom";
import { useFeature } from "@/lib/features";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useToast } from "../../components/ToastProvider";
import {
  archiveOrder, cancelOrder, closeOrderMessages, deleteOrder, demoActivities, demoAssignableAnalysts, demoRelated, demoStaffOrdersPage,
  formatDay, formatTime, listAssignableAnalysts, listOrderActivities, listRelatedOrders, listStaffOrders,
  type OrderStatusGroup, type OrderSummary, type StaffOrderQuery,
} from "@/lib/api/orders";
import { activityCells, DOT, serviceLabel } from "./staffOrderView";

// ── Tipler ────────────────────────────────────────────────────────
type IconName    = "arrow" | "file" | "plus" | "search" | "user";
type CtxIconName = "activity" | "archive" | "star" | "starFill" | "eye" | "folder" | "messageOff" | "plus" | "trash" | "truck" | "user" | "userPlus" | "x";
type StatusGroup = OrderStatusGroup;
type TabKey      = "all" | StatusGroup;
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

// ── Sabitler ──────────────────────────────────────────────────────
function AnalystFilterDropdown({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const analysts = useResource(() => listAssignableAnalysts(), [], { demoInitial: demoAssignableAnalysts });
  const sorted = [...(analysts.data ?? [])].sort((a, b) => a.name.localeCompare(b.name, "tr"));
  const labelFor = (option: string) => option === "all" ? "Tümü" : option === "none" ? "Atanmamış" : sorted.find((person) => String(person.id) === option)?.name ?? option;
  const selectedLabel = labelFor(value);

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

  const options = ["all", ...sorted.map((person) => String(person.id)), "none"];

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
          {options.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected={value === option}
              className={`cs-option${value === option ? " active" : ""}`}
              key={option}
              onClick={() => { onChange(option); setOpen(false); }}
            >
              {labelFor(option)}
            </button>
          ))}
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

// ── Modal: Aktivite Günlüğü ────────────────────────────────────────
function ActivityModal({ orderCode, onClose }: { orderCode: string; onClose: () => void }) {
  const priceVisible = useFeature("price_visibility");
  const activities = useResource(() => listOrderActivities(orderCode), [orderCode], { demoInitial: () => demoActivities(orderCode) });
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
          {!activities.data ? <ResourceStatus state={activities} label="Aktivite günlüğü" /> : <div className="dm-table-wrap">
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
                {activities.data.map(activityCells).map((row) => (
                  <tr key={row.version}>
                    <td className="dm-cell-center">{row.version}</td>
                    <td>{row.time}</td>
                    <td>{row.actor}</td>
                    <td className={row.code !== "—" ? "dm-order-code" : undefined}>{row.code}</td>
                    <td>{row.title}</td>
                    <td><code className="dm-status-code">{row.status}</code></td>
                    {priceVisible && <>
                      <td className="dm-cell-center">{row.initialPrice}</td>
                      <td className="dm-cell-center">{row.finalPrice}</td>
                      <td>{row.paid}</td>
                      <td>{row.paidAt}</td>
                    </>}
                    <td>{row.deliveredAt}</td>
                    <td className="dm-cell-center">{row.deliveryType}</td>
                    <td className="dm-cell-center">{row.customerId}</td>
                    <td className="dm-cell-center">{row.analystId}</td>
                    <td>{row.parentId}</td>
                    <td>{row.couponId}</td>
                    <td>{row.couponAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>}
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
function RelatedOrdersModal({ orderCode, detailHref, onClose }: { orderCode: string; detailHref: (code: string) => string; onClose: () => void }) {
  const related = useResource(() => listRelatedOrders(orderCode), [orderCode], { demoInitial: () => demoRelated(orderCode) });
  const relatedOrders = related.data ?? [];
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
          {!related.data ? <ResourceStatus state={related} label="İlişkili siparişler" /> : relatedOrders.length === 0 ? (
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
                      <td>{serviceLabel(o)}</td>
                      <td>
                        <span className="related-order-status">
                          <span className={DOT[o.statusGroup]} />
                          {o.statusLabel}
                        </span>
                      </td>
                      <td>{o.deliveryOption}</td>
                      <td>{o.customer?.name ?? "—"}</td>
                      <td>{o.analyst?.name ?? "—"}</td>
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
const EMPTY_COUNTS = { all: 0, action: 0, active: 0, completed: 0, cancelled: 0 };

export default function AdminOrdersPage({ searchParams }: { searchParams: PageSearchParams }) {
  return <AdminShell><SharedOrdersList tab={use(searchParams).tab} /></AdminShell>;
}

export function SharedOrdersList({ basePath = "/admin/siparisler", tab }: { basePath?: string; tab?: QueryValue }) {
  const router = useRouter();
  const toast = useToast();
  const [activeTab,      setActiveTab]      = useParamState<TabKey>(pickParam(tab, tabs.map((item) => item.key), "all"));
  const [query,          setQuery]          = useState("");
  const [analystFilter,  setAnalystFilter]  = useState("all");
  const { isFav, toggle: toggleFav }         = useFavorites();
  const favoritesOn = useFeature("favorites");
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

  // Liste sunucuda süzülür ve sayfalanır (`GET /orders`); sekme sayıları `meta.counts`tan gelir.
  const listQuery: StaffOrderQuery = {
    statusGroup: activeTab === "all" ? undefined : activeTab,
    analystId: analystFilter === "all" ? undefined : analystFilter === "none" ? "none" : Number(analystFilter),
    q: query.trim() || undefined,
    page, perPage,
  };
  const state = useResource(() => listStaffOrders(listQuery), [activeTab, analystFilter, query, page, perPage], { demoInitial: () => demoStaffOrdersPage(listQuery) });
  const counts = state.data?.counts ?? EMPTY_COUNTS;
  const total = state.data?.total ?? 0;

  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage   = Math.min(page, totalPages);
  if (state.data && page !== safePage) setPage(safePage);
  const pageItems  = state.data?.items ?? [];
  const emptyRows  = pageItems.length > 0 ? Math.max(0, perPage - pageItems.length) : 0;
  function changePage(p: number) { setPage(Math.max(1, Math.min(totalPages, p))); }

  function toggleFavorite(order: OrderSummary) {
    toggleFav({
      id:    order.code,
      label: serviceLabel(order),
      code:  order.code,
      sub:   `${order.customer?.name ?? ""} · ${formatDay(order.updatedAt)}`,
      href:  detailHref(order.code),
    });
  }
  function run(action: Promise<unknown>) {
    action.then(() => state.reload()).catch((error: Error) => toast.error(error.message));
  }

  function executeConfirm() {
    if (!confirmCfg) return;
    run(confirmCfg.type === "delete" ? deleteOrder(confirmCfg.code) : cancelOrder(confirmCfg.code));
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
            <span className="result-count">{total} sipariş</span>
          </div>

          {!state.data && <ResourceStatus state={state} label="Siparişler" />}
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
                  const title = serviceLabel(order);
                  return (
                    <tr key={`${order.code}-${(safePage - 1) * perPage + rowIndex}`} className="ao-row-link" role="link" tabIndex={0}
                      aria-label={`${title} — ${order.code} detayını aç`}
                      onClick={() => router.push(detailHref(order.code))}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); router.push(detailHref(order.code)); } }}>
                      <td className="edu-summary-cell">
                        <span className="edu-name-link" title={title}>{title}</span>
                        <small title={order.code}>{order.code}</small>
                      </td>
                      <td className="nowrap"><span className="aoc-2line"><strong>{formatDay(order.updatedAt)}</strong><small>{formatTime(order.updatedAt)}</small></span></td>
                      <td className="nowrap"><span className="aoc-state"><span className={DOT[order.statusGroup]} />{order.statusLabel}</span></td>
                      <td className="nowrap"><strong className="aoc-strong">{order.deliveryOption}</strong></td>
                      <td className="nowrap"><strong className="aoc-strong">{order.remainingLabel ?? "—"}</strong></td>
                      <td className="nowrap"><strong className="aoc-strong">{kisiAdi(order.customer?.name ?? "")}</strong></td>
                      <td className="nowrap"><span className="aoc-muted">{order.analyst?.name ?? "—"}</span></td>
                      <td className="edu-actions-cell" onClick={(e) => e.stopPropagation()}>
                        <OrderContextMenu
                          detailHref={detailHref(order.code)}
                          isFavorite={isFav(order.code)}
                          favoritesOn={favoritesOn}
                          isMessageClosed={Boolean(order.messagesClosed)}
                          onFavoriteToggle={() => toggleFavorite(order)}
                          onCancelRequest={() => setConfirmCfg({ type: "cancel", code: order.code })}
                          onDeleteRequest={() => setConfirmCfg({ type: "delete", code: order.code })}
                          onArchive={() => run(archiveOrder(order.code))}
                          onCloseMessage={() => run(closeOrderMessages(order.code))}
                          onShowActivity={() => setActivityFor(order.code)}
                          onShowRelated={() => setRelatedFor(order.code)}
                        />
                      </td>
                    </tr>
                  );
                })}
                {state.data && pageItems.length === 0 && (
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
      {relatedFor  && <RelatedOrdersModal orderCode={relatedFor} detailHref={detailHref} onClose={() => setRelatedFor(null)} />}
      {confirmCfg  && <ConfirmModal cfg={confirmCfg} onConfirm={executeConfirm} onClose={() => setConfirmCfg(null)} />}
    </>
  );
}
