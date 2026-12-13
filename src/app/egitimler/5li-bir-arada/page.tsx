"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { EducationIcon, EducationShell } from "../EducationShell";
import { MessageTemplatePicker } from "../../components/MessageTemplatePicker";
import { useToast } from "../../components/ToastProvider";
import { ResourceStatus } from "../../components/ResourceStatus";
import { demoCourse, demoEnrollmentThread, formatTime, formatTl, getCourse, groupThread, listEnrollmentThread, quoteEnrollmentDiscount, sendEnrollmentMessage, type CourseDetail, type DiscountQuote, type ThreadItem } from "@/lib/api/education";
import { useResource } from "@/lib/api/useResource";

const SLUG = "5li-bir-arada";

type Tab = "overview" | "curriculum" | "payment" | "messages" | "content" | "invoice";

function educationSections(course: CourseDetail): { key: Tab; label: string; icon: "book" | "file" | "card" | "message" | "play"; badge?: string; locked?: boolean }[] {
  const unpaid = course.enrollment?.status !== "active";
  return [
    { key: "overview", label: "Genel bakış", icon: "book" },
    { key: "curriculum", label: "Müfredat", icon: "file", badge: String(course.moduleCount) },
    { key: "payment", label: "Ödeme", icon: "card", badge: course.enrollment?.status === "payment_pending" ? "1" : undefined },
    { key: "messages", label: "Yazışmalar", icon: "message" },
    { key: "content", label: "Eğitim içerikleri", icon: "play", locked: unpaid },
    { key: "invoice", label: "Fatura", icon: "file", locked: unpaid },
  ];
}

export default function EducationDetailPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [method, setMethod] = useState<"transfer" | "card">("transfer");
  const state = useResource(() => getCourse(SLUG), [], { demoInitial: () => demoCourse(SLUG) as CourseDetail });
  const course = state.data;

  if (!course) return <EducationShell><ResourceStatus state={state} label="Eğitim" /></EducationShell>;
  const enrollmentCode = course.enrollment?.code ?? "";

  return <EducationShell>
    <Link className="back-link" href="/egitimler/katalog">Eğitim kataloğuna dön</Link>
    <section className="course-detail-hero">
      <div className="course-detail-art"><span>{course.cover.value}</span><small>{course.cover.caption}</small></div>
      <div className="course-detail-intro"><p className="eyebrow light">{course.format === "live" ? "CANLI" : "KENDİ HIZINDA"}{course.enrollment ? ` · ${course.enrollment.code}` : ""}</p><h1>{course.title}</h1><p>{course.description}</p><ul><li>{course.lessonCount} ders</li><li>{course.videoHours} saat video</li><li>{course.accessLabel} erişim</li><li>{course.moduleCount} modül</li></ul></div>
      <aside><span>PAKET FİYATI</span><strong>{course.price ? formatTl(course.price) : "—"}</strong><small>{course.enrollment?.statusLabel}</small><button onClick={() => setTab("payment")}>Ödemeyi tamamla <EducationIcon name="arrow" size={16} /></button></aside>
    </section>
    <section className="course-workspace">
      <aside className="course-sidebar">
        <p>EĞİTİM MENÜSÜ</p>
        <nav aria-label="Eğitim bölümleri">
          {educationSections(course).map((item) => <button key={item.key} className={tab === item.key ? "active" : ""} onClick={() => setTab(item.key)}>
            <EducationIcon name={item.icon} size={17} />
            <span>{item.label}</span>
            {item.badge && <i>{item.badge}</i>}
            {item.locked && <small aria-label="Ödeme sonrasında açılır">Kilitli</small>}
          </button>)}
        </nav>
        <div className="course-access-note">
          <EducationIcon name="clock" size={18} />
          <div><strong>{course.accessLabel} erişim</strong><span>{course.enrollment?.accessNote}</span></div>
        </div>
      </aside>
      <div className="course-tab-content">
        {tab === "overview" && <Overview course={course} onCurriculum={() => setTab("curriculum")} />}
        {tab === "curriculum" && <Curriculum course={course} />}
        {tab === "payment" && <EducationPayment course={course} method={method} onMethod={setMethod} />}
        {tab === "messages" && <EducationMessages course={course} enrollmentCode={enrollmentCode} />}
        {(tab === "content" || tab === "invoice") && <LockedContent kind={tab} onPayment={() => setTab("payment")} />}
      </div>
    </section>
  </EducationShell>;
}

function Overview({ course, onCurriculum }: { course: CourseDetail; onCurriculum: () => void }) {
  return <div className="course-overview-grid">
    <section><p className="eyebrow">PROGRAM HAKKINDA</p><h2>{course.overview.headline}</h2><p>{course.overview.body}</p>
      <h3>Bu eğitim kimler için?</h3><ul>{course.overview.audience.map(item => <li key={item}>{item}</li>)}</ul>
      <button onClick={onCurriculum}>Tüm müfredatı incele <EducationIcon name="arrow" size={16} /></button>
    </section>
    <aside><p className="eyebrow">PROGRAM BİLGİLERİ</p><dl><div><dt>Seviye</dt><dd>{course.level}</dd></div><div><dt>Erişim</dt><dd>{course.accessLabel}</dd></div><div><dt>Toplam içerik</dt><dd>{course.lessonCount} ders · {course.videoHours} saat</dd></div><div><dt>Sertifika</dt><dd>{course.certificate}</dd></div></dl></aside>
  </div>;
}

function Curriculum({ course }: { course: CourseDetail }) {
  return <section className="curriculum-panel"><header><div><p className="eyebrow">{course.moduleCount} MODÜL · {course.lessonCount} DERS</p><h2>Program müfredatı</h2></div><span>Toplam {course.videoHours} saat</span></header><div>{course.modules.map(module => { const number = String(module.position).padStart(2, "0"); return <article key={number}><span>{number}</span><div><strong>{module.title}</strong><small>{module.lessonCount} ders · {module.hours} saat</small></div><button aria-label={`${module.title} ayrıntıları`}>+</button></article>; })}</div></section>;
}

function EducationPayment({ course, method, onMethod }: { course: CourseDetail; method: "transfer" | "card"; onMethod: (value: "transfer" | "card") => void }) {
  const toast = useToast();
  const [discountOpen, setDiscountOpen] = useState(false);
  const [discountCode, setDiscountCode] = useState("");
  const [discountState, setDiscountState] = useState<"idle" | "success" | "error">("idle");
  const [quote, setQuote] = useState<DiscountQuote | null>(null);
  const [agreementOpen, setAgreementOpen] = useState(false);
  const [transferAccepted, setTransferAccepted] = useState(false);
  const [cardAccepted, setCardAccepted] = useState(false);
  const [receiptName, setReceiptName] = useState("");
  const receiptInputRef = useRef<HTMLInputElement>(null);
  const agreementAccepted = method === "transfer" ? transferAccepted : cardAccepted;
  const enrollmentCode = course.enrollment?.code ?? "";
  const price = course.price ?? { amount: "0", currency: "TRY" as const };
  const applyDiscount = () => {
    quoteEnrollmentDiscount(enrollmentCode, discountCode, price)
      .then(result => { setQuote(result); setDiscountState("success"); toast.success("İndirim kodu uygulandı."); })
      .catch(() => { setQuote(null); setDiscountState("error"); toast.error("İndirim kodu geçerli değil."); });
  };

  return <div className="payment-layout education-payment"><section className="detail-panel payment-main">
    <div className="payment-method-switch">
      <div className="payment-tabs" role="group" aria-label="Ödeme yöntemi">
        <button type="button" className={method === "transfer" ? "active" : ""} onClick={() => onMethod("transfer")} aria-pressed={method === "transfer"}><EducationIcon name="file" size={18} /><span>Havale / EFT</span><small>Banka transferi ve manuel onay</small></button>
        <button type="button" className={method === "card" ? "active" : ""} onClick={() => onMethod("card")} aria-pressed={method === "card"}><EducationIcon name="card" size={18} /><span>Kredi kartı</span><small>Akbank 3D Secure</small></button>
      </div>
    </div>
    <header className="detail-panel-heading"><div><p className="eyebrow">GÜVENLİ ÖDEME</p><h2>{method === "transfer" ? "Havale / EFT ile ödeme" : "Kredi kartı ile ödeme"}</h2><span>{method === "transfer" ? "Ödemenizi tamamlayın, ardından dekontunuzu yükleyin." : "Akbank 3D Secure ödeme sayfasına güvenle yönlendirileceksiniz."}</span></div></header>
    {method === "transfer" ? <div className="bank-box"><h3>Banka bilgileri</h3><dl><div><dt>Adı Soyadı</dt><dd>Naci MURAT</dd></div><div><dt>Banka</dt><dd>Akbank (0046) — 19 Mayıs Üniversitesi Şubesi (01389)</dd></div><div><dt>Hesap No</dt><dd><code>0014316</code></dd></div><div><dt>IBAN</dt><dd><code>TR64 0004 6013 8988 8000 0143 16</code><button>Kopyala</button></dd></div><div><dt>Açıklama</dt><dd><code>{enrollmentCode}</code><button>Kopyala</button></dd></div></dl><input ref={receiptInputRef} className="visually-hidden-file-input" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(event) => { setReceiptName(event.target.files?.[0]?.name ?? ""); event.target.value = ""; }} /><div className="receipt-upload clickable-upload" role="button" tabIndex={0} aria-label="Dekont dosyası seç" onClick={() => receiptInputRef.current?.click()} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); receiptInputRef.current?.click(); } }}><EducationIcon name="file" size={22} /><div><strong>{receiptName || "Dekont yükle"}</strong><span>{receiptName ? "Dosya seçildi · Değiştirmek için alana tıklayın" : "PDF, JPG veya PNG · En fazla 10 MB"}</span></div><button type="button" tabIndex={-1}>{receiptName ? "Değiştir" : "Dosya seç"}</button></div></div>
    : <div className="secure-card-redirect"><span><EducationIcon name="card" size={25} /></span><div><p className="eyebrow keep-case">AKBANK 3D SECURE</p><h3>Ödemeniz Akbank güvencesiyle tamamlanacak</h3><p>Sonraki ekranda Akbank Ortak Ödeme sayfasına yönlendirileceksiniz. Kart bilgileriniz eistatistik tarafından alınmaz veya kaydedilmez.</p></div></div>}
    <button className={`payment-contract-consent ${agreementAccepted ? "accepted" : ""}`} type="button" onClick={() => setAgreementOpen(true)}>
      <span>{agreementAccepted ? <EducationIcon name="check" size={15} /> : ""}</span>
      <strong><u>Sözleşmeyi</u> okudum ve kabul ediyorum.</strong>
      <i>{agreementAccepted ? "Onaylandı" : "İncele"}</i>
    </button>
    <button className="pay-button" disabled={!agreementAccepted}>{method === "transfer" ? "Ödeme bildirimini gönder" : "Kredi Kartı ile Ödeme Yap"} <EducationIcon name="arrow" size={16} /></button>
  </section>
  <aside className="payment-summary"><p className="eyebrow">ÖDEME ÖZETİ</p><h2>{course.title}</h2><div className="education-summary-facts"><span>{course.moduleCount} modül · {course.lessonCount} ders</span><span>{course.videoHours} saat video</span><span>{course.accessLabel} erişim</span><span>{course.certificate}</span></div><dl className="payment-price-lines"><div><dt>Eğitim bedeli</dt><dd>{formatTl(price)}</dd></div><div><dt>İndirim</dt><dd className={discountState === "success" ? "discounted" : ""}>{discountState === "success" && quote ? `−${formatTl(quote.discount)}` : "0 TL"}</dd></div></dl>
    <div className={`discount-entry summary-discount ${discountOpen ? "open" : ""}`}><button className="discount-trigger" onClick={() => setDiscountOpen(value => !value)} aria-expanded={discountOpen}><span>%</span><strong>İndirim kodu gir</strong><i>{discountOpen ? "−" : "+"}</i></button>{discountOpen && <div className="discount-form"><label><span>İndirim kodu</span><input value={discountCode} onChange={event => { setDiscountCode(event.target.value); setDiscountState("idle"); }} placeholder="Kodunuzu yazın" /></label><button onClick={applyDiscount} disabled={!discountCode.trim()}>Uygula</button></div>}</div>
    <dl className="payment-total"><div className="total"><dt>Toplam</dt><dd>{discountState === "success" && quote ? formatTl(quote.total) : formatTl(price)}</dd></div></dl>
    <p>Fatura bilgilerinizi ödeme tamamlanmadan önce düzenleyebilirsiniz.</p></aside>
    {agreementOpen && <EducationAgreementModal method={method} onClose={() => setAgreementOpen(false)} onAccept={() => { if (method === "transfer") setTransferAccepted(true); else setCardAccepted(true); setAgreementOpen(false); }} />}
  </div>;
}

function EducationAgreementModal({ method, onClose, onAccept }: { method: "transfer" | "card"; onClose: () => void; onAccept: () => void }) {
  const [content, setContent] = useState("");
  const [progress, setProgress] = useState(0);
  const [reachedEnd, setReachedEnd] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/legal/uyelik-sozlesmesi.txt").then((response) => response.text()).then(setContent);
  }, []);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  function handleScroll() {
    const element = contentRef.current;
    if (!element) return;
    const distance = element.scrollHeight - element.clientHeight;
    const nextProgress = distance <= 0 ? 100 : Math.min(100, (element.scrollTop / distance) * 100);
    setProgress(nextProgress);
    if (nextProgress >= 99 || distance <= 0) setReachedEnd(true);
  }

  return <div className="legal-modal-backdrop" role="presentation"><section className="legal-modal" role="dialog" aria-modal="true" aria-labelledby="education-contract-title">
    <header><div><p>{method === "transfer" ? "HAVALE / EFT ÖNCESİ ONAY" : "KREDİ KARTI ÖNCESİ ONAY"}</p><h2 id="education-contract-title">Sözleşme ve Kullanım Koşulları</h2></div><button onClick={onClose} aria-label="Pencereyi kapat">×</button></header>
    <div className="legal-scroll-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><span style={{ width: `${progress}%` }} /></div>
    <div className="legal-document-content" ref={contentRef} onScroll={handleScroll} tabIndex={0}>{content ? <pre>{content}</pre> : <div className="legal-loading">Sözleşme yükleniyor…</div>}</div>
    <footer><div><EducationIcon name="check" size={18} /><span>{reachedEnd ? "Belgenin sonuna ulaştınız." : "Kabul edebilmek için belgenin sonuna kadar ilerleyin."}</span></div><div><button className="legal-cancel" onClick={onClose}>Vazgeç</button><button className="legal-accept" onClick={onAccept} disabled={!reachedEnd}>Okudum ve kabul ediyorum</button></div></footer>
  </section></div>;
}

function EducationMessages({ course, enrollmentCode }: { course: CourseDetail; enrollmentCode: string }) {
  const toast = useToast();
  const thread = useResource(() => listEnrollmentThread(enrollmentCode), [enrollmentCode], { demoInitial: () => demoEnrollmentThread(enrollmentCode) });
  const { today, earlier } = groupThread(thread.data ?? []);
  const [message, setMessage] = useState("");
  const [sentMessages, setSentMessages] = useState<string[]>([]);
  const isAnalyst = useSyncExternalStore(
    (notify) => { window.addEventListener("storage", notify); return () => window.removeEventListener("storage", notify); },
    () => localStorage.getItem("eistatistik_role") === "analizor",
    () => false,
  );

  function sendMessage() {
    const cleanMessage = message.trim();
    if (!cleanMessage) return;
    sendEnrollmentMessage(enrollmentCode, cleanMessage).then(() => {
      setSentMessages((current) => [...current, cleanMessage]);
      setMessage("");
      toast.success("Mesaj gönderildi.");
    }).catch((error: Error) => toast.error(error.message));
  }

  return <section className="detail-panel messages-panel">
    <header className="detail-panel-heading"><div><p className="eyebrow">İLETİŞİM VE HAREKETLER</p><h2>Eğitim yazışmaları</h2><span>Mesajlarınız ve eğitiminizle ilgili önemli değişiklikler tek bir kronolojide tutulur.</span></div></header>
    <div className="message-guidance">
      <span><EducationIcon name="message" size={19} /></span>
      <div><strong>Program ekibiyle iletişim</strong><p>Bu alan yalnızca {course.title} eğitiminizle ilgili soru ve bilgilendirmeler içindir.</p></div>
    </div>
    <div className="message-composer">
      <label htmlFor="education-message">Mesajınız</label>
      <textarea id="education-message" value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) sendMessage(); }} placeholder="Program ekibine mesajınızı yazın…" />
      <div>{isAnalyst && <MessageTemplatePicker scope="education" onSelect={setMessage}/>}<button className="send" type="button" onClick={sendMessage} disabled={!message.trim()}>Gönder <EducationIcon name="arrow" size={15} /></button></div>
    </div>
    <div className="response-expectation"><EducationIcon name="clock" size={16} /><span><strong>Yanıt süresi:</strong> Mesai saatlerinde ortalama 1 saat.</span></div>
    <div className="messages-thread">
      <div className="thread-day"><span>Bugün</span></div>
      {[...sentMessages].reverse().map((sentMessage, index) => <article className="customer-message sent" key={`${sentMessage}-${index}`}><div><strong>Siz <small>Şimdi</small></strong><p>{sentMessage}</p><span className="message-delivery"><EducationIcon name="check" size={12} />Gönderildi</span></div></article>)}
      {today.map(item => <ThreadEntry key={item.id} item={item} />)}
      {earlier.map(group => <Fragment key={group.day}><div className="thread-day"><span>{group.day}</span></div>{group.items.map(item => <ThreadEntry key={item.id} item={item} />)}</Fragment>)}
    </div>
  </section>;
}

function ThreadEntry({ item }: { item: ThreadItem }) {
  if (item.kind === "event") return <details className="system-event" open>
    <summary><span className="system-event-marker"><EducationIcon name="check" size={14} /></span><div><small>Sistem hareketi</small><strong>{item.title}</strong><time>{formatTime(item.occurredAt)}</time></div><i>Ayrıntılar</i></summary>
    <dl>{item.details.map(detail => <div key={detail.label}><dt>{detail.label}</dt><dd>{detail.value}</dd></div>)}</dl>
  </details>;
  if (item.author.side === "staff") return <article className="expert-message"><span>{item.author.initials}</span><div><strong>{item.author.name} <small>{formatTime(item.sentAt)}</small></strong><p>{item.body}</p></div></article>;
  return <article className="customer-message"><div><strong>{item.author.name} <small>{formatTime(item.sentAt)}</small></strong><p>{item.body}</p></div></article>;
}

function LockedContent({ kind, onPayment }: { kind: "content" | "invoice"; onPayment: () => void }) {
  return <section className="education-locked"><span><EducationIcon name={kind === "content" ? "play" : "file"} size={25} /></span><h2>{kind === "content" ? "Eğitim içerikleri ödeme sonrasında açılacak" : "Faturanız ödeme sonrasında hazırlanacak"}</h2><p>{kind === "content" ? "Ödemeniz onaylandığında dersler ve dokümanlar otomatik olarak erişiminize açılır." : "Ödeme tamamlandığında PDF faturanız bu bölümde yer alır."}</p><button onClick={onPayment}>Ödemeye git <EducationIcon name="arrow" size={16} /></button></section>;
}
