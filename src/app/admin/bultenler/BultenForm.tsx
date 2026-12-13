"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "../AdminShell";
import { DatePicker } from "../../components/DatePicker";
import { TimePicker } from "../../components/TimePicker";
import { useToast } from "../../components/ToastProvider";
import { createNewsletter, deleteNewsletter, updateNewsletter, uploadNewsletterCover, type Newsletter } from "@/lib/api/newsletters";
import { dayFromIso, isoFromStamp, timeFromIso } from "@/lib/api/contentDates";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";
import { FormPageTitle } from "../../components/FormPageTitle";

const ICONS = {
  back: "back",
  news: "news",
} as const satisfies Record<string, MenuIconName>;

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

function Switch({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label="Yayında" className={`role-switch${checked ? " on" : ""}`} onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}

function todayStamp() {
  const date = new Date();
  return `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}.${date.getFullYear()}`;
}

export function BultenForm({ mode, initial = {}, basePath = "/admin/bultenler" }: { mode: "ekle" | "duzenle"; initial?: Partial<Newsletter>; basePath?: string }) {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [baslik, setBaslik] = useState(initial.title ?? "");
  const [aciklama, setAciklama] = useState(initial.description ?? "");
  const [tarih, setTarih] = useState(dayFromIso(initial.publishAt) || todayStamp());
  const [saat, setSaat] = useState(timeFromIso(initial.publishAt) || "09:00");
  const [yayinda, setYayinda] = useState(initial.published ?? false);
  const [kapak, setKapak] = useState<string | null>(initial.coverUrl ?? null);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!baslik.trim()) {
      setError("Başlık zorunludur.");
      return;
    }
    const input = {
      title: baslik.trim(),
      description: aciklama.trim(),
      publishAt: isoFromStamp(tarih, saat),
      published: yayinda,
      coverUrl: kapak || null,
    };
    try {
      if (initial.id) await updateNewsletter(initial.id, input);
      else await createNewsletter(input);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Bülten kaydedilemedi.");
      return;
    }
    toast.success(mode === "duzenle" ? "Bülten güncellendi." : "Bülten oluşturuldu.");
    router.push(basePath);
  }

  async function remove() {
    if (!initial.id) return;
    try {
      await deleteNewsletter(initial.id);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Bülten silinemedi.");
      return;
    }
    toast.success("Bülten silindi.");
    router.push(basePath);
  }

  return (
    <AdminShell>
      <div className="fav-page stype-page">
        <Link className="fav-back" href={basePath}><Icon name="back" size={16} />Bültenlere dön</Link>
      <FormPageTitle create="Yeni bülten" edit="Bülteni düzenle" />
        <form className="stype-layout" onSubmit={save}>
          <div className="stype-stack">
            <section className="fav-card stype-section">
              <header><span className="fav-mark"><Icon name="news" /></span><h2>Temel bilgiler</h2></header>
              <label className="stype-field">
                <span>Başlık</span>
                <input value={baslik} onChange={(event) => { setBaslik(event.target.value); setError(""); }} placeholder="Nisan 2026 Bülteni" autoFocus />
              </label>
              <label className="stype-field">
                <span>Açıklama</span>
                <textarea value={aciklama} onChange={(event) => setAciklama(event.target.value)} rows={5} />
              </label>
              <div className="stype-field">
                <span>Kapak görseli</span>
                <input ref={fileRef} hidden type="file" accept="image/*" onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  uploadNewsletterCover(file).then(setKapak, (reason: unknown) => setError(reason instanceof Error ? reason.message : "Görsel yüklenemedi."));
                }} />
                {kapak ? (
                  <div className="ann-upload">
                    <img src={kapak} alt="Kapak görseli" />
                    <button type="button" onClick={() => setKapak(null)}>Kaldır</button>
                  </div>
                ) : (
                  <button className="llist-upload" type="button" onClick={() => fileRef.current?.click()}>
                    Görsel seç veya değiştir
                    <small>Bülten kapağı.</small>
                  </button>
                )}
              </div>
            </section>

            <section className="fav-card stype-section">
              <header><h2>Yayın</h2></header>
              <label className="stype-field">
                <span>Yayın tarihi</span>
                <div className="appt-when">
                  <DatePicker id="b-tarih" value={tarih} onChange={setTarih} />
                  <TimePicker id="b-saat" value={saat} onChange={setSaat} />
                </div>
              </label>
              <div className="role-option">
                <span><strong>Yayında</strong><small>Açıkken bülten yayınlanır.</small></span>
                <Switch checked={yayinda} onChange={setYayinda} />
              </div>
            </section>

            <div className="fav-actions">
              {error && <p role="alert">{error}</p>}
              {mode === "duzenle" && initial.id && (confirming ? (
                <>
                  <p>Bu işlem geri alınamaz.</p>
                  <button className="user-cancel" type="button" onClick={() => setConfirming(false)}>Vazgeç</button>
                  <button className="fav-delete" type="button" onClick={remove}>Evet, sil</button>
                </>
              ) : <button className="fav-delete" type="button" onClick={() => setConfirming(true)}>Bülteni sil</button>)}
              <button className="fav-save" type="submit">{mode === "ekle" ? "Oluştur" : "Güncelle"}</button>
            </div>
          </div>

          <aside className="fav-card acct-summary" aria-label="Bülten önizleme">
            <header><span className="fav-mark"><Icon name="news" /></span><h2>Önizleme</h2></header>
            {kapak && <img className="ann-preview" src={kapak} alt="" />}
            <span className={`stype-status ${yayinda ? "aktif" : "pasif"}`}>{yayinda ? "Yayında" : "Taslak"}</span>
            <p className="acct-figure">{saat || "—"}</p>
            <dl className="acct-rows">
              <div><dt>Başlık</dt><dd className="wrap">{baslik.trim() || "Başlıksız bülten"}</dd></div>
              <div><dt>Tarih</dt><dd>{tarih || "—"}</dd></div>
            </dl>
            <p className="tm-bubble">{aciklama.trim() || "Açıklama eklenmedi."}</p>
          </aside>
        </form>
      </div>
    </AdminShell>
  );
}
