"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../../AdminShell";
import { SystemDropdown } from "../../../components/SystemDropdown";
import { demoArchive, listArchivedPurchases, unarchiveCoursePurchase, type ArchivedPurchase, type ArchiveStatus } from "@/lib/api/coursePurchases";
import { formatNumericDate, formatTime } from "@/lib/api/education";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../../components/ResourceStatus";

type Filter = "all" | ArchiveStatus;
type ArchiveRecord = ArchivedPurchase;

const statusMeta: Record<ArchiveStatus, { label: string; detail: string }> = {
  cancelled: { label: "İptal edildi", detail: "Kayıt kapatıldı" },
  completed: { label: "Tamamlandı", detail: "Ödeme yapıldı" },
  expired: { label: "Erişim sona erdi", detail: "Süre tamamlandı" },
};

const tabs: { key: Filter; label: string }[] = [{ key: "all", label: "Tüm kayıtlar" }, { key: "cancelled", label: "İptal edilen" }, { key: "completed", label: "Tamamlanan" }, { key: "expired", label: "Süresi dolan" }];
const money = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });

export default function EducationArchivePage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [education, setEducation] = useState("all");
  const [restore, setRestore] = useState<ArchiveRecord | null>(null);
  const state = useResource(() => listArchivedPurchases(), [], { demoInitial: demoArchive });
  const records = useMemo(() => state.data ?? [], [state.data]);
  const educationOptions = useMemo(() => Array.from(new Set(records.map(item => item.course.title))), [records]);
  const counts = useMemo(() => ({ all: records.length, cancelled: records.filter(item => item.status === "cancelled").length, completed: records.filter(item => item.status === "completed").length, expired: records.filter(item => item.status === "expired").length }), [records]);
  const visible = useMemo(() => { const normalized = query.trim().toLocaleLowerCase("tr"); return records.filter(item => (filter === "all" || item.status === filter) && (education === "all" || item.course.title === education) && (!normalized || [item.code, item.student.name, item.student.email, item.course.title].some(value => value.toLocaleLowerCase("tr").includes(normalized)))); }, [education, filter, query, records]);

  return <AdminShell><div className="education-archive-page">
    <header className="orders-hero admin-education-hero"><div><div className="orders-title"><h1>Eğitim Arşivi</h1><span className="orders-count">{counts.all} kayıt</span></div></div></header>
    <nav className="order-tabs admin-education-tabs" aria-label="Arşiv durumları">{tabs.map(tab => <button key={tab.key} className={filter === tab.key ? "active" : ""} onClick={() => setFilter(tab.key)}>{tab.label}<span>{counts[tab.key]}</span></button>)}</nav>
    <ResourceStatus state={state} label="Arşiv kayıtları" />
    <section className="orders-board"><section className="orders-toolbar admin-education-toolbar"><label className="orders-search"><span aria-hidden="true">⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Sipariş kodu, kursiyer veya eğitim ara…"/></label><label className="admin-education-select"><span>Eğitim</span><SystemDropdown ariaLabel="Eğitim filtresi" value={education} onChange={setEducation} options={[{ value: "all", label: "Tüm eğitimler" }, ...educationOptions.map(option => ({ value: option, label: option }))]} /></label><span className="result-count">{visible.length} kayıt gösteriliyor</span></section>
    <section className="education-archive-list"><div className="education-archive-scroll"><div className="education-archive-head"><span>Kayıt</span><span>Kursiyer</span><span>Eğitim</span><span>Kayıt tarihi</span><span>Başlangıç ve bitiş</span><span>Durum</span><span>Ücret</span><span>İşlem</span></div>{visible.length ? visible.map(item => <article className="education-archive-row" key={item.code}>
      <div className="education-registration"><span>EDU</span><div><strong>{item.code}</strong><small>Arşiv kaydı</small></div></div><div className="education-student"><strong>{item.student.name}</strong><small>{item.student.email}</small></div><div className="education-name"><strong>{item.course.title}</strong><small>{item.course.formatLabel}</small></div><time>{formatNumericDate(item.registeredAt)} · {formatTime(item.registeredAt)}</time><span className="education-access-period">{formatNumericDate(item.accessStartsOn)} — {formatNumericDate(item.accessEndsOn)}</span><div className={`education-request-status ${item.status}`}><i/><div><strong>{statusMeta[item.status].label}</strong><small>{statusMeta[item.status].detail}</small></div></div><strong className="education-price">{item.price ? money.format(Number(item.price.amount)) : "—"}</strong><div className="education-archive-actions"><Link href={`/admin/egitimler/satin-alinan/${item.code}`} aria-label={`${item.code} kaydını görüntüle`}>Görüntüle</Link><button onClick={() => setRestore(item)} aria-label={`${item.code} kaydını arşivden çıkar`}>↺</button></div>
    </article>) : <div className="orders-empty">Filtrelerle eşleşen arşiv kaydı bulunamadı.</div>}</div></section></section>
    {restore && <div className="dm-backdrop" role="presentation" onMouseDown={() => setRestore(null)}><section className="dm-modal education-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="restore-title" onMouseDown={event => event.stopPropagation()}><header className="dm-header"><div><p className="eyebrow">ARŞİV İŞLEMİ</p><h2 id="restore-title">Kaydı arşivden çıkar</h2></div><button className="dm-close-btn" onClick={() => setRestore(null)} aria-label="Kapat">×</button></header><div className="dm-body"><p><strong>{restore.code}</strong> numaralı {restore.course.title} kaydı yeniden aktif eğitim kayıtları listesine taşınacak.</p><p>Bu işlem eğitim erişimini otomatik olarak açmaz; erişim durumunu kayıt detayından ayrıca yönetebilirsiniz.</p></div><footer className="dm-footer"><button className="dm-btn secondary" onClick={() => setRestore(null)}>Vazgeç</button><button className="dm-btn primary" onClick={() => { const code = restore.code; setRestore(null); unarchiveCoursePurchase(code).then(state.reload).catch(() => undefined); }}>Arşivden çıkar</button></footer></section></div>}
  </div></AdminShell>;
}
