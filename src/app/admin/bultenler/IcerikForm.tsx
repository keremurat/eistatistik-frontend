"use client";

import Link from "next/link";
import { FormEvent, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "../AdminShell";
import { DatePicker } from "../../components/DatePicker";
import { TimePicker } from "../../components/TimePicker";
import { SystemDropdown } from "../../components/SystemDropdown";
import { useToast } from "../../components/ToastProvider";
import { createNewsletterContent, deleteNewsletterContent, demoNewsletterContentInitial, demoNewslettersInitial, getNewsletterContent, listNewsletters, updateNewsletterContent, uploadNewsletterContentFile, type NewsletterContent, type NewsletterContentKind } from "@/lib/api/newsletters";
import { dayFromIso, isoFromStamp, timeFromIso } from "@/lib/api/contentDates";
import type { ContentFile } from "@/lib/api/contentUploads";
import { useResource } from "@/lib/api/useResource";
import { ApiRequestError } from "@/lib/api/client";
import { ResourceStatus } from "../../components/ResourceStatus";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";
import { FormPageTitle } from "../../components/FormPageTitle";

const ICONS = {
  back: "back",
  file: "file",
} as const satisfies Record<string, MenuIconName>;

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

const turOptions = [
  { value: "video", label: "Video" },
  { value: "file", label: "Dosya" },
  { value: "text", label: "Metin" },
];

const KIND: Record<NewsletterContentKind, string> = { video: "Video", file: "Dosya", text: "Metin" };

export function IcerikForm({ mode, base = null }: { mode: "ekle" | "duzenle"; base?: NewsletterContent | null }) {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const newslettersState = useResource(() => listNewsletters(), [], { demoInitial: () => demoNewslettersInitial() });
  const options = useMemo(() => (newslettersState.data?.items ?? []).map((item) => ({ value: String(item.id), label: item.title })), [newslettersState.data]);
  const [bultenId, setBultenId] = useState(base?.newsletterId ? String(base.newsletterId) : "");
  const [baslik, setBaslik] = useState(base?.title ?? "");
  const [aciklama, setAciklama] = useState(base?.description ?? "");
  const [tur, setTur] = useState<NewsletterContentKind>(base?.kind ?? "video");
  const [tarih, setTarih] = useState(dayFromIso(base?.publishAt));
  const [saat, setSaat] = useState(timeFromIso(base?.publishAt) || "09:00");
  const [youtube, setYoutube] = useState(base?.youtubeUrl ?? "");
  const [file, setFile] = useState<ContentFile | null>(base?.file ?? null);
  const dosya = file?.name ?? "";
  const [genislik, setGenislik] = useState<"normal" | "full">(base?.width ?? "normal");
  const [yayinda, setYayinda] = useState(base?.published ?? false);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  if (mode === "duzenle" && !base) {
    return (
      <AdminShell>
        <div className="fav-page">
          <div className="fav-card fav-empty">
            <strong>İçerik bulunamadı</strong>
            <p>Bu kayıt listede yok.</p>
            <Link className="orders-create" href="/admin/icerikler">Listeye dön</Link>
          </div>
        </div>
      </AdminShell>
    );
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!baslik.trim()) {
      setError("Başlık zorunludur.");
      return;
    }
    const input = {
      newsletterId: bultenId ? Number(bultenId) : null,
      title: baslik.trim(),
      description: aciklama.trim(),
      kind: tur,
      publishAt: isoFromStamp(tarih, saat),
      youtubeUrl: youtube.trim(),
      file,
      width: genislik,
      published: yayinda,
    };
    try {
      if (base?.id) await updateNewsletterContent(base.id, input);
      else await createNewsletterContent(input);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "İçerik kaydedilemedi.");
      return;
    }
    toast.success(mode === "duzenle" ? "İçerik güncellendi." : "İçerik oluşturuldu.");
    router.push("/admin/icerikler");
  }

  async function remove() {
    if (!base?.id) return;
    try {
      await deleteNewsletterContent(base.id);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "İçerik silinemedi.");
      return;
    }
    toast.success("İçerik silindi.");
    router.push("/admin/icerikler");
  }

  const newsletter = options.find((option) => option.value === bultenId)?.label || "Bülten seçilmedi";

  return (
    <AdminShell>
      <div className="fav-page stype-page">
        <Link className="fav-back" href="/admin/icerikler"><Icon name="back" size={16} />İçeriklere dön</Link>
      <FormPageTitle create="Yeni bülten içeriği" edit="Bülten içeriğini düzenle" />
        <form className="stype-layout" onSubmit={save}>
          <div className="stype-stack">
            <section className="fav-card stype-section">
              <header><span className="fav-mark"><Icon name="file" /></span><h2>Temel bilgiler</h2></header>
              <label className="stype-field">
                <span>Bülten</span>
                <SystemDropdown value={bultenId} onChange={setBultenId} placeholder="Bülten seç" ariaLabel="Bülten" options={options} />
              </label>
              <label className="stype-field">
                <span>Başlık</span>
                <input id="ic-baslik" value={baslik} onChange={(event) => { setBaslik(event.target.value); setError(""); }} placeholder="İçerik başlığı" autoFocus />
              </label>
              <label className="stype-field">
                <span>Açıklama</span>
                <textarea id="ic-aciklama" value={aciklama} rows={4} onChange={(event) => setAciklama(event.target.value)} />
              </label>
              <div className="icerik-split">
                <label className="stype-field">
                  <span>İçerik türü</span>
                  <SystemDropdown value={tur} onChange={(value) => setTur(value as NewsletterContentKind)} ariaLabel="İçerik türü" options={turOptions} />
                </label>
                <label className="stype-field">
                  <span>Yayın tarihi</span>
                  <div className="appt-when">
                    <DatePicker id="ic-tarih" value={tarih} onChange={setTarih} />
                    <TimePicker id="ic-saat" value={saat} onChange={setSaat} placeholder="SS:DD" />
                  </div>
                </label>
              </div>
              <label className="stype-field">
                <span>YouTube URL</span>
                <input id="ic-yt" value={youtube} onChange={(event) => setYoutube(event.target.value)} placeholder="https://www.youtube.com/watch?v=…" />
                <small>YouTube linki girilirse dosya yerine embed gösterilir.</small>
              </label>
              <div className="stype-field">
                <span>Dosya</span>
                <input ref={fileRef} className="lesson-file-input" type="file" onChange={(event) => {
                  const selected = event.target.files?.[0];
                  event.target.value = "";
                  if (!selected) { setFile(null); return; }
                  uploadNewsletterContentFile(selected).then(setFile, (reason: unknown) => setError(reason instanceof Error ? reason.message : "Dosya yüklenemedi."));
                }} />
                <button className="llist-upload" type="button" onClick={() => fileRef.current?.click()}>
                  {dosya || "Dosya seç veya sürükle bırak"}
                  <small>YouTube yoksa dosya gösterilir.</small>
                </button>
              </div>
            </section>

            <section className="fav-card stype-section">
              <header><h2>Yerleşim ve yayın</h2></header>
              <div className="stype-field">
                <span>Sayfada kaç kolon?</span>
                <div className="icerik-width">
                  <button className={genislik === "normal" ? "on" : ""} type="button" onClick={() => setGenislik("normal")}>Normal</button>
                  <button className={genislik === "full" ? "on" : ""} type="button" onClick={() => setGenislik("full")}>Tam genişlik</button>
                </div>
              </div>
              <div className="role-option">
                <span><strong>Yayında</strong><small>Açıkken içerik yayınlanır.</small></span>
                <button type="button" role="switch" aria-checked={yayinda} aria-label="Yayında" className={`role-switch${yayinda ? " on" : ""}`} onClick={() => setYayinda((value) => !value)}>
                  <span />
                </button>
              </div>
            </section>

            <div className="fav-actions">
              {error && <p role="alert">{error}</p>}
              {mode === "duzenle" && base?.id && (confirming ? (
                <>
                  <p>Bu işlem geri alınamaz.</p>
                  <button className="user-cancel" type="button" onClick={() => setConfirming(false)}>Vazgeç</button>
                  <button className="fav-delete" type="button" onClick={remove}>Evet, sil</button>
                </>
              ) : <button className="fav-delete" type="button" onClick={() => setConfirming(true)}>İçeriği sil</button>)}
              <button className="fav-save" type="submit">{mode === "ekle" ? "Oluştur" : "Güncelle"}</button>
            </div>
          </div>

          <aside className="fav-card acct-summary" aria-label="İçerik önizleme">
            <header><span className="fav-mark"><Icon name="file" /></span><h2>Önizleme</h2></header>
            <span className={`stype-status ${yayinda ? "aktif" : "pasif"}`}>{yayinda ? "Yayında" : "Taslak"}</span>
            <p className="acct-figure">{KIND[tur]}</p>
            <dl className="acct-rows">
              <div><dt>Başlık</dt><dd className="wrap">{baslik.trim() || "Başlıksız içerik"}</dd></div>
              <div><dt>Bülten</dt><dd className="wrap">{newsletter}</dd></div>
              <div><dt>Tarih</dt><dd>{`${tarih} ${saat}`.trim() || "—"}</dd></div>
              <div><dt>Genişlik</dt><dd>{genislik === "full" ? "Tam genişlik" : "Normal"}</dd></div>
              <div><dt>Kaynak</dt><dd className="wrap">{youtube.trim() ? "YouTube" : dosya || "Eklenmedi"}</dd></div>
            </dl>
            <p className="tm-bubble">{aciklama.trim() || "Açıklama eklenmedi."}</p>
          </aside>
        </form>
      </div>
    </AdminShell>
  );
}

/** Kayıtlı içeriği getirip düzenleme formunu açar; kayıt yoksa formun "bulunamadı" durumu gösterilir. */
export function IcerikDetail({ id }: { id: string }) {
  const state = useResource(() => getNewsletterContent(id), [id], { demoInitial: () => demoNewsletterContentInitial(id) });
  if (state.error instanceof ApiRequestError && state.error.status === 404) return <IcerikForm key="missing" mode="duzenle" base={null} />;
  if (!state.data) return <AdminShell><div className="fav-page"><ResourceStatus state={state} label="İçerik" /></div></AdminShell>;
  return <IcerikForm key={JSON.stringify(state.data)} mode="duzenle" base={state.data} />;
}
