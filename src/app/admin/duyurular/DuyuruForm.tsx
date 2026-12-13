"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "../AdminShell";
import { DatePicker } from "../../components/DatePicker";
import { SystemDropdown } from "../../components/SystemDropdown";
import { TimePicker } from "../../components/TimePicker";
import { useToast } from "../../components/ToastProvider";
import { createAnnouncement, deleteAnnouncement, updateAnnouncement, uploadAnnouncementImage, type Announcement, type AnnouncementStatus } from "@/lib/api/announcements";
import { dayFromIso, isoFromStamp, timeFromIso } from "@/lib/api/contentDates";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";
import { FormPageTitle } from "../../components/FormPageTitle";

const TOOLS: { label: string; title: string; wrap: [string, string] }[] = [
  { label: "B", title: "Kalın", wrap: ["**", "**"] },
  { label: "I", title: "İtalik", wrap: ["*", "*"] },
  { label: "H", title: "Başlık", wrap: ["## ", ""] },
  { label: "❝", title: "Alıntı", wrap: ["> ", ""] },
  { label: "≡", title: "Liste", wrap: ["- ", ""] },
  { label: "1.", title: "Numaralı", wrap: ["1. ", ""] },
  { label: "☐", title: "Görev", wrap: ["- [ ] ", ""] },
  { label: "↗", title: "Bağlantı", wrap: ["[", "](url)"] },
  { label: "▣", title: "Resim", wrap: ["![alt](", ")"] },
];

const ICONS = {
  back: "back",
  megaphone: "megaphone",
} as const satisfies Record<string, MenuIconName>;

type Props = {
  mode: "ekle" | "duzenle";
  initial?: Partial<Announcement>;
  basePath?: string;
  embedded?: boolean;
};

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

function todayStamp() {
  const today = new Date();
  return `${String(today.getDate()).padStart(2, "0")}.${String(today.getMonth() + 1).padStart(2, "0")}.${today.getFullYear()}`;
}

export function DuyuruForm({ mode, initial = {}, basePath = "/admin/duyurular", embedded = false }: Props) {
  const router = useRouter();
  const toast = useToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [baslik, setBaslik] = useState(initial.title ?? "");
  const [yayinTarih, setYayinTarih] = useState(dayFromIso(initial.publishAt) || todayStamp());
  const [yayinSaat, setYayinSaat] = useState(timeFromIso(initial.publishAt) || "09:00");
  const [durum, setDurum] = useState<AnnouncementStatus>(initial.status ?? "passive");
  const [modal, setModal] = useState(initial.showAsModal ?? false);
  const [icerik, setIcerik] = useState(initial.body ?? "");
  const [gorsel, setGorsel] = useState<string | null>(initial.imageUrl ?? null);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  const wordCount = icerik.trim() ? icerik.trim().split(/\s+/).length : 0;
  const lineCount = icerik ? icerik.split("\n").length : 1;

  function insertWrap(before: string, after: string) {
    const field = textareaRef.current;
    if (!field) return;
    const start = field.selectionStart;
    const end = field.selectionEnd;
    const selected = icerik.slice(start, end);
    setIcerik(icerik.slice(0, start) + before + selected + after + icerik.slice(end));
    setError("");
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(start + before.length, end + before.length);
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!baslik.trim()) {
      setError("Duyuru başlığı boş bırakılamaz.");
      return;
    }
    if (!icerik.trim()) {
      setError("Duyuru içeriği boş bırakılamaz.");
      return;
    }
    const input = {
      title: baslik.trim(),
      body: icerik.trim(),
      publishAt: isoFromStamp(yayinTarih, yayinSaat) ?? "",
      status: durum,
      showAsModal: modal,
      imageUrl: gorsel || null,
    };
    try {
      if (initial.id) await updateAnnouncement(initial.id, input);
      else await createAnnouncement(input);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Duyuru kaydedilemedi.");
      return;
    }
    toast.success(mode === "duzenle" ? "Duyuru güncellendi." : "Duyuru oluşturuldu.");
    router.push(basePath);
  }

  async function remove() {
    if (!initial.id) return;
    try {
      await deleteAnnouncement(initial.id);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Duyuru silinemedi.");
      return;
    }
    toast.success("Duyuru silindi.");
    router.push(basePath);
  }

  const content = (
    <div className="fav-page stype-page">
      <Link className="fav-back" href={basePath}><Icon name="back" size={16} />Duyuru listesine dön</Link>
      <FormPageTitle create="Yeni duyuru" edit="Duyuruyu düzenle" />
      <form className="stype-layout" onSubmit={save}>
        <div className="stype-stack">
          <section className="fav-card stype-section">
            <header><span className="fav-mark"><Icon name="megaphone" /></span><h2>Temel bilgiler</h2></header>
            <label className="stype-field">
              <span>Duyuru başlığı</span>
              <input value={baslik} onChange={(event) => { setBaslik(event.target.value); setError(""); }} placeholder="Duyuru başlığını girin" autoFocus />
            </label>
            <label className="stype-field">
              <span>Yayın tarihi</span>
              <div className="appt-when">
                <DatePicker id="d-tarih" value={yayinTarih} onChange={setYayinTarih} />
                <TimePicker id="d-saat" value={yayinSaat} onChange={setYayinSaat} />
              </div>
            </label>
            <div className="stype-grid two">
              <label className="stype-field">
                <span>Durumu</span>
                <SystemDropdown value={durum} onChange={(value) => setDurum(value as AnnouncementStatus)} ariaLabel="Duyuru durumu" options={[{ value: "passive", label: "Pasif" }, { value: "active", label: "Aktif" }]} />
              </label>
              <label className="stype-field">
                <span>Ekranda gösterilsin mi?</span>
                <SystemDropdown value={modal ? "evet" : "hayir"} onChange={(value) => setModal(value === "evet")} ariaLabel="Modal gösterimi" options={[{ value: "hayir", label: "Hayır" }, { value: "evet", label: "Evet" }]} />
              </label>
            </div>
          </section>

          <section className="fav-card stype-section">
            <header><h2>İçerik</h2></header>
            <label className="stype-field">
              <span>Duyuru içeriği</span>
              <div className="guide-tools" role="toolbar" aria-label="Metin biçimlendirme">
                {TOOLS.map((tool) => (
                  <button key={tool.title} type="button" title={tool.title} aria-label={tool.title} onClick={() => insertWrap(tool.wrap[0], tool.wrap[1])}>{tool.label}</button>
                ))}
              </div>
              <textarea ref={textareaRef} className="guide-body ann-body" value={icerik} onChange={(event) => { setIcerik(event.target.value); setError(""); }} placeholder="Duyuru içeriğini buraya yazın… (Markdown desteklenir)" />
              <small>{lineCount} satır · {wordCount} kelime</small>
            </label>
          </section>

          <section className="fav-card stype-section">
            <header><h2>Arka plan resmi</h2></header>
            <input ref={fileRef} hidden type="file" accept="image/*" onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              uploadAnnouncementImage(file).then(setGorsel, (reason: unknown) => setError(reason instanceof Error ? reason.message : "Görsel yüklenemedi."));
            }} />
            {gorsel ? (
              <div className="ann-upload">
                <img src={gorsel} alt="Arka plan" />
                <button type="button" onClick={() => setGorsel(null)}>Kaldır</button>
              </div>
            ) : (
              <button className="llist-upload" type="button" onClick={() => fileRef.current?.click()}>
                Resim seçmek için tıklayınız
                <small>Duyuru kartının arka planı.</small>
              </button>
            )}
          </section>

          <div className="fav-actions">
            {error && <p role="alert">{error}</p>}
            {mode === "duzenle" && initial.id && (confirming ? (
              <>
                <p>Bu işlem geri alınamaz.</p>
                <button className="user-cancel" type="button" onClick={() => setConfirming(false)}>Vazgeç</button>
                <button className="fav-delete" type="button" onClick={remove}>Evet, sil</button>
              </>
            ) : <button className="fav-delete" type="button" onClick={() => setConfirming(true)}>Duyuruyu sil</button>)}
            <button className="fav-save" type="submit">Kaydet</button>
          </div>
        </div>

        <aside className="fav-card acct-summary" aria-label="Duyuru özeti">
          <header><span className="fav-mark"><Icon name="megaphone" /></span><h2>Duyuru özeti</h2></header>
          <span className={`stype-status ${durum === "active" ? "aktif" : "pasif"}`}>{durum === "active" ? "Aktif" : "Pasif"}</span>
          <p className="acct-figure">{yayinSaat || "—"}</p>
          <dl className="acct-rows">
            <div><dt>Başlık</dt><dd className="wrap">{baslik.trim() || "Duyuru başlığı"}</dd></div>
            <div><dt>Yayın</dt><dd>{yayinTarih || "—"}</dd></div>
            <div><dt>Modal</dt><dd>{modal ? "Evet" : "Hayır"}</dd></div>
            <div><dt>Görsel</dt><dd>{gorsel ? "Seçildi" : "Yok"}</dd></div>
          </dl>
          <p className="tm-bubble">{icerik.trim() || "Duyuru içeriği Markdown formatında yazılabilir."}</p>
          {gorsel && <img className="ann-preview" src={gorsel} alt="" />}
        </aside>
      </form>
    </div>
  );

  return embedded ? content : <AdminShell>{content}</AdminShell>;
}
