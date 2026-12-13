"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Fragment, useState } from "react";
import { AdminShell } from "../../../AdminShell";
import { MessageTemplatePicker } from "../../../../components/MessageTemplatePicker";
import { useToast } from "../../../../components/ToastProvider";
import { ResourceStatus } from "../../../../components/ResourceStatus";
import { demoCoursePurchase, demoCoursePurchaseThread, getCoursePurchase, listPurchaseThread, sendPurchaseMessage, type CoursePurchaseDetail } from "@/lib/api/coursePurchases";
import { formatLongDate, formatTime, formatTl, groupThread, type ThreadItem } from "@/lib/api/education";
import { useResource } from "@/lib/api/useResource";

type Section = "overview" | "payment" | "messages" | "content" | "invoice" | "tasks" | "activity" | "products";

const statusText = {
  pending: { label: "Ödeme bekliyor", note: "Ücret belirlendi, ödeme yapılması bekleniyor." },
  active: { label: "Erişim aktif", note: "Kursiyer eğitim içeriklerine erişebilir." },
  cancelled: { label: "İptal edildi", note: "Eğitim erişimi kapatıldı." },
};

const sidebar: { key: Section; label: string; icon: string }[] = [
  { key: "overview", label: "Eğitim Detayları", icon: "book" },
  { key: "payment", label: "Ödeme İşlemleri", icon: "card" },
  { key: "messages", label: "Yazışma", icon: "message" },
  { key: "content", label: "Eğitim İçerikleri", icon: "play" },
  { key: "invoice", label: "Fatura", icon: "invoice" },
  { key: "tasks", label: "Görevler", icon: "check" },
];

function Icon({ name, size = 17 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    book: <><path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H20v16H7.5A3.5 3.5 0 0 0 4 21.5z"/><path d="M4 5.5v16M8 6h8M8 10h6"/></>,
    card: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></>,
    message: <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/>,
    play: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="m10 8 5 4-5 4z"/></>,
    invoice: <><path d="M6 2h9l4 4v16H6zM14 2v5h5M9 12h7M9 16h7"/></>,
    check: <><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/></>,
    back: <path d="m15 18-6-6 6-6"/>,
    star: <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>,
    percent: <><path d="m19 5-14 14"/><circle cx="7" cy="7" r="2"/><circle cx="17" cy="17" r="2"/></>,
    assign: <><circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M18 8v6M15 11h6"/></>,
    activity: <path d="M3 12h4l2-5 4 10 2-5h6"/>,
    products: <><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/></>,
    arrow: <path d="M5 12h14M13 6l6 6-6 6"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

/** Ekranın kayıt görünümü: API detayından türetilir. */
function toView(purchase: CoursePurchaseDetail) {
  return {
    status: purchase.status,
    student: purchase.student?.name ?? "Yeni kursiyer seçilecek",
    email: purchase.student?.email ?? "Henüz atanmadı",
    education: purchase.course.title,
    formatLabel: purchase.course.formatLabel,
    day: formatLongDate(purchase.registeredAt),
    time: purchase.draft ? "Taslak" : formatTime(purchase.registeredAt),
    price: purchase.price ? formatTl(purchase.price) : "—",
    access: purchase.accessLabel,
  };
}

const stamp = (iso: string) => `${formatLongDate(iso)} · ${formatTime(iso)}`;

function ThreadEntry({ item }: { item: ThreadItem }) {
  if (item.kind === "event") return <details className="system-event" open><summary><span className="system-event-marker"><Icon name="check" size={14}/></span><div><small>Sistem hareketi</small><strong>{item.title}</strong><time>{formatTime(item.occurredAt)}</time></div><i>Ayrıntılar</i></summary><dl>{item.details.map(detail => <div key={detail.label}><dt>{detail.label}</dt><dd>{detail.value}</dd></div>)}</dl></details>;
  if (item.author.side === "staff") return <article className="expert-message"><span>{item.author.initials}</span><div><strong>{item.author.name} <small>{formatTime(item.sentAt)}</small></strong><p>{item.body}</p></div></article>;
  return <article className="customer-message"><div><strong>{item.author.name} <small>{formatTime(item.sentAt)}</small></strong><p>{item.body}</p></div></article>;
}

function PanelTitle({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) {
  return <header className="education-panel-title"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>{action}</header>;
}

export default function AdminPurchasedEducationDetail() {
  return <AdminShell><PurchasedEducationDetailContent /></AdminShell>;
}

export function PurchasedEducationDetailContent({ basePath = "/admin/egitimler" }: { basePath?: string }) {
  const toast = useToast();
  const params = useParams<{ code: string }>();
  const query = useSearchParams();
  const requested = query.get("section") as Section | null;
  const [section, setSection] = useState<Section>(requested === "activity" || requested === "products" ? requested : "overview");
  const [message, setMessage] = useState("");
  const [sentMessages, setSentMessages] = useState<string[]>([]);
  const code = params.code;
  const resource = useResource(() => getCoursePurchase(code), [code], { demoInitial: () => demoCoursePurchase(code) });
  const thread = useResource(() => listPurchaseThread(code), [code], { demoInitial: () => demoCoursePurchaseThread(code) });
  const sendMessage = () => { const clean = message.trim(); if (!clean) return; sendPurchaseMessage(code, clean).then(() => { setSentMessages(current => [...current, clean]); setMessage(""); toast.success("Mesaj gönderildi."); }).catch((error: Error) => toast.error(error.message)); };
  const purchase = resource.data;
  if (!purchase) return <div className="detail-page shared-order-detail order-detail education-detail-page"><ResourceStatus state={resource} label="Eğitim kaydı" /></div>;
  const record = toView(purchase);
  const state = statusText[record.status];
  const { today, earlier } = groupThread(thread.data ?? []);

  return <div className="detail-page shared-order-detail order-detail education-detail-page">
    <header className="detail-hero admin-detail-hero">
      <div className="admin-hero-left"><div className="detail-title"><span className="detail-file-icon"><Icon name="book" size={21}/></span><div><div className="detail-title-topline"><Link className="back-link detail-hero-back" href={`${basePath}/satin-alinan`}><Icon name="back" size={14}/>Eğitim kayıtlarına dön</Link><p className="eyebrow keep-case">{code} · {record.day} · {record.time}</p></div><h1>{record.education}</h1></div></div><div className="admin-hero-meta"><span className={`education-detail-status ${record.status}`}><i/><strong>{state.label}</strong></span><span className="admin-hero-note">{record.student} · {state.note}</span></div></div>
      <div className="admin-hero-actions"><button className="admin-action-btn"><Icon name="star" size={15}/>Favorilere Ekle</button><button className="admin-action-btn"><Icon name="percent" size={15}/>İndirim Kodu Tanımla</button><button className="admin-action-btn accent"><Icon name="assign" size={15}/>Görev Ata</button></div>
    </header>

    <div className="detail-workspace"><aside className="detail-sidebar"><p>Eğitim menüsü</p><nav>{sidebar.map(item => <button key={item.key} className={section === item.key ? "active" : ""} onClick={() => setSection(item.key)}><Icon name={item.icon}/>{item.label}<span/></button>)}</nav></aside>
      <main className="detail-content">
        {section === "overview" && <div className="detail-stack"><section className="detail-panel"><PanelTitle eyebrow="KAYIT ÖZETİ" title="Eğitim detayları"/><dl className="education-detail-facts"><div><dt>Kursiyer</dt><dd>{record.student}<small>{record.email}</small></dd></div><div><dt>Eğitim</dt><dd>{record.education}<small>{record.formatLabel}</small></dd></div><div><dt>Video erişim süresi</dt><dd>{record.access}</dd></div><div><dt>Ücret</dt><dd>{record.price}</dd></div><div><dt>Ödeme durumu</dt><dd><span className={`education-inline-state ${record.status}`}>{state.label}</span></dd></div><div><dt>Sertifika</dt><dd>{purchase.certificateNote}</dd></div></dl></section><section className="detail-panel"><PanelTitle eyebrow="MÜFREDAT" title="Modül bilgisi"/><div className="education-module-list">{purchase.modules.map(module => <div key={module.title}><span>{String(module.position).padStart(2, "0")}</span><strong>{module.title}</strong><small>{module.lessonCount} ders</small></div>)}</div></section></div>}
        {section === "payment" && <section className="detail-panel"><PanelTitle eyebrow="ÖDEME" title="Ödeme işlemleri" action={<span className={`education-inline-state ${record.status}`}>{state.label}</span>}/><div className="education-payment-grid"><div><span>Eğitim bedeli</span><strong>{record.price}</strong><small>KDV dahil toplam tutar</small></div><div><span>Ödeme yöntemi</span><strong>{purchase.payment?.method === "transfer" ? "Havale / EFT" : purchase.payment?.method === "card" ? "Kredi kartı" : "Henüz seçilmedi"}</strong><small>Havale / EFT veya kredi kartı</small></div><div><span>İndirim</span><strong>{purchase.payment ? formatTl(purchase.payment.discount) : "—"}</strong><small>{purchase.payment?.discountNote}</small></div></div><div className="education-info-banner">Ödeme tamamlandığında erişim otomatik olarak açılır ve fatura süreci başlatılır.</div></section>}
        {section === "messages" && <section className="detail-panel messages-panel">
          <header className="detail-panel-heading"><div><p className="eyebrow">İLETİŞİM VE HAREKETLER</p><h2>Eğitim yazışmaları</h2><span>Kursiyer mesajları ve eğitimle ilgili sistem hareketleri tek kronolojide tutulur.</span></div></header>
          <div className="message-guidance"><span><Icon name="message" size={19}/></span><div><strong>Kursiyerle iletişim</strong><p>Bu alan yalnızca eğitim kaydıyla ilgili mesajlaşma ve bilgilendirmeler içindir.</p></div></div>
          <div className="message-composer"><label htmlFor="admin-education-message">Admin Mesajı</label><textarea id="admin-education-message" value={message} onChange={event => setMessage(event.target.value)} onKeyDown={event => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) sendMessage(); }} placeholder="Kursiyere mesajınızı yazın…"/><div><MessageTemplatePicker scope="education" onSelect={setMessage}/><button className="send" type="button" onClick={sendMessage} disabled={!message.trim()}>Gönder <Icon name="arrow" size={15}/></button></div></div>
          <div className="response-expectation"><Icon name="clock" size={16}/><span><strong>Yanıt süresi:</strong> Mesai saatlerinde ortalama 1 saat.</span></div>
          <div className="messages-thread"><div className="thread-day"><span>Bugün</span></div>
            {[...sentMessages].reverse().map((sent, index) => <article className="customer-message sent" key={`${sent}-${index}`}><div><strong>Admin <small>Şimdi</small></strong><p>{sent}</p><span className="message-delivery"><Icon name="check" size={12}/>Gönderildi</span></div></article>)}
            {today.map(item => <ThreadEntry key={item.id} item={item}/>)}
            {earlier.map(group => <Fragment key={group.day}><div className="thread-day"><span>{group.day}</span></div>{group.items.map(item => <ThreadEntry key={item.id} item={item}/>)}</Fragment>)}
          </div>
        </section>}
        {section === "content" && <section className="detail-panel"><PanelTitle eyebrow="İÇERİK YÖNETİMİ" title="Eğitim içerikleri" action={<button className="admin-action-btn">Erişimi yönet</button>}/><div className="education-info-banner">{record.status === "active" ? "Kursiyerin eğitim içeriklerine erişimi açık." : "İçerikler ödeme tamamlandıktan sonra kursiyere açılacak."}</div><div className="education-content-list">{purchase.contents.map(item => <div key={item.id}><span><Icon name={item.kind === "video" ? "play" : "invoice"}/></span><div><strong>{item.title}</strong><small>{item.kind === "video" ? `${item.count} video · ${item.durationMinutes} dk.` : `${item.count} doküman`}</small></div><button>İncele</button></div>)}</div></section>}
        {section === "invoice" && <section className="detail-panel"><PanelTitle eyebrow="FATURA" title="Fatura bilgileri"/>{purchase.invoice ? <div className="education-content-list"><div><span><Icon name="invoice"/></span><div><strong>{purchase.invoice.number}</strong><small>PDF fatura</small></div><a className="admin-action-btn" href={purchase.invoice.url}>İndir</a></div></div> : <div className="education-empty-state"><Icon name="invoice" size={28}/><strong>Henüz fatura oluşturulmadı</strong><p>Fatura, ödeme onaylandıktan sonra bu alanda görüntülenecek.</p></div>}</section>}
        {section === "tasks" && <section className="detail-panel"><PanelTitle eyebrow="OPERASYON" title="Görevler" action={<button className="admin-action-btn accent"><Icon name="assign"/>Yeni görev</button>}/><div className="education-task-list">{purchase.tasks.map(task => <article key={task.id}><span className={task.done ? "done" : undefined}><Icon name="check"/></span><div><strong>{task.title}</strong><small>{task.assignee && task.dueAt ? `${task.assignee} · ${formatLongDate(task.dueAt)} ${formatTime(task.dueAt)}` : task.note}</small></div><em>{task.done ? "Tamamlandı" : "Bekliyor"}</em></article>)}</div></section>}
        {section === "activity" && <section className="detail-panel"><PanelTitle eyebrow="KAYIT GEÇMİŞİ" title="Aktivite"/><div className="education-activity-list">{purchase.activity.map(item => <div key={item.id}><i/><div><strong>{item.title}</strong><small>{item.occurredAt === purchase.registeredAt ? `${record.day} · ${record.time}` : stamp(item.occurredAt)}</small></div></div>)}</div></section>}
        {section === "products" && <section className="detail-panel"><PanelTitle eyebrow="ÜRÜNLER" title="Eğitime ürün ata" action={<button className="admin-action-btn accent"><Icon name="products"/>Ürün ata</button>}/>{purchase.products.length ? <div className="education-content-list">{purchase.products.map(product => <div key={product.id}><span><Icon name="products"/></span><div><strong>{product.title}</strong><small>{product.kind === "document" ? "Doküman" : product.kind === "module" ? "Ek modül" : "Mentörlük saati"}</small></div></div>)}</div> : <div className="education-empty-state"><Icon name="products" size={28}/><strong>Atanmış ek ürün yok</strong><p>Bu eğitim kaydına doküman, mentörlük saati veya ek modül atayabilirsiniz.</p></div>}</section>}
      </main>
    </div>
  </div>;
}
