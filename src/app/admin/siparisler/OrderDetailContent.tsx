"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { createPortal } from "react-dom";
import { MaskedNum } from "../AdminShell";
import { DatePicker } from "../../components/DatePicker";
import { MessageTemplatePicker } from "../../components/MessageTemplatePicker";
import { SystemDropdown } from "../../components/SystemDropdown";
import { useToast } from "../../components/ToastProvider";
import { copyText } from "../../utils/clipboard";
import { useFavorites } from "../FavoritesContext";
import { cssRect } from "../../../lib/uiZoom";
import { NavCaret } from "../../components/NavCaret";
import { useFeature } from "@/lib/features";
import { useParamState } from "@/lib/queryState";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../components/ResourceStatus";
import {
  confirmOrderPayment, createAnalystAssignment, createOrderAppointment, createOrderDelivery, createOrderDiscountCode, createOrderNote, createOrderTask,
  dayAndMonth, deleteOrderTask, demoAppointments, demoAssignableAnalysts, demoAssignees, demoAssignments, demoFiles, demoMessages, demoNotes,
  demoOrderDetail, demoPayment, demoSettings, demoTasks, formatAmount, formatDate, formatDay, formatDayTime, formatFileSize, formatShortDayTime,
  formatTime, getOrderDetail, getOrderPayment, getOrderSettings, isToday, isoToTrDate, listAnalystAssignments, listAssignableAnalysts,
  listOrderAppointments, listOrderFiles, listOrderMessages, listOrderNotes, listOrderTasks, listTaskAssignees, parseTrAmount, sendOrderMessage,
  trDateToIso, updateOrderPrice, updateOrderSettings, uploadOrderFiles,
  type AnalystAssignment, type OrderAppointment, type OrderDetail, type OrderFile, type OrderMessage, type OrderNote, type OrderSettings,
  type OrderStatusGroup, type OrderTask,
} from "@/lib/api/orders";

type AdminSection = "overview" | "settings" | "items" | "pricing" | "payment" | "messages" | "results" | "analyst" | "delivery" | "notes" | "appointments";
type IconName = "arrow" | "assign" | "back" | "card" | "chart" | "check" | "chevron" | "clock" | "cloudUp" | "copy" | "download" | "eye" | "file" | "invoice" | "link" | "list" | "message" | "note" | "package" | "percent" | "plus" | "search" | "settings" | "star" | "tag" | "upload" | "user" | "video" | "x";

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow:   <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    assign:  <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></>,
    back:    <><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></>,
    card:    <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /></>,
    chart:   <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-3 3" /></>,
    check:   <path d="M20 6 9 17l-5-5" />,
    chevron: <path d="m6 9 6 6 6-6" />,
    clock:   <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    cloudUp: <><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" /><path d="M12 12v9" /><path d="m16 16-4-4-4 4" /></>,
    copy:    <><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    download:<><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></>,
    eye:     <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
    file:    <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>,
    invoice: <><path d="M5 3h14v18l-3-2-4 2-4-2-3 2z" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
    link:    <><path d="M10 13a5 5 0 0 0 7.07.07l2-2A5 5 0 0 0 12 4l-1.15 1.15" /><path d="M14 11a5 5 0 0 0-7.07-.07l-2 2A5 5 0 0 0 12 20l1.15-1.15" /></>,
    list:    <><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" /><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" /></>,
    message: <path d="M21 12a8 8 0 0 1-9 8 9 9 0 0 1-4-.9L3 21l1.9-5A9 9 0 1 1 21 12Z" />,
    note:    <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" /></>,
    package: <><path d="M16.5 9.4 7.55 4.24" /><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12" /></>,
    percent: <><path d="M19 5 5 19" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></>,
    plus:    <path d="M12 5v14M5 12h14" />,
    search:  <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    settings:<><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>,
    star:    <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z" />,
    tag:     <><path d="M12 2H2v10l9.29 9.29a1 1 0 0 0 1.41 0l7.3-7.3a1 1 0 0 0 0-1.41z" /><circle cx="7" cy="7" r="1.5" fill="currentColor" stroke="none" /></>,
    upload:  <><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M5 20h14" /></>,
    user:    <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
    video:   <><rect x="3" y="5" width="14" height="14" rx="2" /><path d="m17 10 4-2v8l-4-2" /></>,
    x:       <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

type FileKind = "excel" | "word" | "powerpoint" | "spss" | "pdf" | "image" | "video" | "archive" | "generic";
function FileTypeIcon({ filename }: { filename: string }) {
  const ext = filename.split(".").pop()?.toLocaleLowerCase("tr") ?? "";
  const kind: FileKind =
    ["xls","xlsx","csv"].includes(ext) ? "excel" :
    ["doc","docx","rtf"].includes(ext) ? "word" :
    ["ppt","pptx","pps","ppsx"].includes(ext) ? "powerpoint" :
    ["sav","zsav","sps","spv","spo"].includes(ext) ? "spss" :
    ext === "pdf" ? "pdf" :
    ["jpg","jpeg","png","gif","webp","svg"].includes(ext) ? "image" :
    ["mp4","mov","avi","webm"].includes(ext) ? "video" :
    ["zip","rar","7z","tar","gz"].includes(ext) ? "archive" : "generic";
  const iconPaths: Partial<Record<FileKind,string>> = {
    excel:"/icons/icons8-microsoft-excel-2019-48.png", word:"/icons/icons8-microsoft-word-2025-48.png",
    powerpoint:"/icons/icons8-microsoft-powerpoint-2025-48.png", spss:"/icons/icons8-spss-50.png",
    pdf:"/icons/icons8-pdf-48.png", image:"/icons/icons8-image-file-50.png",
    video:"/icons/icons8-video-48.png", archive:"/icons/icons8-winrar-48.png",
  };
  const src = iconPaths[kind];
  if (src) return <span className="provided-file-icon"><Image src={src} alt={kind} width={50} height={50} /></span>;
  return <span className="file-type-icon generic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"><path className="file-sheet" d="M6 2.75h8l4 4V21.25H6z" /><path className="file-fold" d="M14 2.75v4h4" /><path d="M9 9h6M9 12h6M9 15h4" /></svg></span>;
}

function PanelHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return <header className="detail-panel-heading"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2>{description && <span>{description}</span>}</div></header>;
}

function CollapsibleSettingsPanel({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = `special-settings-${id}`;

  return (
    <section className={`detail-panel special-settings-panel${open ? " open" : ""}`}>
      <header className="detail-panel-heading">
        <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((current) => !current)}>
          <span><span className="eyebrow">{eyebrow}</span><span className="special-settings-panel-title">{title}</span></span>
          <span className="special-settings-panel-chevron"><Icon name="chevron" size={17} /></span>
        </button>
      </header>
      <div className="special-settings-panel-body" id={panelId} role="region" aria-label={title} aria-hidden={!open} inert={open ? undefined : true}>
        <div>{children}</div>
      </div>
    </section>
  );
}

const sidebarItems: { key: AdminSection; icon: IconName; label: string; badge?: number }[] = [
  { key: "overview",  icon: "file",    label: "Sipariş Ayrıntıları" },
  { key: "items",     icon: "list",    label: "Sipariş Kalemleri" },
  { key: "pricing",   icon: "tag",     label: "Güncel Ücret Belirle" },
  { key: "payment",   icon: "card",    label: "Ödeme" },
  { key: "messages",  icon: "message", label: "Yazışma", badge: 2 },
  { key: "results",   icon: "chart",   label: "Analiz Sonuçları" },
  { key: "analyst",   icon: "user",    label: "Analizör İşlemleri" },
  { key: "delivery",  icon: "package", label: "Teslimat İşlemleri" },
  { key: "notes",     icon: "note",    label: "Görev/Görüşme Notları" },
  { key: "appointments", icon: "clock", label: "Randevu" },
  { key: "settings",  icon: "settings",label: "Özel Ayarlar" },
];

const adminSidebarItems = sidebarItems;
const analystSidebarItems = sidebarItems.filter((item) => ["overview", "items", "messages", "results", "delivery", "notes", "appointments"].includes(item.key));
const staffSidebarItems = sidebarItems.filter((item) => item.key !== "settings");

const DOT: Record<OrderStatusGroup, string> = { action: "state-dot action", active: "state-dot", completed: "state-dot completed", cancelled: "state-dot cancelled" };
const T_STATUS: Record<OrderStatusGroup, string> = { action: "t-status action", active: "t-status active", completed: "t-status completed", cancelled: "t-status cancelled" };

function openFile(file: { url?: string | null }) {
  if (file.url) window.open(file.url, "_blank", "noopener");
}

function DiscountModal({ orderCode, onClose, onSaved }: { orderCode: string; onClose: () => void; onSaved: (message: string) => void }) {
  const toast = useToast();
  const [code, setCode] = useState(() => `${orderCode.slice(0, 4)}${Math.floor(1000 + Math.random() * 9000)}`);
  const [type, setType] = useState<"percentage" | "amount">("percentage");
  const [value, setValue] = useState("10");
  const [expiresAt, setExpiresAt] = useState("");

  function save() {
    const numericValue = Number(value.replace(",", "."));
    if (!code.trim() || !Number.isFinite(numericValue) || numericValue <= 0 || !expiresAt) return;
    const normalized = code.trim().toUpperCase();
    createOrderDiscountCode(orderCode, { code: normalized, type, value: numericValue, expiresOn: trDateToIso(expiresAt) ?? expiresAt })
      .then(() => { onSaved(`${normalized} indirim kodu siparişe tanımlandı.`); onClose(); })
      .catch((error: Error) => toast.error(error.message));
  }

  const invalid = !code.trim() || Number(value.replace(",", ".")) <= 0 || !expiresAt;
  return <div className="admin-modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="admin-modal order-action-modal" role="dialog" aria-modal="true" aria-labelledby="discount-modal-title">
      <header className="admin-modal-head"><div><p className="eyebrow keep-case">{orderCode}</p><h2 id="discount-modal-title">İndirim kodu tanımla</h2></div><button className="admin-modal-close" onClick={onClose} aria-label="Kapat">×</button></header>
      <div className="admin-modal-body">
        <div className="admin-modal-grid-2">
          <div className="form-field"><label htmlFor="discount-code">İndirim kodu</label><input id="discount-code" value={code} onChange={(event) => setCode(event.target.value)} /></div>
          <div className="form-field"><label>İndirim türü</label><SystemDropdown value={type} onChange={(next) => setType(next as "percentage" | "amount")} options={[{ value: "percentage", label: "Yüzde" }, { value: "amount", label: "Sabit tutar" }]} /></div>
        </div>
        <div className="admin-modal-grid-2">
          <div className="form-field"><label htmlFor="discount-value">{type === "percentage" ? "İndirim oranı (%)" : "İndirim tutarı (TL)"}</label><input id="discount-value" inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} /></div>
          <div className="form-field"><label>Son kullanım tarihi</label><DatePicker value={expiresAt} onChange={setExpiresAt} placeholder="GG.AA.YYYY" /></div>
        </div>
        <p className="order-action-note">Kod yalnızca {orderCode} numaralı sipariş için geçerli olacaktır.</p>
      </div>
      <footer className="admin-modal-foot"><button className="btn-cancel" onClick={onClose}>Vazgeç</button><button className="btn-save" disabled={invalid} onClick={save}><Icon name="check" size={14} />Kodu tanımla</button></footer>
    </section>
  </div>;
}

function AssignmentModal({ orderCode, orderTitle, onClose, onSaved }: { orderCode: string; orderTitle: string; onClose: () => void; onSaved: (message: string) => void }) {
  const toast = useToast();
  const assignees = useResource(() => listTaskAssignees(), [], { demoInitial: demoAssignees });
  const assigneeOptions = (assignees.data ?? []).map((person) => ({ value: person.name.toLocaleUpperCase("tr"), label: person.name }));
  const [title, setTitle] = useState(`${orderCode} siparişini takip et`);
  const [assignee, setAssignee] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState(orderTitle);

  function save() {
    if (!title.trim() || !assignee || !dueDate) return;
    const person = (assignees.data ?? []).find((item) => item.name.toLocaleUpperCase("tr") === assignee);
    createOrderTask(orderCode, { title: title.trim(), assignee: { id: person?.id, name: person?.name ?? assignee }, dueOn: trDateToIso(dueDate), description: description.trim() })
      .then(() => { onSaved(`Görev ${assigneeOptions.find((item) => item.value === assignee)?.label ?? assignee} kullanıcısına atandı.`); onClose(); })
      .catch((error: Error) => toast.error(error.message));
  }

  return <div className="admin-modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="admin-modal order-action-modal" role="dialog" aria-modal="true" aria-labelledby="assignment-modal-title">
      <header className="admin-modal-head"><div><p className="eyebrow keep-case">{orderCode}</p><h2 id="assignment-modal-title">Görev ata</h2></div><button className="admin-modal-close" onClick={onClose} aria-label="Kapat">×</button></header>
      <div className="admin-modal-body">
        <div className="form-field"><label htmlFor="assignment-title">Görev başlığı</label><input id="assignment-title" value={title} onChange={(event) => setTitle(event.target.value)} /></div>
        <div className="admin-modal-grid-2">
          <div className="form-field"><label>Atanacak kişi</label><SystemDropdown value={assignee} onChange={setAssignee} options={assigneeOptions} placeholder="Kişi seçin…" searchable /></div>
          <div className="form-field"><label>Son tarih</label><DatePicker value={dueDate} onChange={setDueDate} placeholder="GG.AA.YYYY" /></div>
        </div>
        <div className="form-field"><label htmlFor="assignment-description">Açıklama</label><textarea id="assignment-description" rows={4} value={description} onChange={(event) => setDescription(event.target.value)} /></div>
      </div>
      <footer className="admin-modal-foot"><button className="btn-cancel" onClick={onClose}>Vazgeç</button><button className="btn-save" disabled={!title.trim() || !assignee || !dueDate} onClick={save}><Icon name="check" size={14} />Görevi oluştur</button></footer>
    </section>
  </div>;
}

type Audience = "admin" | "analizor" | "asistan" | "editor";

/* ─── Paylaşılan sipariş detay çalışma alanı ──────────────────── */
export function SharedOrderDetail({ audience = "admin", orderCode }: { audience?: Audience; orderCode: string }) {
  const scope = audience === "analizor" ? "analyst" : "staff";
  const state = useResource(() => getOrderDetail(orderCode, scope), [orderCode, scope], { demoInitial: () => demoOrderDetail(orderCode, scope) });
  if (state.error && "status" in state.error && state.error.status === 404) notFound();
  if (!state.data) return <div className="detail-page shared-order-detail order-detail"><ResourceStatus state={state} label="Sipariş" /></div>;
  return <OrderDetailWorkspace audience={audience} order={state.data} />;
}

function OrderDetailWorkspace({ audience, order }: { audience: Audience; order: OrderDetail }) {
  const orderCode = order.code;
  const orderTitle = order.title;
  const params  = useSearchParams();
  const pathname = usePathname();
  const [paymentMethod, setPaymentMethod] = useState<"transfer" | "card">("transfer");
  const [servicePrice, setServicePrice] = useState(order.price ? formatAmount(order.price, 2) : "");
  const [actionModal, setActionModal] = useState<"discount" | "assignment" | null>(null);
  const toast = useToast();
  const { isFav, toggle: toggleFavorite } = useFavorites();
  const favorite = isFav(orderCode);
  const favoritesOn = useFeature("favorites");
  // Fiyat bilgisi bayrağı (design.md §0.8): kapalı rollerde ücret/ödeme bölümleri ve tutarlar gösterilmez.
  const priceVisible = useFeature("price_visibility");
  const roleSidebarItems = audience === "analizor" ? analystSidebarItems : audience === "admin" ? adminSidebarItems : staffSidebarItems;
  const visibleSidebarItems = priceVisible ? roleSidebarItems : roleSidebarItems.filter((item) => item.key !== "pricing" && item.key !== "payment");
  // Adresteki bölüm yalnızca bu rolde görünen bölümlerden biriyse açılır; değilse genel bakış. Adres değişirse güncellenir.
  const requestedSection = params.get("section") ?? "";
  const fromQuery = (visibleSidebarItems.some((item) => item.key === requestedSection) ? requestedSection : "overview") as AdminSection;
  const [section, setSection] = useParamState<AdminSection>(fromQuery);
  const backHref = audience === "analizor" ? "/analizor/islerim" : audience === "asistan" ? "/asistan/siparisler" : audience === "editor" ? "/editor/siparisler" : "/admin/siparisler";

  useEffect(() => {
    if (!actionModal) return;
    function closeOnEscape(event: KeyboardEvent) { if (event.key === "Escape") setActionModal(null); }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [actionModal]);

  return (
      <div className="detail-page shared-order-detail order-detail">
        <header className="detail-hero admin-detail-hero">
          <div className="admin-hero-left">
            <div className="detail-title">
              <span className="detail-file-icon"><Icon name="file" size={22} /></span>
              <div>
                <div className="detail-title-topline">
                  <Link className="back-link detail-hero-back" href={backHref}><Icon name="back" size={14} />{audience === "analizor" ? "İşlerime dön" : "Siparişlere dön"}</Link>
                  <p className="eyebrow keep-case">{orderCode} · {formatDayTime(order.updatedAt)}</p>
                </div>
                <h1>{orderTitle}</h1>
              </div>
            </div>
            <div className="admin-hero-meta">
              <span className="admin-hero-status"><span className={DOT[order.statusGroup]} /><strong>{order.statusLabel}</strong></span>
              <span className="admin-hero-note">Siparişle ilgili detaylara sekmelere tıklayarak ulaşabilirsiniz.</span>
            </div>
          </div>
          <div className="admin-hero-actions">
            {favoritesOn && <button className={`admin-action-btn favorite-action${favorite ? " selected" : ""}`} aria-pressed={favorite} onClick={() => { toggleFavorite({ id: orderCode, label: orderTitle, code: orderCode, sub: audience === "analizor" ? "İşlerim" : "Sipariş", href: pathname }); toast.success(favorite ? "Sipariş favorilerden çıkarıldı." : "Sipariş favorilere eklendi."); }}><Icon name="star" size={15} />{favorite ? "Favorilerden Çıkar" : "Favorilere Ekle"}</button>}
            {priceVisible && <button className="admin-action-btn" onClick={() => setActionModal("discount")}><Icon name="percent" size={15} />İndirim Kodu Tanımla</button>}
            <button className="admin-action-btn accent" onClick={() => setActionModal("assignment")}><Icon name="assign" size={15} />Görev Ata</button>
          </div>
        </header>

        <div className="detail-workspace">
          <aside className="detail-sidebar">
            <p>Sipariş menüsü</p>
            <nav>
              {visibleSidebarItems.map((item) => {
                const badge = item.key === "messages" ? order.unreadMessageCount : undefined;
                return (
                  <button key={item.key} className={section === item.key ? "active" : ""} onClick={() => setSection(item.key)}>
                    <Icon name={item.icon} size={16} />{item.label}
                    {badge ? <i>{badge}</i> : <span />}
                  </button>
                );
              })}
            </nav>
          </aside>

          <section className="detail-content">
            {section === "overview"  && <OverviewSection order={order} onSection={setSection} priceVisible={priceVisible} sections={visibleSidebarItems.map((item) => item.key)} />}
            {audience === "admin" && section === "settings" && <SpecialSettingsSection orderCode={orderCode} orderTitle={orderTitle} />}
            {section === "items"     && <FilesSection orderCode={orderCode} />}
            {audience !== "analizor" && priceVisible && section === "pricing" && <PricingSection orderCode={orderCode} price={servicePrice} onSave={setServicePrice} />}
            {audience !== "analizor" && priceVisible && section === "payment" && <PaymentSection orderCode={orderCode} method={paymentMethod} onMethod={setPaymentMethod} price={servicePrice} />}
            {section === "messages"  && <MessagesSection orderCode={orderCode} />}
            {section === "results"   && <AnalysisResultsSection orderCode={orderCode} />}
            {audience !== "analizor" && section === "analyst" && <AnalystSection order={order} />}
            {section === "delivery"  && <DeliverySection orderCode={orderCode} />}
            {section === "notes"   && <NotesSection orderCode={orderCode} />}
            {section === "appointments" && <AdminAppointmentsSection orderCode={orderCode} />}
          </section>
        </div>
        {actionModal === "discount" && <DiscountModal orderCode={orderCode} onClose={() => setActionModal(null)} onSaved={toast.success} />}
        {actionModal === "assignment" && <AssignmentModal orderCode={orderCode} orderTitle={orderTitle} onClose={() => setActionModal(null)} onSaved={toast.success} />}
      </div>
  );
}

/* ─── Sipariş Ayrıntıları ─────────────────────────────────────── */
function OverviewSection({ order, onSection, priceVisible, sections }: { order: OrderDetail; onSection: (s: AdminSection) => void; priceVisible: boolean; sections: AdminSection[] }) {
  const files = useResource(() => listOrderFiles(order.code, "request"), [order.code], { demoInitial: () => demoFiles(order.code, "request") });
  return (
    <div className="detail-stack">
      <section className="detail-panel">
        <div className="detail-timeline six-steps">
          {(order.timeline ?? []).map((step) => (
            <div key={step.label} className={step.state === "pending" ? "" : step.state}>
              <span>{step.state === "done" && <Icon name="check" size={13} />}</span>
              <strong>{step.label}</strong><small>{(step.at ? formatShortDayTime(step.at) : step.note) || " "}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="detail-panel">
        <dl className="detail-facts">
          <div><dt>Müşteri Adı Soyadı</dt><dd className="order-detail-customer">{order.customer?.name ?? "—"}</dd></div>
          <div><dt>Sipariş Tarihi</dt><dd>{formatDay(order.createdAt)}</dd></div>
          <div><dt>Teslimat Tarihi</dt><dd>{isoToTrDate(order.deliveryDueOn) || "—"}</dd></div>
          {priceVisible && order.price && <div><dt>Ücretlendirme</dt><dd className="order-detail-paid"><MaskedNum>{formatAmount(order.price, 2)} TL ({order.price.paid ? "Ödendi" : "Ödenmedi"})</MaskedNum></dd></div>}
          <div><dt>Teslimat Şekli</dt><dd>{order.deliveryMethod ?? order.deliveryOption}</dd></div>
          <div><dt>Teslimat Süresi</dt><dd><MaskedNum>{order.deliveryDuration ?? order.deliveryOption}</MaskedNum></dd></div>
        </dl>
      </section>

      <section className="detail-panel">
        <PanelHeading eyebrow="DOSYALAR" title="Sipariş Dosyaları" />
        {!files.data ? <ResourceStatus state={files} label="Dosyalar" /> : <div className="admin-files-grid">
          {files.data.map((file, i) => (
            <div key={`${file.id}-${i}`} className="admin-file-row">
              <FileTypeIcon filename={file.name} />
              <div className="admin-file-info"><strong>{file.name}</strong><small>{(file.size / (1024 * 1024)).toFixed(2)} MB</small></div>
              <div className="admin-file-btns">
                <button aria-label="Önizle" onClick={() => openFile(file)}><Icon name="eye" size={15} /></button>
                <button aria-label="İndir" onClick={() => openFile(file)}><Icon name="download" size={15} /></button>
              </div>
            </div>
          ))}
        </div>}
      </section>

      <section className="detail-panel">
        <PanelHeading eyebrow="BAĞLANTI" title="İlgili Sipariş" />
        <div className="order-detail-table-scroll">
          <table className="admin-table">
            <thead><tr><th>ID</th><th>Sipariş Kodu</th><th>Başlık</th>{priceVisible && <th>Ücret</th>}<th>Oluşturulma</th><th>Durum</th></tr></thead>
            <tbody>{(order.linkedOrders ?? []).map((linked) => <tr key={linked.code}>
              <td>{linked.id ?? "—"}</td>
              <td><strong className="order-detail-code">{linked.code}</strong></td>
              <td>{linked.title}</td>
              {priceVisible && <td className="order-detail-numeric"><MaskedNum>{linked.price ? `${formatAmount(linked.price, 2)} TL` : "—"}</MaskedNum></td>}
              <td>{formatDay(linked.createdAt)}</td>
              <td><span className={T_STATUS[linked.statusGroup]}>{linked.statusLabel}</span></td>
            </tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="detail-panel">
        <PanelHeading eyebrow="HIZLI ERİŞİM" title="Bölümlere Git" />
        <div className="order-detail-quick-links">
          {(["items","pricing","payment","messages","results","analyst"] as AdminSection[]).filter((key) => sections.includes(key)).map((key) => {
            const item = sidebarItems.find((s) => s.key === key)!;
            return <button key={key} className="context-action" onClick={() => onSection(key)}><Icon name={item.icon} size={15} />{item.label}<Icon name="arrow" size={14} /></button>;
          })}
        </div>
      </section>
    </div>
  );
}

/* ─── Özel Ayarlar ───────────────────────────────────────────── */
const WORK_TYPES = ["Tez", "Makale", "Proje", "Derleme", "Seminer", "Sunum", "Rapor", "Diğer"];
const ORDER_STATUSES = ["Ücret Belirlendi", "Ödeme Yapıldı", "Yapılıyor", "Yapıldı", "Teslim Edildi", "Ek Analiz İstendi", "Transfer Onayı Bekliyor", "Transfer Reddedildi", "İptal Edildi"];
const DELIVERY_TYPES = ["Program çıktıları", "Tablolaştırılmış sonuçlar", "Tablolar ve akademik yorum"];
const DELIVERY_DURATIONS = ["12 saat"];

function SpecialSettingsSection({ orderCode, orderTitle }: { orderCode: string; orderTitle: string }) {
  const state = useResource(() => getOrderSettings(orderCode), [orderCode], { demoInitial: demoSettings });
  if (!state.data) return <div className="detail-stack special-settings"><ResourceStatus state={state} label="Özel ayarlar" /></div>;
  return <SpecialSettingsForm orderCode={orderCode} orderTitle={orderTitle} settings={state.data} />;
}

function SpecialSettingsForm({ orderCode, orderTitle, settings }: { orderCode: string; orderTitle: string; settings: OrderSettings }) {
  const toast = useToast();
  const linkedLabel = (code: string | null) => { const linked = settings.linkableOrders.find((item) => item.code === code); return linked ? `${linked.code} · ${linked.title}` : ""; };
  const relatedOrderOptions = settings.linkableOrders.map((item) => `${item.code} · ${item.title}`);
  const [workType, setWorkType] = useState(settings.workType ?? "");
  const [orderStatus, setOrderStatus] = useState(settings.status);
  const [deliveryType, setDeliveryType] = useState(settings.deliveryType);
  const [deliveryDuration, setDeliveryDuration] = useState(settings.deliveryDuration);
  const [deliveryDate, setDeliveryDate] = useState(isoToTrDate(settings.deliveryDate));
  const [createCertificate, setCreateCertificate] = useState(settings.certificate.enabled);
  const [certificateTitle, setCertificateTitle] = useState(settings.certificate.title);
  const [certificateName, setCertificateName] = useState(settings.certificate.name);
  const [certificateDate, setCertificateDate] = useState(isoToTrDate(settings.certificate.date));
  const [relatedOrder, setRelatedOrder] = useState(linkedLabel(settings.linkedOrderCode));

  function saveSettings() {
    updateOrderSettings(orderCode, {
      workType: workType || null, status: orderStatus, deliveryType, deliveryDuration, deliveryDate: trDateToIso(deliveryDate),
      certificate: { enabled: createCertificate, title: certificateTitle, name: certificateName, date: trDateToIso(certificateDate) },
      linkedOrderCode: relatedOrder ? relatedOrder.split(" · ")[0] : null,
    }).then(() => toast.success("Özel ayarlar kaydedildi.")).catch((error: Error) => toast.error(error.message));
  }

  return (
    <div className="detail-stack special-settings">
      <CollapsibleSettingsPanel id="order" eyebrow="SİPARİŞ" title="Sipariş Bilgileri">
        <div className="settings-panel-body form-grid">
          <div className="form-field"><label>Çalışma türü</label><CustomDropdown value={workType} onChange={setWorkType} options={WORK_TYPES} placeholder="Çalışma türünü seçin" /></div>
          <div className="form-field"><label>Sipariş durumu</label><CustomDropdown value={orderStatus} onChange={setOrderStatus} options={ORDER_STATUSES} /></div>
        </div>
      </CollapsibleSettingsPanel>

      <CollapsibleSettingsPanel id="invoice" eyebrow="FATURA" title="Fatura Durumu">
        <div className="special-settings-status"><span><Icon name="invoice" size={17} /></span><div><strong>{settings.invoice.status === "issued" ? "Fatura oluşturuldu" : "Fatura henüz oluşturulmamış"}</strong><small>{settings.invoice.status === "issued" ? "Sipariş için satış faturası oluşturuldu." : "Sipariş için oluşturulmuş bir satış faturası bulunmuyor."}</small></div><button type="button" disabled>Faturayı iptal et</button></div>
      </CollapsibleSettingsPanel>

      <CollapsibleSettingsPanel id="delivery" eyebrow="TESLİMAT" title="Teslimat Ayarları">
        <div className="settings-panel-body">
          <div className="form-grid">
            <div className="form-field"><label>Teslimat şekli</label><CustomDropdown value={deliveryType} onChange={setDeliveryType} options={DELIVERY_TYPES} /></div>
            <div className="form-field"><label>Teslimat süresi</label><CustomDropdown value={deliveryDuration} onChange={setDeliveryDuration} options={DELIVERY_DURATIONS} /></div>
          </div>
          <div className="form-field"><label htmlFor="special-delivery-date">Özel teslimat tarihi</label><DatePicker id="special-delivery-date" value={deliveryDate} onChange={setDeliveryDate} /></div>
        </div>
      </CollapsibleSettingsPanel>

      <CollapsibleSettingsPanel id="certificate" eyebrow="SERTİFİKA" title="İstatistiksel Analiz Sertifikası">
        <div className="settings-panel-body">
          <label className="special-settings-check"><input type="checkbox" checked={createCertificate} onChange={(event) => setCreateCertificate(event.target.checked)} /><span><strong>Sertifika oluştur</strong><small>Sipariş teslim edildiğinde sertifika indirme bağlantısı görünür.</small></span></label>
          <div className="form-field"><label htmlFor="certificate-project">Proje / çalışma adı</label><input id="certificate-project" value={orderTitle} readOnly /></div>
          <div className="form-field"><label htmlFor="certificate-title">Başlık (unvan)</label><input id="certificate-title" value={certificateTitle} onChange={(event) => setCertificateTitle(event.target.value)} /></div>
          <div className="form-grid">
            <div className="form-field"><label htmlFor="certificate-name">Adı – soyadı</label><input id="certificate-name" value={certificateName} onChange={(event) => setCertificateName(event.target.value)} /></div>
            <div className="form-field"><label htmlFor="certificate-date">Tarih</label><DatePicker id="certificate-date" value={certificateDate} onChange={setCertificateDate} /></div>
          </div>
        </div>
      </CollapsibleSettingsPanel>

      <CollapsibleSettingsPanel id="related-order" eyebrow="BAĞLANTI" title="Bağlantılı Sipariş">
        <div className="settings-panel-body"><div className="form-field"><label>İlişkili sipariş</label><CustomDropdown value={relatedOrder} onChange={setRelatedOrder} options={relatedOrderOptions} placeholder="Sipariş seçin" /></div></div>
        <footer className="settings-actions"><span className="settings-note">Değişiklikler kaydedilene kadar müşteriye yansımaz.</span><button className="settings-save" type="button" onClick={saveSettings}><Icon name="settings" size={16} />Değişiklikleri kaydet</button></footer>
      </CollapsibleSettingsPanel>
    </div>
  );
}

/* ─── Sipariş Kalemleri ───────────────────────────────────────── */
function FilesSection({ orderCode }: { orderCode: string }) {
  const [fileFilter, setFileFilter] = useState<"all" | "customer" | "expert">("all");
  const files = useResource(() => listOrderFiles(orderCode, "work"), [orderCode], { demoInitial: () => demoFiles(orderCode, "work") });
  // Bu oturumda yüklenenler "Uzman · Şimdi" olarak gösterilir.
  const [justUploaded, setJustUploaded] = useState<Set<OrderFile["id"]>>(new Set());
  const [uploadMessage, setUploadMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const workFiles = files.data ?? [];
  const owner = (file: OrderFile) => file.uploadedBy.role === "customer" ? "customer" : "expert";
  const visible = workFiles.filter((f) => fileFilter === "all" || owner(f) === fileFilter);

  function meta(file: OrderFile) {
    if (justUploaded.has(file.id)) return `Uzman · Şimdi · ${formatFileSize(file.size)}`;
    const when = isToday(file.uploadedAt) ? "Bugün" : formatDay(file.uploadedAt);
    return owner(file) === "customer" ? `Müşteri yükledi · ${when} · ${formatFileSize(file.size)}` : `Uzman tarafından · ${when} · ${formatFileSize(file.size)}`;
  }
  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    const valid = selected.filter((f) => f.size <= 25*1024*1024);
    e.target.value = "";
    if (valid.length) {
      uploadOrderFiles(orderCode, valid, "work").then((uploaded) => {
        setJustUploaded((current) => new Set([...current, ...uploaded.map((file) => file.id)]));
        files.setData((current) => [...uploaded, ...(current ?? [])]);
        setUploadMessage(valid.length !== selected.length ? { type: "error", text: "Bazı dosyalar 25 MB sınırını aşıyor." } : { type: "success", text: `${valid.length} dosya eklendi.` });
      }).catch((error: Error) => setUploadMessage({ type: "error", text: error.message }));
    } else if (selected.length) setUploadMessage({ type: "error", text: "Bazı dosyalar 25 MB sınırını aşıyor." });
  }
  return (
    <div className="detail-stack">
      <section className="detail-panel panel-direct" aria-label="Sipariş Kalemleri">
        <div className="file-toolbar">
          <div role="group">
            <button className={fileFilter==="all"      ? "active":""} onClick={()=>setFileFilter("all")}>Tümü · {workFiles.length}</button>
            <button className={fileFilter==="customer" ? "active":""} onClick={()=>setFileFilter("customer")}>Müşteri · {workFiles.filter(f=>owner(f)==="customer").length}</button>
            <button className={fileFilter==="expert"   ? "active":""} onClick={()=>setFileFilter("expert")}>Uzman · {workFiles.filter(f=>owner(f)==="expert").length}</button>
          </div>
          <input ref={fileInputRef} className="visually-hidden-file-input" type="file" multiple onChange={handleFiles} />
          <button className="upload-button" onClick={() => fileInputRef.current?.click()}><Icon name="upload" size={16} />Dosya yükle</button>
        </div>
        {uploadMessage && <p className={`file-upload-message ${uploadMessage.type}`} role="status">{uploadMessage.text}</p>}
        {!files.data ? <ResourceStatus state={files} label="Dosyalar" /> : <div className="work-files">
          {visible.map((file, i) => (
            <article key={`${file.id}-${i}`}><FileTypeIcon filename={file.name} /><div><strong>{file.name}</strong><small>{meta(file)}</small></div><button aria-label="İndir" onClick={() => openFile(file)}><Icon name="download" size={17} /></button></article>
          ))}
        </div>}
      </section>
      <div className="upload-zone clickable-upload" role="button" tabIndex={0} aria-label="Dosya seç" onClick={() => fileInputRef.current?.click()} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); fileInputRef.current?.click(); } }}><Icon name="upload" size={24} /><strong>Dosyanızı buraya bırakın</strong><span>Office, SPSS, PDF, görsel, video veya arşiv · En fazla 25 MB</span><span className="upload-drop-btn">Dosya seç</span></div>
    </div>
  );
}

/* ─── Güncel Ücret Belirle ────────────────────────────────────── */
function PricingSection({ orderCode, price, onSave }: { orderCode: string; price: string; onSave: (v: string) => void }) {
  const toast = useToast();
  const [draft, setDraft] = useState(price);
  function save() {
    const value = draft.trim();
    if (!value) return;
    updateOrderPrice(orderCode, parseTrAmount(value))
      .then(() => { onSave(value); toast.success("Güncel ücret kaydedildi."); })
      .catch((error: Error) => toast.error(error.message));
  }
  return (
    <section className="detail-panel panel-direct" aria-label="Güncel ücret belirle">
      <div className="pricing-body">
        <div className="pricing-row">
          <label htmlFor="service-price">Hizmet Bedeli</label>
          <div className="pricing-amount-wrap">
            <input id="service-price" type="text" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") save(); }} placeholder="0,00" />
            <span>TL</span>
          </div>
          <button className="pricing-save-btn" onClick={save}>
            Kaydet
          </button>
        </div>
      </div>
      <p className="pricing-note">Müşteriye gösterilen tutar: <strong><MaskedNum>{price} TL</MaskedNum></strong>. Teklifi kaydettiğinizde Ödeme sekmesi güncellenir ve müşteri bilgilendirilir.</p>
    </section>
  );
}

/* ─── Ödeme ───────────────────────────────────────────────────── */
function PaymentSection({ orderCode, method, onMethod, price }: { orderCode: string; method: "transfer" | "card"; onMethod: (v: "transfer" | "card") => void; price: string }) {
  const toast = useToast();
  const payment = useResource(() => getOrderPayment(orderCode), [orderCode], { demoInitial: () => demoPayment(orderCode) });
  const [approvalOpen, setApprovalOpen]   = useState(false);
  const [paymentApproved, setPaymentApproved] = useState(false);
  const [copiedField, setCopiedField] = useState<"iban" | "code" | null>(null);
  async function copyBankValue(field: "iban" | "code", value: string) {
    if (!await copyText(value)) return;
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(current => current === field ? null : current), 1800);
  }
  function approve() {
    confirmOrderPayment(orderCode)
      .then((updated) => { payment.setData(updated); setPaymentApproved(true); setApprovalOpen(false); })
      .catch((error: Error) => toast.error(error.message));
  }
  if (!payment.data) return <ResourceStatus state={payment} label="Ödeme" />;
  const { bankAccount, reference, receipt, payer, discount, title } = payment.data;
  return (
    <div className="payment-layout">
      <section className="detail-panel payment-main panel-direct" aria-label="Ödeme durumu">
        <div className="payment-method-switch">
          <div className="payment-tabs">
            <button className={method==="transfer" ? "active":""} onClick={()=>onMethod("transfer")}><Icon name="invoice" size={18} /><span>Havale / EFT</span><small>Banka transferi ve manuel onay</small></button>
            <button className={method==="card" ? "active":""} onClick={()=>onMethod("card")}><Icon name="card" size={18} /><span>Kredi kartı</span><small>Akbank 3D Secure</small></button>
          </div>
        </div>
        {method === "transfer" ? (
          <>
            <div className="bank-box">
              <h3>Banka bilgileri</h3>
              <dl>
                <div><dt>Adı Soyadı</dt><dd>{bankAccount.holder}</dd></div>
                <div><dt>Banka</dt><dd>{bankAccount.bank}</dd></div>
                <div><dt>IBAN</dt><dd><code>{bankAccount.iban}</code><button type="button" className={copiedField === "iban" ? "copied" : ""} onClick={() => void copyBankValue("iban", bankAccount.iban)}><Icon name={copiedField === "iban" ? "check" : "copy"} size={15} />{copiedField === "iban" ? "Kopyalandı" : "Kopyala"}</button></dd></div>
                <div><dt>Açıklama</dt><dd><code>{reference}</code><button type="button" className={copiedField === "code" ? "copied" : ""} onClick={() => void copyBankValue("code", reference)}><Icon name={copiedField === "code" ? "check" : "copy"} size={15} />{copiedField === "code" ? "Kopyalandı" : "Kopyala"}</button></dd></div>
              </dl>
              <div className={`receipt-upload${receipt ? "" : " receipt-upload-disabled"}`} role={receipt ? "button" : undefined} tabIndex={receipt ? 0 : undefined} onClick={() => { if (receipt) openFile(receipt); }}>
                <Icon name="upload" size={22} />
                <div><strong>{receipt ? receipt.name : "Dekont bekleniyor"}</strong><span>{receipt ? `Müşteri yükledi · ${formatDay(receipt.uploadedAt)}` : "Müşteri henüz dekont yüklemedi"}</span></div>
              </div>
            </div>
            <button className={`payment-contract-consent ${paymentApproved ? "accepted" : ""}`} type="button" onClick={() => setApprovalOpen(true)}>
              <span>{paymentApproved ? <Icon name="check" size={15} /> : ""}</span>
              <strong>Ödemeyi <u>manuel onaylayın</u></strong>
              <i>{paymentApproved ? "Onaylandı" : "Onayla"}</i>
            </button>
            <button className="pay-button" disabled={!paymentApproved}>Ödeme onaylandı — Analizi başlat <Icon name="arrow" size={16} /></button>
          </>
        ) : (
          <div className="secure-card-redirect">
            <span><Icon name="card" size={25} /></span>
            <div><p className="eyebrow keep-case">AKBANK 3D SECURE</p><h3>Kredi kartı ödemesi</h3><p>Müşteri Akbank 3D Secure üzerinden ödeme yapacak. Ödeme onaylandığında sistem otomatik bildirecek.</p></div>
          </div>
        )}
      </section>

      <aside className="payment-summary">
        <p className="eyebrow">ÖDEME ÖZETİ</p>
        <h2>{title}</h2>
        <dl className="payment-price-lines">
          <div><dt>Hizmet bedeli</dt><dd><MaskedNum>{price} TL</MaskedNum></dd></div>
          <div><dt>İndirim</dt><dd><MaskedNum>{formatAmount(discount)} TL</MaskedNum></dd></div>
        </dl>
        <dl className="payment-total"><div className="total"><dt>Toplam</dt><dd><MaskedNum>{price} TL</MaskedNum></dd></div></dl>
      </aside>

      {approvalOpen && (
        <AdminPaymentApprovalModal orderCode={reference} customerName={payer?.name ?? "—"} price={price} onClose={() => setApprovalOpen(false)} onAccept={approve} />
      )}
    </div>
  );
}

function AdminPaymentApprovalModal({ orderCode, customerName, price, onClose, onAccept }: { orderCode: string; customerName: string; price: string; onClose: () => void; onAccept: () => void }) {
  useEffect(() => { function h(e: KeyboardEvent) { if (e.key==="Escape") onClose(); } window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, [onClose]);
  return (
    <div className="legal-modal-backdrop" role="presentation">
      <section className="legal-modal order-payment-modal" role="dialog" aria-modal="true" aria-labelledby="admin-pay-title">
        <header><div><p>ÖDEME ONAY</p><h2 id="admin-pay-title">Ödemeyi Manuel Onayla</h2></div><button onClick={onClose} aria-label="Kapat">×</button></header>
        <div className="order-payment-modal-body">
          <p>Müşterinin banka havalesi ile ödeme yaptığını teyit ediyorsunuz.</p>
          <dl className="detail-facts order-payment-facts">
            <div><dt>Müşteri</dt><dd>{customerName}</dd></div>
            <div><dt>Tutar</dt><dd><MaskedNum>{price} TL</MaskedNum></dd></div>
            <div><dt>Sipariş Kodu</dt><dd>{orderCode}</dd></div>
          </dl>
        </div>
        <footer>
          <div><Icon name="card" size={18} /><span>Bu işlem geri alınamaz.</span></div>
          <div><button className="legal-cancel" onClick={onClose}>Vazgeç</button><button className="legal-accept" onClick={onAccept}>Ödemeyi Onayla</button></div>
        </footer>
      </section>
    </div>
  );
}

/* ─── Yazışma ─────────────────────────────────────────────────── */
/** Akışı gün başlıklarıyla gruplar ("Bugün", "31 Temmuz 2026"); API sırası (en yeni üstte) korunur. */
function groupByDay(items: OrderMessage[]) {
  const groups: { label: string; items: OrderMessage[] }[] = [];
  items.forEach((item) => {
    const label = isToday(item.createdAt) ? "Bugün" : formatDate(item.createdAt);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(item); else groups.push({ label, items: [item] });
  });
  return groups;
}

/** Gün başlıkları + öğeler; bu oturumda gönderilen mesajlar "Bugün" başlığının hemen altında. */
function threadNodes(items: OrderMessage[], sentNodes: React.ReactNode[], render: (item: OrderMessage) => React.ReactNode) {
  const nodes: React.ReactNode[] = [];
  const groups = groupByDay(items);
  if (sentNodes.length && groups[0]?.label !== "Bugün") nodes.push(<div className="thread-day" key="day-today"><span>Bugün</span></div>, ...sentNodes);
  groups.forEach((group, index) => {
    nodes.push(<div className="thread-day" key={`day-${index}`}><span>{group.label}</span></div>);
    if (index === 0 && group.label === "Bugün") nodes.push(...sentNodes);
    group.items.forEach((item) => nodes.push(render(item)));
  });
  return nodes;
}

function StaffThreadItem({ item, priceVisible }: { item: OrderMessage; priceVisible: boolean }) {
  if (item.kind === "note") return <div className="system-note"><Icon name="upload" size={13} />{item.body} <time>{formatTime(item.createdAt)}</time></div>;
  if (item.kind === "event" && item.event) {
    const offer = item.event.type === "offer";
    if (offer && !priceVisible) return null;
    return <details className={`system-event${offer ? " offer-event" : ""}`} open={offer || undefined}>
      <summary><span className="system-event-marker"><Icon name={offer ? "card" : "check"} size={14} /></span><div><small>Sistem hareketi</small><strong>{item.event.title}</strong><time>{formatTime(item.createdAt)}</time></div><i>Ayrıntılar</i></summary>
      <dl>
        {item.event.amount && <div><dt>Teklif tutarı</dt><dd><MaskedNum>{formatAmount(item.event.amount, 2)} TL</MaskedNum></dd></div>}
        {item.event.details.map((detail) => <div key={detail.label}><dt>{detail.label}</dt><dd>{/\d/.test(detail.value) ? <MaskedNum>{detail.value}</MaskedNum> : detail.value}</dd></div>)}
      </dl>
    </details>;
  }
  const author = item.author;
  if (author?.role === "customer") return <article className="customer-message"><div><strong>{author.name} <small>{formatTime(item.createdAt)}</small></strong><p>{item.body}</p></div></article>;
  return <article className="expert-message"><span>{author?.initials ?? author?.name.slice(0, 2).toLocaleUpperCase("tr")}</span><div><strong>{author?.name} <small>{formatTime(item.createdAt)}</small></strong><p>{item.body}</p></div></article>;
}

function MessagesSection({ orderCode }: { orderCode: string }) {
  const priceVisible = useFeature("price_visibility");
  const toast = useToast();
  const thread = useResource(() => listOrderMessages(orderCode), [orderCode], { demoInitial: () => demoMessages(orderCode) });
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  function send() {
    const t = message.trim();
    if (!t) return;
    sendOrderMessage(orderCode, t)
      .then((created) => { setSent((c) => [...c, created.body ?? t]); setMessage(""); toast.success("Mesaj gönderildi."); })
      .catch((error: Error) => toast.error(error.message));
  }
  const sentNodes = [...sent].reverse().map((msg, i) => (
    <article className="customer-message sent" key={`sent-${i}`}><div><strong>Admin <small>Şimdi</small></strong><p>{msg}</p><span className="message-delivery"><Icon name="check" size={12} />Gönderildi</span></div></article>
  ));
  return (
    <section className="detail-panel messages-panel panel-direct" aria-label="Sipariş yazışmaları">
      <div className="message-composer">
        <label htmlFor="admin-msg">Admin Mesajı</label>
        <textarea id="admin-msg" value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => { if (e.key==="Enter" && (e.ctrlKey||e.metaKey)) send(); }} placeholder="Müşteriye veya uzmana mesaj gönderin…" />
        <div><MessageTemplatePicker onSelect={setMessage} /><button className="send" type="button" onClick={send} disabled={!message.trim()}>Gönder <Icon name="arrow" size={15} /></button></div>
      </div>
      {!thread.data ? <ResourceStatus state={thread} label="Yazışmalar" /> : <div className="messages-thread">
        {threadNodes(thread.data, sentNodes, (item) => <StaffThreadItem key={item.id} item={item} priceVisible={priceVisible} />)}
      </div>}
    </section>
  );
}

type AppointmentEntry = { date: string; time: string; duration: string; channel: string; title: string };
const CHANNEL_LABELS: Record<OrderAppointment["channel"], string> = { google_meet: "Google Meet", zoom: "Zoom", phone: "Telefon" };
const DURATION_MINUTES: Record<string, number> = { "30 dakika": 30, "45 dakika": 45, "1 saat": 60 };
const durationLabel = (minutes: number) => minutes === 60 ? "1 saat" : `${minutes} dakika`;

function AdminAppointmentsSection({ orderCode }: { orderCode: string }) {
  const toast = useToast();
  const list = useResource(() => listOrderAppointments(orderCode), [orderCode], { demoInitial: demoAppointments });
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<AppointmentEntry>({ date: "", time: "", duration: "30 dakika", channel: "Google Meet", title: "" });

  function addAppointment() {
    if (!draft.date || !draft.time || !draft.title.trim()) return;
    const channel = (Object.keys(CHANNEL_LABELS) as OrderAppointment["channel"][]).find((key) => CHANNEL_LABELS[key] === draft.channel) ?? "google_meet";
    createOrderAppointment(orderCode, { startsAt: `${trDateToIso(draft.date)}T${draft.time}:00+03:00`, durationMinutes: DURATION_MINUTES[draft.duration] ?? 30, channel, title: draft.title })
      .then((created) => {
        list.setData((current) => [...(current ?? []), created]);
        setDraft({ date: "", time: "", duration: "30 dakika", channel: "Google Meet", title: "" });
        setAdding(false);
      })
      .catch((error: Error) => toast.error(error.message));
  }

  return <section className="detail-panel panel-direct appointments-panel" aria-label="Müşteri görüşmeleri">
    <header className="detail-panel-heading appointment-panel-heading"><div><p className="eyebrow">GÖRÜŞMELER</p><h2>Müşteri randevuları</h2><span>Bu sipariş için müşteriyle planlanan çevrim içi görüşmeler.</span></div><button type="button" className="admin-action-btn" onClick={() => setAdding((value) => !value)}><Icon name="plus" size={14} />{adding ? "Vazgeç" : "Görüşme oluştur"}</button></header>
    {adding && <div className="appointment-create-form">
      <div className="form-field"><label>Tarih</label><DatePicker value={draft.date} onChange={(date) => setDraft((current) => ({ ...current, date }))} /></div>
      <div className="form-field"><label htmlFor="appointment-time">Saat</label><input id="appointment-time" type="time" value={draft.time} onChange={(event) => setDraft((current) => ({ ...current, time: event.target.value }))} /></div>
      <div className="form-field"><label>Süre</label><CustomDropdown value={draft.duration} onChange={(duration) => setDraft((current) => ({ ...current, duration }))} options={["30 dakika", "45 dakika", "1 saat"]} /></div>
      <div className="form-field"><label>Kanal</label><CustomDropdown value={draft.channel} onChange={(channel) => setDraft((current) => ({ ...current, channel }))} options={["Google Meet", "Zoom", "Telefon"]} /></div>
      <div className="form-field appointment-title-field"><label htmlFor="appointment-title">Görüşme başlığı</label><input id="appointment-title" value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} placeholder="Örn. Analiz öncesi değerlendirme" /></div>
      <button type="button" className="appointment-save-btn" onClick={addAppointment} disabled={!draft.date || !draft.time || !draft.title.trim()}>Görüşmeyi kaydet</button>
    </div>}
    {!list.data ? <ResourceStatus state={list} label="Görüşmeler" /> : <div className="appointment-list">
      {list.data.map((appointment, index) => {
        const { day, month } = dayAndMonth(appointment.startsAt);
        return <article className="appointment-card" key={`${appointment.id}-${index}`}><div className="appointment-date"><strong>{day}</strong><span>{month}</span></div><div><span>{formatTime(appointment.startsAt)} · {durationLabel(appointment.durationMinutes)} · {CHANNEL_LABELS[appointment.channel]}</span><h3>{appointment.title}</h3><p>Müşteri ile çevrim içi görüşme</p></div><span className="appointment-status"><Icon name="check" size={13} />Planlandı</span></article>;
      })}
    </div>}
  </section>;
}

/* ─── Analiz Sonuçları ────────────────────────────────────────── */
function ResultUploadBlock({ orderCode, category, title, tone, emptyText }: { orderCode: string; category: "delivery" | "analyst_report"; title: string; tone: "amber" | "teal"; emptyText: string }) {
  const toast = useToast();
  const files = useResource(() => listOrderFiles(orderCode, category), [orderCode, category], { demoInitial: () => demoFiles(orderCode, category) });
  const inputRef = useRef<HTMLInputElement>(null);
  function handle(e: React.ChangeEvent<HTMLInputElement>) {
    const valid = Array.from(e.target.files ?? []).filter((f) => f.size <= 50*1024*1024);
    e.currentTarget.value = "";
    if (!valid.length) return;
    uploadOrderFiles(orderCode, valid, category)
      .then((uploaded) => files.setData((current) => [...(current ?? []), ...uploaded]))
      .catch((error: Error) => toast.error(error.message));
  }
  const list = files.data ?? [];
  return (
    <div className="result-subsection">
      <div className="result-subsection-head">
        <strong>{title}</strong>
        <input ref={inputRef} className="visually-hidden-file-input" type="file" multiple onChange={handle} />
        <button className="upload-button order-compact-upload" onClick={() => inputRef.current?.click()}><Icon name="upload" size={14} />Dosya Yükle</button>
      </div>
      {!files.data ? <ResourceStatus state={files} label="Dosyalar" /> : list.length === 0 ? (
        <p className={`result-empty-box ${tone} clickable-upload`} role="button" tabIndex={0} onClick={() => inputRef.current?.click()} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); inputRef.current?.click(); } }}>{emptyText}</p>
      ) : (
        <div className="result-file-list">
          {list.map((f, i) => (
            <div key={`${f.id}-${i}`} className="result-file-row"><FileTypeIcon filename={f.name} /><div><strong>{f.name}</strong><small>{formatFileSize(f.size)}</small></div><button aria-label="İndir" onClick={() => openFile(f)}><Icon name="download" size={15} /></button></div>
          ))}
        </div>
      )}
    </div>
  );
}

function AnalysisResultsSection({ orderCode }: { orderCode: string }) {
  return (
    <section className="detail-panel panel-direct" aria-label="Teslimat raporları">
      <ResultUploadBlock orderCode={orderCode} category="delivery" title="Teslimat Dosyası" tone="amber" emptyText="Teslimat dosyası eklenmemiştir. Dosya seçmek için bu alana tıklayın." />
      <ResultUploadBlock orderCode={orderCode} category="analyst_report" title="Analizör Raporu" tone="teal" emptyText="Analizör dosyası eklenmemiştir. Dosya seçmek için bu alana tıklayın." />
    </section>
  );
}

/* ─── Görev / Görüşme Notları ────────────────────────────────── */
type TaskDraft = { assignee: string; board: string; description: string; response: string; deadline: string };

function NotesSection({ orderCode }: { orderCode: string }) {
  const toast = useToast();
  const analysts = useResource(() => listAssignableAnalysts(), [], { demoInitial: demoAssignableAnalysts });
  const analystNames = (analysts.data ?? []).map((person) => person.name.toLocaleUpperCase("tr"));
  const tasks = useResource(() => listOrderTasks(orderCode), [orderCode], { demoInitial: demoTasks });
  const notes = useResource(() => listOrderNotes(orderCode), [orderCode], { demoInitial: demoNotes });
  const emptyDraft = (): TaskDraft => ({ assignee: analystNames[0] ?? "", board: "", description: "", response: "", deadline: "" });
  const [tab,           setTab]          = useState<"task" | "meeting">("task");
  const [adding,        setAdding]       = useState(false);
  const [draft,         setDraft]        = useState<TaskDraft>(emptyDraft);
  const [noteText,      setNoteText]     = useState("");

  function saveTask() {
    if (!draft.description.trim()) return;
    const person = (analysts.data ?? []).find((item) => item.name.toLocaleUpperCase("tr") === draft.assignee);
    createOrderTask(orderCode, { assignee: { id: person?.id, name: draft.assignee }, board: draft.board, description: draft.description, response: draft.response, dueOn: trDateToIso(draft.deadline) })
      .then((created) => {
        tasks.setData((current) => [...(current ?? []), created]);
        setDraft(emptyDraft());
        setAdding(false);
        toast.success("Görev kaydedildi.");
      })
      .catch((error: Error) => toast.error(error.message));
  }

  function removeTask(task: OrderTask) {
    deleteOrderTask(orderCode, task.id)
      .then(() => tasks.setData((current) => (current ?? []).filter((item) => item.id !== task.id)))
      .catch((error: Error) => toast.error(error.message));
  }

  function saveMeetingNote() {
    const text = noteText.trim();
    if (!text) return;
    createOrderNote(orderCode, text)
      .then((created: OrderNote) => {
        notes.setData((current) => [created, ...(current ?? [])]);
        setNoteText("");
        toast.success("Görüşme notu eklendi.");
      })
      .catch((error: Error) => toast.error(error.message));
  }

  function fmtDeadline(v?: string | null) { return isoToTrDate(v) || "—"; }

  return (
    <div className="detail-panel">
      <div className="order-tab-heading-wrap">
        <div className="notes-tab-bar">
          <button className={tab === "task"    ? "active" : ""} onClick={() => setTab("task")}>Görev</button>
          <button className={tab === "meeting" ? "active" : ""} onClick={() => setTab("meeting")}>Görüşme Notları</button>
        </div>
        {tab === "task" && <button className="notes-add-btn" type="button" onClick={() => setAdding((v) => !v)}>
          <Icon name="plus" size={14} />{adding ? "Vazgeç" : "Görev ekle"}
        </button>}
      </div>

      {/* ── Görev sekmesi ── */}
      {tab === "task" && (
        <div className="order-tab-content-wrap">
          <div className="notes-tab-body">

            {adding && (
              <div className="notes-add-form">
                <div className="notes-add-grid">
                  {/* Atanan Kullanıcı — custom portal dropdown */}
                  <CustomDropdown
                    value={draft.assignee}
                    onChange={(v) => setDraft((d) => ({ ...d, assignee: v }))}
                    options={analystNames}
                    placeholder="Kullanıcı seçin…"
                  />
                  {/* Pano Adı */}
                  <input className="notes-input" placeholder="Pano Adı" value={draft.board} onChange={(e) => setDraft((d) => ({ ...d, board: e.target.value }))} />
                  {/* Açıklama */}
                  <input className="notes-input" placeholder="Açıklama" value={draft.description} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} />
                  {/* Cevap */}
                  <input className="notes-input" placeholder="Cevap" value={draft.response} onChange={(e) => setDraft((d) => ({ ...d, response: e.target.value }))} />
                  {/* Bitirme Zamanı — custom portal takvim */}
                  <DatePicker
                    value={draft.deadline}
                    onChange={(v) => setDraft((d) => ({ ...d, deadline: v }))}
                    placeholder="GG.AA.YYYY"
                  />
                </div>
                <div className="notes-form-footer">
                  <button className="notes-form-cancel" type="button" onClick={() => { setAdding(false); setDraft(emptyDraft()); }}>Vazgeç</button>
                  <button className="notes-form-save" type="button" onClick={saveTask} disabled={!draft.description.trim()}>Kaydet</button>
                </div>
              </div>
            )}

            <div className="order-detail-table-scroll">
              <table className="notes-table">
                <thead>
                  <tr>
                    <th>Atanan Kullanıcılar</th>
                    <th>Pano Adı</th>
                    <th>Açıklama</th>
                    <th>Cevap</th>
                    <th>Bitirme Zamanı</th>
                    <th className="order-task-actions-column" />
                  </tr>
                </thead>
                <tbody>
                  {(tasks.data ?? []).length === 0 && (
                    <tr><td colSpan={6}><div className="notes-empty">{tasks.error ? tasks.error.message : "Görev ataması mevcut değildir."}</div></td></tr>
                  )}
                  {(tasks.data ?? []).map((task) => (
                    <tr key={task.id}>
                      <td className="order-task-assignee">{task.assignee.name}</td>
                      <td>{task.board || "—"}</td>
                      <td>{task.description}</td>
                      <td>{task.response || "—"}</td>
                      <td>{fmtDeadline(task.dueOn)}</td>
                      <td><button className="notes-task-remove" type="button" onClick={() => removeTask(task)} aria-label="Görevi sil">×</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Görüşme Notları sekmesi ── */}
      {tab === "meeting" && (
        <div className="order-tab-content-wrap">
          <div className="notes-tab-body">
            <div className="meeting-form">
              <textarea
                className="meeting-textarea"
                placeholder="Görüşme notunuzu buraya yazın…"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && e.ctrlKey) saveMeetingNote(); }}
              />
              <button className="meeting-save-btn" type="button" onClick={saveMeetingNote} disabled={!noteText.trim()}>
                Not ekle
              </button>
            </div>

            <div className="meeting-notes-list">
              {(notes.data ?? []).length === 0 && (
                <div className="meeting-notes-empty">{notes.error ? notes.error.message : "Henüz görüşme notu eklenmedi."}</div>
              )}
              {(notes.data ?? []).map((note) => (
                <div key={note.id} className="meeting-note-item">
                  <div className="meeting-note-meta">
                    <span>{note.author.name}</span>
                    {formatDayTime(note.createdAt)}
                  </div>
                  <p className="meeting-note-text">{note.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Generic portal dropdown (sistem cs-* kalıbı) ───────────── */
function CustomDropdown({ value, onChange, options, placeholder = "Seçin…" }: {
  value: string; onChange: (v: string) => void; options: string[]; placeholder?: string;
}) {
  const [open,    setOpen]   = useState(false);
  const [menuPos, setMenuPos]= useState({ top: 0, left: 0, width: 200 });
  const btnRef  = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function h(e: MouseEvent) {
      if (btnRef.current  && !btnRef.current.contains(e.target as Node) &&
          menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    }
    function esc(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("mousedown", h); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", esc); };
  }, []);
  function openMenu() {
    if (btnRef.current) { const r = cssRect(btnRef.current); setMenuPos({ top: r.bottom + 4, left: r.left, width: r.width }); }
    setOpen((o) => !o);
  }
  return (
    <div className="cs-wrap">
      <button ref={btnRef} type="button" className={`cs-trigger${open ? " open" : ""}`} aria-expanded={open} aria-haspopup="listbox" onClick={openMenu}>
        <span className={!value ? "cs-placeholder" : undefined}>{value || placeholder}</span>
        <span className="cs-arrow" aria-hidden="true">▾</span>
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <div ref={menuRef} className="cs-panel special-settings-dropdown-panel order-floating-panel" role="listbox" style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}>
          {options.map((opt) => (
            <button key={opt} type="button" role="option" aria-selected={opt === value} className={`cs-option${opt === value ? " active" : ""}`} onClick={() => { onChange(opt); setOpen(false); }}>{opt}</button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
}

/* ─── Analizör İşlemleri: dropdown ───────────────────────────── */
function AnalystDropdown({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 200 });
  const btnRef  = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function h(e: MouseEvent) {
      if (
        btnRef.current  && !btnRef.current.contains(e.target as Node) &&
        menuRef.current && !menuRef.current.contains(e.target as Node)
      ) setOpen(false);
    }
    function esc(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", esc); };
  }, []);

  function openMenu() {
    if (btnRef.current) {
      const r = cssRect(btnRef.current);
      setMenuPos({ top: r.bottom + 4, left: r.left, width: r.width });
    }
    setOpen((o) => !o);
  }

  return (
    <div className="analyst-dropdown-wrap">
      <button ref={btnRef} type="button" className={`analyst-dropdown-btn ${open ? "open" : ""}`} aria-expanded={open} aria-haspopup="listbox" onClick={openMenu}>
        {value || "Analizör Seçin"}<NavCaret />
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <div ref={menuRef} className="analyst-dropdown-menu order-floating-panel" role="listbox" style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}>
          {options.map((a) => (
            <button key={a} type="button" role="option" aria-selected={a === value} className={a === value ? "active-opt" : ""} onClick={() => { onChange(a); setOpen(false); }}>{a}</button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
}

/* ─── Analizör İşlemleri: takvim seçici ──────────────────────── */
function DateRangePicker({ value, onChange }: { value: { start: Date; end: Date }; onChange: (v: { start: Date; end: Date }) => void }) {
  const [open,      setOpen]     = useState(false);
  const [phase,     setPhase]    = useState<"start" | "end">("start");
  const [tempStart, setTempStart]= useState<Date | null>(null);
  const [hover,     setHover]    = useState<Date | null>(null);
  const [viewYear,  setViewYear] = useState(value.start.getFullYear());
  const [viewMonth, setViewMonth]= useState(value.start.getMonth());
  const [popupPos,  setPopupPos] = useState({ top: 0, left: 0, width: 310 });
  const btnRef   = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function h(e: MouseEvent) {
      if (
        btnRef.current   && !btnRef.current.contains(e.target as Node) &&
        popupRef.current && !popupRef.current.contains(e.target as Node)
      ) { setOpen(false); reset(); }
    }
    function esc(e: KeyboardEvent) { if (e.key === "Escape") { setOpen(false); reset(); } }
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", esc); };
  }, []);

  function openCalendar() {
    if (btnRef.current) {
      const r = cssRect(btnRef.current);
      setPopupPos({ top: r.bottom + 6, left: r.left, width: 300 });
    }
    setViewYear(value.start.getFullYear());
    setViewMonth(value.start.getMonth());
    setOpen((o) => !o);
  }

  function reset() { setPhase("start"); setTempStart(null); setHover(null); }
  function fmt(d: Date) { return `${String(d.getDate()).padStart(2,"0")}.${String(d.getMonth()+1).padStart(2,"0")}.${d.getFullYear()}`; }
  function sameDay(a: Date, b: Date) { return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate(); }

  function handleDay(day: Date) {
    if (phase === "start") { setTempStart(day); setPhase("end"); return; }
    const s = tempStart!;
    const [start, end] = day >= s ? [s, day] : [day, s];
    onChange({ start, end }); reset(); setOpen(false);
  }

  function effectiveRange() {
    if (phase === "end" && tempStart) {
      const e = hover || tempStart;
      return tempStart <= e ? { start: tempStart, end: e } : { start: e, end: tempStart };
    }
    return value;
  }

  const daysInMonth = new Date(viewYear, viewMonth+1, 0).getDate();
  const firstDow    = (() => { const d = new Date(viewYear, viewMonth, 1).getDay(); return d===0 ? 6 : d-1; })();
  const today       = new Date();
  const MONTHS      = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const range       = effectiveRange();

  function dayClass(day: Date) {
    const cls = ["cal-day"];
    if (sameDay(day, today)) cls.push("today-mark");
    if (range) {
      const isS = sameDay(day, range.start), isE = sameDay(day, range.end);
      if (isS && isE) { cls.push("range-start"); cls.push("range-end"); }
      else if (isS) cls.push("range-start");
      else if (isE) cls.push("range-end");
      else if (day > range.start && day < range.end) cls.push("in-range");
    }
    return cls.join(" ");
  }

  function prevMonth() { if (viewMonth===0) { setViewMonth(11); setViewYear(y=>y-1); } else setViewMonth(m=>m-1); }
  function nextMonth() { if (viewMonth===11) { setViewMonth(0); setViewYear(y=>y+1); } else setViewMonth(m=>m+1); }

  const popup = (
    <div ref={popupRef} className="date-picker-popup order-floating-panel" style={{ top: popupPos.top, left: popupPos.left, width: popupPos.width }}>
      <div className="cal-header">
        <button type="button" onClick={prevMonth}>‹</button>
        <strong>{MONTHS[viewMonth]} {viewYear}</strong>
        <button type="button" onClick={nextMonth}>›</button>
      </div>
      <div className="cal-weekdays">{["Pt","Sa","Ça","Pe","Cu","Ct","Pz"].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="cal-grid">
        {Array.from({ length: firstDow }, (_, i) => <div key={`e${i}`} className="cal-day empty" />)}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = new Date(viewYear, viewMonth, i+1);
          return (
            <button key={i} type="button" className={dayClass(day)}
              onMouseEnter={() => phase==="end" && setHover(day)}
              onMouseLeave={() => setHover(null)}
              onClick={() => handleDay(day)}>
              {i+1}
            </button>
          );
        })}
      </div>
      <p className="cal-hint">{phase === "end" ? "Bitiş tarihini seçin" : "Başlangıç tarihini seçin"}</p>
    </div>
  );

  return (
    <div className="date-range-wrap">
      <button ref={btnRef} type="button" className={`date-range-btn ${open ? "open" : ""}`} onClick={openCalendar}>
        <span>{fmt(value.start)} – {fmt(value.end)}</span>
        <Icon name="clock" size={15} />
      </button>
      {open && typeof document !== "undefined" && createPortal(popup, document.body)}
    </div>
  );
}

/* ─── Teslimat İşlemleri ──────────────────────────────────────── */
const DEFAULT_MESSAGE = "Sayın hocam istenilen analizler ekte sunulmuştur. Ek istek analizlerinizi sistem üzerinden girebilirsiniz. eistatistik'i tercih ettiğiniz için teşekkür eder çalışmalarınızda yanınızda olduğumuzu hatırlatırız.";
type StagedFile = { name: string; size: string; file: File };

function DeliverySection({ orderCode }: { orderCode: string }) {
  const toast = useToast();
  const [tab,           setTab]           = useState<"customer" | "analyst">("customer");
  const [files,         setFiles]         = useState<StagedFile[]>([]);
  const [dragOver,      setDragOver]      = useState(false);
  const [message,       setMessage]       = useState(DEFAULT_MESSAGE);
  const [videoUrl,      setVideoUrl]      = useState("");
  const [videos,        setVideos]        = useState<string[]>([]);
  const [done,          setDone]          = useState(false);
  const [analystFiles,  setAnalystFiles]  = useState<StagedFile[]>([]);
  const [analystDragOver, setAnalystDragOver] = useState(false);
  const [analystDone,   setAnalystDone]   = useState(false);
  const fileInputRef        = useRef<HTMLInputElement>(null);
  const analystFileInputRef = useRef<HTMLInputElement>(null);

  const stage = (list: FileList) => Array.from(list).filter((f) => f.size <= 500*1024*1024).map((f) => ({ name: f.name, size: formatFileSize(f.size), file: f }));

  function addFiles(list: FileList | null) {
    if (!list) return;
    const staged = stage(list);
    setFiles((cur) => [...cur, ...staged]);
    setDone(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setDragOver(false);
    addFiles(e.dataTransfer.files);
  }

  function removeFile(i: number) { setFiles((cur) => cur.filter((_, j) => j !== i)); setDone(false); }

  function addAnalystFiles(list: FileList | null) {
    if (!list) return;
    const staged = stage(list);
    setAnalystFiles((cur) => [...cur, ...staged]);
    setAnalystDone(false);
  }

  function handleAnalystDrop(e: React.DragEvent) {
    e.preventDefault(); setAnalystDragOver(false);
    addAnalystFiles(e.dataTransfer.files);
  }

  function removeAnalystFile(i: number) { setAnalystFiles((cur) => cur.filter((_, j) => j !== i)); setAnalystDone(false); }

  function addVideo() {
    const url = videoUrl.trim();
    if (!url) return;
    setVideos((cur) => [...cur, url]);
    setVideoUrl("");
  }

  function removeVideo(i: number) { setVideos((cur) => cur.filter((_, j) => j !== i)); }

  function submit() {
    createOrderDelivery(orderCode, { message, videoUrls: videos, files: files.map((item) => item.file) })
      .then(() => { setDone(true); toast.success("Teslimat dosyaları eklendi."); })
      .catch((error: Error) => toast.error(error.message));
  }

  function submitAnalystFiles() {
    uploadOrderFiles(orderCode, analystFiles.map((item) => item.file), "analyst_file")
      .then(() => { setAnalystDone(true); toast.success("Analiz dosyaları kaydedildi."); })
      .catch((error: Error) => toast.error(error.message));
  }

  const canSubmit = files.length > 0 || videos.length > 0;

  return (
    <div className="detail-panel">
      <div className="order-tab-heading-wrap">
        <button className="delivery-cancel-btn" type="button" onClick={() => { setFiles([]); setVideos([]); setMessage(DEFAULT_MESSAGE); setDone(false); }}>
          İptal Et
        </button>

        <div className="delivery-tab-bar">
          <button className={tab === "customer" ? "active" : ""} onClick={() => setTab("customer")}>Müşteri Teslimat Dosyaları</button>
          <button className={tab === "analyst"  ? "active" : ""} onClick={() => setTab("analyst")}>Analizör Dosyaları</button>
        </div>
      </div>

      {tab === "customer" && (
        <div className="order-tab-content-wrap">
          <div className="delivery-tab-body">

            {/* Upload zone */}
            <div>
              <p className="delivery-field-label">Teslimat Dosyaları Ekle</p>
              <input ref={fileInputRef} className="visually-hidden-file-input" type="file" multiple onChange={(e) => addFiles(e.target.files)} />
              <div
                className={`delivery-drop-zone clickable-upload ${dragOver ? "drag-over" : ""}`}
                role="button" tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInputRef.current?.click(); } }}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                aria-label="Dosya yükle alanı"
              >
                <Icon name="file" size={26} />
                <strong>Dosyaları buraya bırakın</strong>
                <span>Office, SPSS, PDF, görsel, video veya arşiv · En fazla 25 MB</span>
                <span className="upload-drop-btn">Dosya seç</span>
              </div>
              {files.length > 0 && (
                <div className="delivery-file-list">
                  {files.map((f, i) => (
                    <div key={i} className="delivery-file-row">
                      <FileTypeIcon filename={f.name} />
                      <div><strong>{f.name}</strong><small>{f.size}</small></div>
                      <button type="button" onClick={() => removeFile(i)} aria-label={`${f.name} kaldır`}><Icon name="x" size={14} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Message */}
            <div>
              <p className="delivery-field-label">Teslimat Mesajı</p>
              <textarea className="delivery-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={4} />
            </div>

            {/* YouTube link */}
            <div>
              <p className="delivery-field-label">Sesli Teslimat Dosyası</p>
              <div className="delivery-video-row">
                <input
                  className="delivery-video-input"
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addVideo(); } }}
                  placeholder="Bağlantı Adresi(YouTube)"
                />
                <button className="delivery-video-add" type="button" onClick={addVideo} disabled={!videoUrl.trim()} aria-label="Video ekle">+</button>
              </div>
              {videos.length > 0 && (
                <div className="delivery-video-list">
                  {videos.map((url, i) => (
                    <div key={i} className="delivery-video-item">
                      <span className="delivery-video-icon" aria-hidden="true">
                        <svg width={14} height={14} viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V9a8.27 8.27 0 0 0 4.84 1.55V7.1a4.85 4.85 0 0 1-1.07-.41z"/></svg>
                      </span>
                      <span className="delivery-video-url">{url}</span>
                      <button type="button" onClick={() => removeVideo(i)} aria-label="Videoyu kaldır">×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit */}
            <button
              type="button"
              className={`delivery-submit-btn ${done ? "done" : ""}`}
              onClick={submit}
              disabled={!canSubmit}
            >
              {done
                ? <><Icon name="check" size={17} />Teslimat Tamamlandı</>
                : "Teslimat Dosyalarını Ekle"}
            </button>
          </div>
        </div>
      )}

      {tab === "analyst" && (
        <div className="order-tab-content-wrap">
          <div className="delivery-tab-body">
            <div>
              <p className="delivery-field-label">Analiz Dosyalarını Ekle</p>
              <input ref={analystFileInputRef} className="visually-hidden-file-input" type="file" multiple onChange={(e) => addAnalystFiles(e.target.files)} />
              <div
                className={`delivery-drop-zone clickable-upload ${analystDragOver ? "drag-over" : ""}`}
                role="button" tabIndex={0}
                onClick={() => analystFileInputRef.current?.click()}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); analystFileInputRef.current?.click(); } }}
                onDragOver={(e) => { e.preventDefault(); setAnalystDragOver(true); }}
                onDragLeave={() => setAnalystDragOver(false)}
                onDrop={handleAnalystDrop}
                aria-label="Analizör dosyası yükle alanı"
              >
                <Icon name="file" size={26} />
                <strong>Dosyaları buraya bırakın</strong>
                <span>Office, SPSS, PDF, görsel, video veya arşiv · En fazla 25 MB</span>
                <span className="upload-drop-btn">Dosya seç</span>
              </div>
              {analystFiles.length > 0 && (
                <div className="delivery-file-list">
                  {analystFiles.map((f, i) => (
                    <div key={i} className="delivery-file-row">
                      <FileTypeIcon filename={f.name} />
                      <div><strong>{f.name}</strong><small>{f.size}</small></div>
                      <button type="button" onClick={() => removeAnalystFile(i)} aria-label={`${f.name} kaldır`}><Icon name="x" size={14} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className={`delivery-submit-btn ${analystDone ? "done" : ""}`}
              onClick={submitAnalystFiles}
              disabled={analystFiles.length === 0}
            >
              {analystDone
                ? <><Icon name="check" size={17} />Dosyalar Kaydedildi</>
                : "Dosyaları Kaydet"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Analizör İşlemleri: ana bileşen ────────────────────────── */
const isoToLocalDate = (iso: string) => { const [year, month, day] = iso.slice(0, 10).split("-").map(Number); return new Date(year, month - 1, day); };
const localDateToIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
/** Analizör ücreti gösterimi ("0.0", "150.5"). */
const feeLabel = (entry: AnalystAssignment) => { const value = Number(entry.fee?.amount ?? 0); return Number.isInteger(value) ? value.toFixed(1) : String(value); };

function AnalystSection({ order }: { order: OrderDetail }) {
  const toast = useToast();
  const priceVisible = useFeature("price_visibility");
  const analysts = useResource(() => listAssignableAnalysts(), [], { demoInitial: demoAssignableAnalysts });
  const log = useResource(() => listAnalystAssignments(order.code), [order.code], { demoInitial: demoAssignments });
  const options = (analysts.data ?? []).map((person) => person.name.toLocaleUpperCase("tr"));
  const [tab,       setTab]       = useState<"assign" | "review">("assign");
  const [analyst,   setAnalyst]   = useState((order.analyst?.name ?? "").toLocaleUpperCase("tr"));
  const [fee,       setFee]       = useState("");
  const [dateRange, setDateRange] = useState(() => ({ start: isoToLocalDate(order.createdAt), end: order.deliveryDueOn ? isoToLocalDate(order.deliveryDueOn) : isoToLocalDate(order.createdAt) }));

  function save() {
    const person = (analysts.data ?? []).find((item) => item.name.toLocaleUpperCase("tr") === analyst);
    if (!person) return;
    createAnalystAssignment(order.code, { analystId: person.id, fee: priceVisible ? (fee || "0") : undefined, startsOn: localDateToIso(dateRange.start), endsOn: localDateToIso(dateRange.end) })
      .then((created) => { log.setData((current) => [created, ...(current ?? [])]); toast.success("Analizör ataması kaydedildi."); })
      .catch((error: Error) => toast.error(error.message));
  }

  return (
    <section className="detail-panel">
      <div className="analyst-tabs-bar">
        <button className={tab==="assign" ? "active":""} onClick={() => setTab("assign")}>Analizör Ata</button>
        <button className={tab==="review" ? "active":""} onClick={() => setTab("review")}>Analizör Değerlendirme</button>
      </div>

      {tab === "assign" && (
        <>
          <div className="analyst-form">
            <div className="analyst-field">
              <label>Analizör Adı</label>
              <AnalystDropdown value={analyst} options={options} onChange={setAnalyst} />
            </div>
            {priceVisible && <div className="analyst-field">
              <label>Analizör Ücreti</label>
              <div className="analyst-price-wrap">
                <input type="number" value={fee} onChange={(e) => setFee(e.target.value)} placeholder="0.0" min="0" step="0.01" />
                <span>₺</span>
              </div>
            </div>}
            <div className="analyst-field">
              <label>Başlama ve Bitirme Zamanı</label>
              <DateRangePicker value={dateRange} onChange={setDateRange} />
            </div>
            <button type="button" className="analyst-save-btn" onClick={save}>
              Kaydet
            </button>
          </div>

          <div className="analyst-log-wrap">
            <table className="analyst-log-table">
              <thead>
                <tr>
                  <th>Analizör Adı</th>
                  {priceVisible && <th>Analizör Ücreti</th>}
                  <th>Atanma Zamanı</th>
                  <th>Başlama ve Bitirme Zamanı</th>
                </tr>
              </thead>
              <tbody>
                {(log.data ?? []).map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.analyst.name.toLocaleUpperCase("tr")}</td>
                    {priceVisible && <td><MaskedNum>{feeLabel(entry)}</MaskedNum></td>}
                    <td>{formatDayTime(entry.assignedAt)}</td>
                    <td>{isoToTrDate(entry.startsOn)} – {isoToTrDate(entry.endsOn)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "review" && (
        <div className="order-review-placeholder">
          Analizör değerlendirme bölümü yakında kullanıma açılacak.
        </div>
      )}
    </section>
  );
}
