"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "../AdminShell";
import { useToast } from "../../components/ToastProvider";
import { createAnalysisTemplate, deleteAnalysisTemplate, demoAnalysisTemplateInitial, getAnalysisTemplate, updateAnalysisTemplate, uploadAnalysisTemplateFile, type AnalysisTemplate } from "@/lib/api/analysisTemplates";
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

export function SablonForm({ mode, base = null }: { mode: "ekle" | "duzenle"; base?: AnalysisTemplate | null }) {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [baslik, setBaslik] = useState(base?.title ?? "");
  const [aciklama, setAciklama] = useState(base?.description ?? "");
  const [videoUrl, setVideoUrl] = useState(base?.videoUrl ?? "");
  const [file, setFile] = useState<ContentFile | null>(base?.file ?? null);
  const dosya = file?.name ?? "";
  const [sira, setSira] = useState(String(base?.position ?? 1));
  const [yayinda, setYayinda] = useState(base?.published ?? true);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  if (mode === "duzenle" && !base) {
    return (
      <AdminShell>
        <div className="fav-page">
          <div className="fav-card fav-empty">
            <strong>Şablon bulunamadı</strong>
            <p>Bu kayıt listede yok.</p>
            <Link className="orders-create" href="/admin/analiz-sablonlari">Listeye dön</Link>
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
    const order = Number(sira);
    const input = {
      position: Number.isFinite(order) ? order : 1,
      title: baslik.trim(),
      description: aciklama.trim(),
      videoUrl: videoUrl.trim(),
      file,
      published: yayinda,
    };
    try {
      if (base?.id) await updateAnalysisTemplate(base.id, input);
      else await createAnalysisTemplate(input);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Şablon kaydedilemedi.");
      return;
    }
    toast.success(mode === "duzenle" ? "Şablon güncellendi." : "Şablon oluşturuldu.");
    router.push("/admin/analiz-sablonlari");
  }

  async function remove() {
    if (!base?.id) return;
    try {
      await deleteAnalysisTemplate(base.id);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Şablon silinemedi.");
      return;
    }
    toast.success("Şablon silindi.");
    router.push("/admin/analiz-sablonlari");
  }

  return (
    <AdminShell>
      <div className="fav-page stype-page">
        <Link className="fav-back" href="/admin/analiz-sablonlari"><Icon name="back" size={16} />Şablonlara dön</Link>
      <FormPageTitle create="Yeni analiz şablonu" edit="Analiz şablonunu düzenle" />
        <form className="stype-layout" onSubmit={save}>
          <div className="stype-stack">
            <section className="fav-card stype-section">
              <header><span className="fav-mark"><Icon name="file" /></span><h2>Analizörlerin erişeceği şablon</h2></header>
              <label className="stype-field">
                <span>Başlık</span>
                <input id="sb-baslik" value={baslik} onChange={(event) => { setBaslik(event.target.value); setError(""); }} placeholder="Şablon başlığı" autoFocus />
              </label>
              <label className="stype-field">
                <span>Açıklama</span>
                <textarea id="sb-aciklama" value={aciklama} rows={5} onChange={(event) => setAciklama(event.target.value)} placeholder="Şablonun kısa açıklaması" />
              </label>
            </section>

            <section className="fav-card stype-section">
              <header><h2>Kaynak ve yayın</h2></header>
              <label className="stype-field">
                <span>Video URL</span>
                <input id="sb-video" value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} placeholder="https://www.youtube.com/…" />
                <small>YouTube veya Vimeo linki (opsiyonel)</small>
              </label>
              <div className="stype-field">
                <span>Dosya</span>
                <input ref={fileRef} className="lesson-file-input" type="file" onChange={(event) => {
                  const selected = event.target.files?.[0];
                  event.target.value = "";
                  if (!selected) { setFile(null); return; }
                  uploadAnalysisTemplateFile(selected).then(setFile, (reason: unknown) => setError(reason instanceof Error ? reason.message : "Dosya yüklenemedi."));
                }} />
                <button className="llist-upload" type="button" onClick={() => fileRef.current?.click()}>
                  {dosya || "Dosya seç"}
                  <small>PDF, Word veya diğer belgeler (opsiyonel)</small>
                </button>
              </div>
              <label className="stype-field">
                <span>Sıra</span>
                <input id="sb-sira" type="number" min="1" value={sira} onChange={(event) => setSira(event.target.value)} />
              </label>
              <div className="role-option">
                <span><strong>Yayında</strong><small>Analizörlere gösterilir</small></span>
                <button type="button" role="switch" aria-checked={yayinda} aria-label="Yayında" className={`role-switch${yayinda ? " on" : ""}`} onClick={() => setYayinda((value) => !value)}>
                  <span />
                </button>
              </div>
            </section>

            <div className="fav-actions">
              {error && <p role="alert">{error}</p>}
              {mode === "duzenle" && base?.id && (confirming ? (
                <>
                  <p>Bu şablonu silmek istediğinize emin misiniz? Bu işlem geri alınamaz.</p>
                  <button className="user-cancel" type="button" onClick={() => setConfirming(false)}>Vazgeç</button>
                  <button className="fav-delete" type="button" onClick={remove}>Evet, sil</button>
                </>
              ) : <button className="fav-delete" type="button" onClick={() => setConfirming(true)}>Şablonu sil</button>)}
              <button className="fav-save" type="submit">{mode === "ekle" ? "Kaydet" : "Güncelle"}</button>
            </div>
          </div>

          <aside className="fav-card acct-summary" aria-label="Şablon önizleme">
            <header><span className="fav-mark"><Icon name="file" /></span><h2>Önizleme</h2></header>
            <span className={`stype-status ${yayinda ? "aktif" : "pasif"}`}>{yayinda ? "Yayında" : "Taslak"}</span>
            <p className="acct-figure">{sira || "1"}</p>
            <dl className="acct-rows">
              <div><dt>Başlık</dt><dd className="wrap">{baslik.trim() || "Başlıksız şablon"}</dd></div>
              <div><dt>Video</dt><dd>{videoUrl.trim() ? "Var" : "Yok"}</dd></div>
              <div><dt>Dosya</dt><dd className="wrap">{dosya || "Yok"}</dd></div>
            </dl>
            <p className="tm-bubble">{aciklama.trim() || "Açıklama eklenmedi."}</p>
          </aside>
        </form>
      </div>
    </AdminShell>
  );
}

/** Kayıtlı şablonu getirip düzenleme formunu açar; kayıt yoksa formun "bulunamadı" durumu gösterilir. */
export function SablonDetail({ id }: { id: string }) {
  const state = useResource(() => getAnalysisTemplate(id), [id], { demoInitial: () => demoAnalysisTemplateInitial(id) });
  if (state.error instanceof ApiRequestError && state.error.status === 404) return <SablonForm key="missing" mode="duzenle" base={null} />;
  if (!state.data) return <AdminShell><div className="fav-page"><ResourceStatus state={state} label="Şablon" /></div></AdminShell>;
  return <SablonForm key={JSON.stringify(state.data)} mode="duzenle" base={state.data} />;
}
