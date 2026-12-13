"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdminShell } from "../AdminShell";
import { kisiAdi } from "../../lib/nameFormat";
import { cssRect, cssViewport } from "../../../lib/uiZoom";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useToast } from "../../components/ToastProvider";
import {
  deleteOrder, demoActivities, demoArchived, demoRelated, isoToTrDate, listArchivedOrders, listOrderActivities, listRelatedOrders, unarchiveOrder,
  type OrderSummary,
} from "@/lib/api/orders";
import { activityCells, feeLabel, serviceLabel } from "../siparisler/staffOrderView";

// ── Tipler ────────────────────────────────────────────────────────
type IconName    = "arrow" | "archive" | "file" | "search" | "user";
type CtxIconName = "activity" | "eye" | "folder" | "restore" | "trash" | "user";
type TabKey      = "all" | "completed" | "cancelled";
type ArchivedOrder = OrderSummary;

// ── İkon bileşenleri ──────────────────────────────────────────────
function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    archive: <><rect x="2" y="3" width="20" height="4" rx="1" /><path d="M4 7v11a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7" /><path d="M10 12h4" /></>,
    arrow:   <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    file:    <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>,
    search:  <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    user:    <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function CtxIcon({ name }: { name: CtxIconName }) {
  const paths: Record<CtxIconName, React.ReactNode> = {
    activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
    eye:      <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
    folder:   <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />,
    restore:  <><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></>,
    trash:    <><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></>,
    user:     <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  };
  return <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function DotsIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
      <circle cx="12" cy="5" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="12" cy="19" r="1.8" />
    </svg>
  );
}

// ── Sabitler ──────────────────────────────────────────────────────
const tabs: { key: TabKey; label: string }[] = [
  { key: "all",       label: "Tümü" },
  { key: "completed", label: "Teslim edilenler" },
  { key: "cancelled", label: "İptal edilenler" },
];

const isDelivered = (order: ArchivedOrder) => order.statusGroup !== "cancelled";

// ── Modal: Aktivite Günlüğü ───────────────────────────────────────
function ActivityModal({ orderCode, onClose }: { orderCode: string; onClose: () => void }) {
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
                  <th>Kod</th><th>Başlık</th><th>Durum</th><th>İlk Ücret</th><th>Son Ücret</th>
                  <th>Ödeme Durumu</th><th>Ödeme Zamanı</th><th>Teslimat Zamanı</th>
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
                    <td className="dm-cell-center">{row.initialPrice}</td>
                    <td className="dm-cell-center">{row.finalPrice}</td>
                    <td>{row.paid}</td>
                    <td>{row.paidAt}</td>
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
function RelatedOrdersModal({ orderCode, onClose }: { orderCode: string; onClose: () => void }) {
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
                  <tr><th>Kod</th><th>Hizmet</th><th>Durum</th><th>Kapanış</th><th>Ücret</th><th>Analizör</th></tr>
                </thead>
                <tbody>
                  {relatedOrders.map((o) => (
                    <tr key={o.code}>
                      <td>
                        <Link className="related-order-link" href={`/admin/siparisler/${o.code}`} onClick={onClose}>
                          {o.code}
                        </Link>
                      </td>
                      <td>{serviceLabel(o)}</td>
                      <td>
                        <span className="related-order-status">
                          <span className={isDelivered(o) ? "state-dot completed" : "state-dot cancelled"} />
                          {isDelivered(o) ? "Teslim edildi" : "İptal edildi"}
                        </span>
                      </td>
                      <td>{isoToTrDate(o.closedAt)}</td>
                      <td>{feeLabel(o)}</td>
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

// ── Onay modalı (silme) ───────────────────────────────────────────
function ConfirmDeleteModal({ code, onConfirm, onClose }: { code: string; onConfirm: () => void; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="dm-backdrop" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dm-confirm" role="dialog" aria-modal="true">
        <h3>Arşivden Sil</h3>
        <p><strong>{code}</strong> kodlu sipariş arşivden kalıcı olarak silinecektir. Bu işlemi onaylıyor musunuz?</p>
        <div className="dm-confirm-actions">
          <button className="dm-confirm-cancel" onClick={onClose}>Vazgeç</button>
          <button className="dm-confirm-danger" onClick={() => { onConfirm(); onClose(); }}>Evet, Sil</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ── 3-nokta bağlam menüsü ─────────────────────────────────────────
function ArchiveContextMenu({
  code, onDelete, onRestore, onShowActivity, onShowRelated,
}: {
  code: string;
  onDelete: () => void;
  onRestore: () => void;
  onShowActivity: () => void;
  onShowRelated: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos]   = useState({ top: 0, right: 0 });
  const btnRef  = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function update() {
      const btn = btnRef.current;
      if (!btn) return;
      const r     = cssRect(btn);
      const menuH = menuRef.current?.offsetHeight ?? 220;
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
    const MENU_H = 270;
    const top    = cssViewport().height - r.bottom - 8 < MENU_H ? r.top - MENU_H - 4 : r.bottom + 4;
    setPos({ top, right: cssViewport().width - r.right });
    setOpen((o) => !o);
  }

  const close = () => setOpen(false);
  function act(fn: () => void) { fn(); setOpen(false); }

  return (
    <>
      <button ref={btnRef} className={`dots-btn${open ? " open" : ""}`} onClick={toggle}
        aria-label="İşlemler menüsü" aria-expanded={open} aria-haspopup="menu">
        <DotsIcon />
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <div ref={menuRef} className="order-ctx-menu" role="menu"
          style={{ top: pos.top, right: pos.right }}>
          <Link className="ctx-item" role="menuitem" href="/admin/kullanici" onClick={close}>
            <CtxIcon name="user" />Müşteri Görüntüle
          </Link>
          <Link className="ctx-item" role="menuitem" href={`/admin/siparisler/${code}`} onClick={close}>
            <CtxIcon name="eye" />Siparişi Görüntüle
          </Link>
          <div className="ctx-separator" role="separator" />
          <button className="ctx-item" role="menuitem" onClick={() => act(onShowActivity)}>
            <CtxIcon name="activity" />Aktivite
          </button>
          <button className="ctx-item" role="menuitem" onClick={() => act(onShowRelated)}>
            <CtxIcon name="folder" />İlişkili Siparişler
          </button>
          <div className="ctx-separator" role="separator" />
          <button className="ctx-item" role="menuitem" onClick={() => act(onRestore)}>
            <CtxIcon name="restore" />Arşivden Çıkar
          </button>
          <button className="ctx-item ctx-danger" role="menuitem" onClick={() => act(onDelete)}>
            <CtxIcon name="trash" />Arşivden Sil
          </button>
        </div>,
        document.body
      )}
    </>
  );
}

// ── Ana sayfa ─────────────────────────────────────────────────────
export default function AdminArsivPage() {
  const toast = useToast();
  const [activeTab,    setActiveTab]    = useState<TabKey>("all");
  const [query,        setQuery]        = useState("");
  const [activityFor,  setActivityFor]  = useState<string | null>(null);
  const [relatedFor,   setRelatedFor]   = useState<string | null>(null);
  const [deleteFor,    setDeleteFor]    = useState<string | null>(null);
  const state = useResource(() => listArchivedOrders(), [], { demoInitial: demoArchived });

  const displayOrders = useMemo(() => state.data ?? [], [state.data]);

  const counts = useMemo(() => ({
    all:       displayOrders.length,
    completed: displayOrders.filter((o) => isDelivered(o)).length,
    cancelled: displayOrders.filter((o) => !isDelivered(o)).length,
  }), [displayOrders]);

  const filtered = useMemo(() => {
    const q = query.toLocaleLowerCase("tr").trim();
    return displayOrders.filter((o) => {
      if (activeTab === "completed" && !isDelivered(o)) return false;
      if (activeTab === "cancelled" && isDelivered(o))  return false;
      if (q && !`${o.code} ${o.customer?.name ?? ""} ${o.analyst?.name ?? "—"}`.toLocaleLowerCase("tr").includes(q)) return false;
      return true;
    });
  }, [activeTab, query, displayOrders]);

  function run(action: Promise<unknown>) {
    action.then(() => state.reload()).catch((error: Error) => toast.error(error.message));
  }

  // Teslim edilenler ve iptal edilenleri ayrı gruplar halinde listele
  const completedOrders = filtered.filter((o) => isDelivered(o));
  const cancelledOrders = filtered.filter((o) => !isDelivered(o));

  return (
    <AdminShell>
      <div className="orders-page admin-orders-page">
        <header className="orders-hero">
          <div>
            <div className="orders-title"><h1>Sipariş Arşivi</h1><span className="orders-count">{counts.all} kayıt</span></div>
            
          </div>
        </header>

        <nav className="order-tabs" aria-label="Arşiv filtreleri">
          {tabs.map((tab) => (
            <button key={tab.key} className={activeTab === tab.key ? "active" : ""}
              onClick={() => setActiveTab(tab.key)}>
              {tab.label}<span>{counts[tab.key]}</span>
            </button>
          ))}
        </nav>

        <section className="orders-board">
        <section className="orders-toolbar" aria-label="Arşiv arama">
          <label className="orders-search">
            <Icon name="search" size={18} />
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Sipariş kodu, müşteri veya analizör ara…" aria-label="Arşivde ara" />
          </label>
          <span className="result-count">{filtered.length} kayıt gösteriliyor</span>
        </section>

        {!state.data ? <ResourceStatus state={state} label="Arşiv" /> : filtered.length === 0 ? (
          <section className="orders-empty">
            <span><Icon name="search" size={25} /></span>
            <h2>Kayıt bulunamadı</h2>
            <p>Arama kelimenizi veya seçtiğiniz filtreyi değiştirin.</p>
            <button onClick={() => { setQuery(""); setActiveTab("all"); }}>Filtreleri temizle</button>
          </section>
        ) : (
          <div className="order-groups admin-orders">
            {/* Teslim edilenler */}
            {(activeTab === "all" || activeTab === "completed") && completedOrders.length > 0 && (
              <section className="order-group">
                <header>
                  <div><p className="eyebrow">TESLİM EDİLENLER</p><h2>Teslim edilen siparişler</h2></div>
                  <span>{completedOrders.length} sipariş</span>
                </header>
                <ArchiveTable
                  orders={completedOrders}
                  onDelete={(code) => setDeleteFor(code)}
                  onRestore={(code) => run(unarchiveOrder(code))}
                  onActivity={(code) => setActivityFor(code)}
                  onRelated={(code) => setRelatedFor(code)}
                />
              </section>
            )}

            {/* İptal edilenler */}
            {(activeTab === "all" || activeTab === "cancelled") && cancelledOrders.length > 0 && (
              <section className="order-group subdued">
                <header>
                  <div><p className="eyebrow">İPTAL EDİLENLER</p><h2>İptal edilen siparişler</h2></div>
                  <span>{cancelledOrders.length} sipariş</span>
                </header>
                <ArchiveTable
                  orders={cancelledOrders}
                  onDelete={(code) => setDeleteFor(code)}
                  onRestore={(code) => run(unarchiveOrder(code))}
                  onActivity={(code) => setActivityFor(code)}
                  onRelated={(code) => setRelatedFor(code)}
                />
              </section>
            )}
          </div>
        )}
        </section>
      </div>

      {activityFor && (
        <ActivityModal orderCode={activityFor} onClose={() => setActivityFor(null)} />
      )}
      {relatedFor && (
        <RelatedOrdersModal
          orderCode={relatedFor}
          onClose={() => setRelatedFor(null)}
        />
      )}
      {deleteFor && (
        <ConfirmDeleteModal
          code={deleteFor}
          onConfirm={() => run(deleteOrder(deleteFor!))}
          onClose={() => setDeleteFor(null)}
        />
      )}
    </AdminShell>
  );
}

// ── Tablo bileşeni ────────────────────────────────────────────────
function ArchiveTable({
  orders, onDelete, onRestore, onActivity, onRelated,
}: {
  orders: ArchivedOrder[];
  onDelete: (code: string) => void;
  onRestore: (code: string) => void;
  onActivity: (code: string) => void;
  onRelated: (code: string) => void;
}) {
  return (
    <div className="orders-table admin-orders-table">
      <div className="orders-table-head arsiv-head">
        <span>Sipariş</span>
        <span>Hizmet</span>
        <span>Durum</span>
        <span>Kapanış Tarihi</span>
        <span>Müşteri</span>
        <span>Analizör</span>
        <span>Ücret</span>
        <span>İşlem</span>
      </div>
      {orders.map((order) => {
        const isTeslim = isDelivered(order);
        return (
          <article className="orders-row" key={order.code}>
            <Link className="order-row-link" href={`/admin/siparisler/${order.code}`}
              aria-label={`${serviceLabel(order)} — ${order.code} detayını görüntüle`} />

            <div className="order-identity">
              <span className="order-file">
                <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" />
                </svg>
              </span>
              <span>
                <strong>{serviceLabel(order)}</strong>
                <small>{order.code}</small>
              </span>
            </div>

            <div className="ao-cell"><strong>{serviceLabel(order)}</strong></div>

            <div className="order-state">
              <span className={isTeslim ? "state-dot completed" : "state-dot cancelled"} />
              <span><strong>{isTeslim ? "Teslim edildi" : "İptal edildi"}</strong></span>
            </div>

            <div className="ao-cell"><strong>{isoToTrDate(order.closedAt)}</strong></div>

            <div className="order-identity">
              <span className="order-file">
                <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                </svg>
              </span>
              <span><strong>{kisiAdi(order.customer?.name ?? "")}</strong></span>
            </div>

            <div className="ao-cell"><strong>{order.analyst?.name ?? "—"}</strong></div>
            <div className="ao-cell"><strong>{feeLabel(order)}</strong></div>

            <div className="order-actions">
              <Link href={`/admin/siparisler/${order.code}`} className="context-action">
                Detay
                <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14" /><path d="m13 6 6 6-6 6" />
                </svg>
              </Link>
              <ArchiveContextMenu
                code={order.code}
                onDelete={() => onDelete(order.code)}
                onRestore={() => onRestore(order.code)}
                onShowActivity={() => onActivity(order.code)}
                onShowRelated={() => onRelated(order.code)}
              />
            </div>
          </article>
        );
      })}
    </div>
  );
}
