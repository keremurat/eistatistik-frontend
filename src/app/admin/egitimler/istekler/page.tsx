"use client";

import { useMemo, useState } from "react";
import { AdminShell } from "../../AdminShell";
import { demoRequests, listCourseRequests, updateCourseRequest, type CourseRequest, type CourseRequestStatus } from "@/lib/api/coursePurchases";
import { formatNumericDate, formatTime } from "@/lib/api/education";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../../components/ResourceStatus";

type RequestStatus = CourseRequestStatus;
type Filter = "all" | RequestStatus;
type EducationRequest = CourseRequest;

const statusMeta: Record<RequestStatus, { label: string; detail: string }> = {
  new: { label: "Yeni istek", detail: "Henüz incelenmedi" },
  reviewing: { label: "İnceleniyor", detail: "Değerlendirmede" },
  completed: { label: "Sonuçlandı", detail: "İşlem tamamlandı" },
};

const tabs: { key: Filter; label: string }[] = [
  { key: "all", label: "Tüm istekler" },
  { key: "new", label: "Yeni" },
  { key: "reviewing", label: "İncelenen" },
  { key: "completed", label: "Sonuçlanan" },
];

export default function EducationRequestsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<EducationRequest | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const state = useResource(() => listCourseRequests(), [], { demoInitial: demoRequests });
  const requests = useMemo(() => state.data ?? [], [state.data]);
  const open = (item: EducationRequest) => { setReviewNote(""); setSelected(item); };
  const counts = useMemo(() => ({ all: requests.length, new: requests.filter(item => item.status === "new").length, reviewing: requests.filter(item => item.status === "reviewing").length, completed: requests.filter(item => item.status === "completed").length }), [requests]);
  const visible = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("tr");
    return requests.filter(item => (filter === "all" || item.status === filter) && (!normalized || [item.user.name, item.user.email, item.body, ...item.ownedCourses].some(value => value.toLocaleLowerCase("tr").includes(normalized))));
  }, [filter, query, requests]);

  return <AdminShell><div className="education-requests-page">
    <header className="orders-hero admin-education-hero"><div><div className="orders-title"><h1>Eğitim İstekleri</h1><span className="orders-count">{counts.all} istek</span></div></div></header>
    <nav className="order-tabs admin-education-tabs" aria-label="Eğitim isteği durumları">{tabs.map(tab => <button key={tab.key} className={filter === tab.key ? "active" : ""} onClick={() => setFilter(tab.key)}>{tab.label}<span>{counts[tab.key]}</span></button>)}</nav>
    <ResourceStatus state={state} label="Eğitim istekleri" />
    <section className="orders-board"><section className="orders-toolbar admin-education-toolbar"><label className="orders-search"><span aria-hidden="true">⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Kullanıcı, eğitim veya istek metni ara…"/></label><span className="result-count">{visible.length} istek gösteriliyor</span></section>
    <section className="education-request-list"><div className="education-request-scroll"><div className="education-request-head"><span>Kullanıcı</span><span>Mevcut eğitimler</span><span>İstek metni</span><span>Eklenme zamanı</span><span>Durum</span><span>İşlem</span></div>{visible.length ? visible.map(item => <article className="education-request-row" key={item.id} onClick={() => open(item)}>
      <div className="education-request-user"><span>{item.user.name.split(" ").map(part => part[0]).join("").slice(0,2)}</span><div><strong>{item.user.name}</strong><small>#{String(item.id).padStart(3,"0")} · {item.user.email}</small></div></div>
      <div className="education-owned-list">{item.ownedCourses.length ? item.ownedCourses.map(course => <span key={course}>{course}</span>) : <small>Henüz eğitim yok</small>}</div>
      <p className="education-request-copy">{item.body}</p><time>{formatNumericDate(item.createdAt)} · {formatTime(item.createdAt)}</time>
      <div className={`education-request-status ${item.status}`}><i/><div><strong>{statusMeta[item.status].label}</strong><small>{statusMeta[item.status].detail}</small></div></div>
      <button className="education-row-action" onClick={event => { event.stopPropagation(); open(item); }}>İncele <span aria-hidden="true">→</span></button>
    </article>) : <div className="orders-empty">Filtrelerle eşleşen eğitim isteği bulunamadı.</div>}</div></section></section>
    {selected && <div className="dm-backdrop" role="presentation" onMouseDown={() => setSelected(null)}><section className="dm-modal education-request-modal" role="dialog" aria-modal="true" aria-labelledby="education-request-title" onMouseDown={event => event.stopPropagation()}><header className="dm-header"><div><p className="eyebrow">EĞİTİM İSTEĞİ · #{selected.id}</p><h2 id="education-request-title">{selected.user.name}</h2></div><button className="dm-close-btn" onClick={() => setSelected(null)} aria-label="Kapat">×</button></header><div className="dm-body"><dl><div><dt>Kullanıcı</dt><dd>{selected.user.name}<small>{selected.user.email}</small></dd></div><div><dt>Mevcut eğitimler</dt><dd>{selected.ownedCourses.join(", ") || "Henüz eğitim yok"}</dd></div><div><dt>Eklenme zamanı</dt><dd>{formatNumericDate(selected.createdAt)} · {formatTime(selected.createdAt)}</dd></div></dl><div className="education-request-full"><span>İSTEK METNİ</span><p>{selected.body}</p></div><label><span>İnceleme notu</span><textarea value={reviewNote} onChange={event => setReviewNote(event.target.value)} placeholder="Ekip için değerlendirme notu ekleyin…"/></label></div><footer className="dm-footer"><button className="dm-btn secondary" onClick={() => setSelected(null)}>Kapat</button><button className="dm-btn primary" onClick={() => { const id = selected.id; setSelected(null); updateCourseRequest(id, { status: "reviewing", reviewNote: reviewNote.trim() || undefined }).then(state.reload).catch(() => undefined); }}>İncelemeye al</button></footer></section></div>}
  </div></AdminShell>;
}
