"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "../AdminShell";
import { useToast } from "../../components/ToastProvider";
import { createLandingService, deleteLandingService, demoLandingServiceInitial, getLandingService, slugify, updateLandingService, type LandingService } from "@/lib/api/siteContent";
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

export function HizmetForm({ mode, base = null }: { mode: "ekle" | "duzenle"; base?: LandingService | null }) {
  const router = useRouter();
  const toast = useToast();
  const [baslik, setBaslik] = useState(base?.title ?? "");
  const [kartOzeti, setKartOzeti] = useState(base?.summary ?? "");
  const [icerik, setIcerik] = useState(base?.body ?? "");
  const [ikon, setIkon] = useState(base?.icon ?? "");
  const [videoUrl, setVideoUrl] = useState(base?.videoUrl ?? "");
  const [seoMeta, setSeoMeta] = useState(base?.seoDescription ?? "");
  const [sira, setSira] = useState(String(base?.position ?? 0));
  const [aktif, setAktif] = useState(base?.active ?? true);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const slug = mode === "duzenle" && base ? base.slug : (baslik.trim() ? slugify(baslik) : "");

  if (mode === "duzenle" && !base) {
    return (
      <AdminShell>
        <div className="fav-page">
          <div className="fav-card fav-empty">
            <strong>Hizmet bulunamadı</strong>
            <p>Bu kayıt listede yok.</p>
            <Link className="orders-create" href="/admin/hizmetler">Listeye dön</Link>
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
      position: Number.isFinite(order) ? order : 0,
      title: baslik.trim(),
      summary: kartOzeti.trim(),
      body: icerik.trim(),
      icon: ikon.trim(),
      videoUrl: videoUrl.trim(),
      seoDescription: seoMeta.trim(),
      active: aktif,
    };
    try {
      if (base?.id) await updateLandingService(base.id, input);
      else await createLandingService({ ...input, slug });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Hizmet kaydedilemedi.");
      return;
    }
    toast.success(mode === "duzenle" ? "Hizmet güncellendi." : "Hizmet oluşturuldu.");
    router.push("/admin/hizmetler");
  }

  async function remove() {
    if (!base?.id) return;
    try {
      await deleteLandingService(base.id);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Hizmet silinemedi.");
      return;
    }
    toast.success("Hizmet silindi.");
    router.push("/admin/hizmetler");
  }

  return (
    <AdminShell>
      <div className="fav-page stype-page">
        <Link className="fav-back" href="/admin/hizmetler"><Icon name="back" size={16} />Hizmetlere dön</Link>
      <FormPageTitle create="Yeni hizmet" edit="Hizmeti düzenle" />
        <form className="stype-layout" onSubmit={save}>
          <div className="stype-stack">
            <section className="fav-card stype-section">
              <header><span className="fav-mark"><Icon name="file" /></span><h2>Sayfa bilgileri</h2></header>
              <label className="stype-field">
                <span>Başlık</span>
                <input id="hz-baslik" value={baslik} onChange={(event) => { setBaslik(event.target.value); setError(""); }} placeholder="Hizmet başlığı" autoFocus />
                <small>URL: /hizmetler/{slug || "…"}{mode === "duzenle" ? " (değiştirilemez)" : ""}</small>
              </label>
              <label className="stype-field">
                <span>Kart özeti</span>
                <textarea id="hz-ozet" value={kartOzeti} rows={3} onChange={(event) => setKartOzeti(event.target.value)} placeholder="Ana sayfadaki hizmet kartında görünecek kısa özet" />
              </label>
              <label className="stype-field">
                <span>İçerik</span>
                <textarea id="hz-icerik" className="guide-body" value={icerik} rows={12} onChange={(event) => setIcerik(event.target.value)} placeholder="Hizmet detay sayfasının içeriği" />
              </label>
            </section>

            <section className="fav-card stype-section">
              <header><h2>Görünüm ve SEO</h2></header>
              <label className="stype-field">
                <span>İkon</span>
                <input id="hz-ikon" value={ikon} onChange={(event) => setIkon(event.target.value)} placeholder="bar-chart-2" />
                <small>ör. bar-chart-2, activity, file-text</small>
              </label>
              <label className="stype-field">
                <span>Video URL</span>
                <input id="hz-video" value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} placeholder="https://www.youtube.com/…" />
                <small>YouTube linki — watch/shorts/embed hepsi olur</small>
              </label>
              <label className="stype-field">
                <span>SEO meta açıklama</span>
                <textarea id="hz-seo" value={seoMeta} rows={4} onChange={(event) => setSeoMeta(event.target.value)} />
              </label>
              <label className="stype-field">
                <span>Sıra</span>
                <input id="hz-sira" type="number" min="0" value={sira} onChange={(event) => setSira(event.target.value)} />
              </label>
              <div className="role-option">
                <span><strong>Aktif</strong><small>Ana sayfada gösterilir</small></span>
                <button type="button" role="switch" aria-checked={aktif} aria-label="Aktif" className={`role-switch${aktif ? " on" : ""}`} onClick={() => setAktif((value) => !value)}>
                  <span />
                </button>
              </div>
            </section>

            <div className="fav-actions">
              {error && <p role="alert">{error}</p>}
              {mode === "duzenle" && base?.id && (confirming ? (
                <>
                  <p>Bu hizmet sayfasını silmek istediğinize emin misiniz? Bu işlem geri alınamaz.</p>
                  <button className="user-cancel" type="button" onClick={() => setConfirming(false)}>Vazgeç</button>
                  <button className="fav-delete" type="button" onClick={remove}>Evet, sil</button>
                </>
              ) : <button className="fav-delete" type="button" onClick={() => setConfirming(true)}>Hizmeti sil</button>)}
              <button className="fav-save" type="submit">{mode === "ekle" ? "Oluştur" : "Kaydet"}</button>
            </div>
          </div>

          <aside className="fav-card acct-summary" aria-label="Hizmet önizleme">
            <header><span className="fav-mark"><Icon name="file" /></span><h2>Önizleme</h2></header>
            <span className={`stype-status ${aktif ? "aktif" : "pasif"}`}>{aktif ? "Aktif" : "Pasif"}</span>
            <p className="acct-figure">{sira || "0"}</p>
            <dl className="acct-rows">
              <div><dt>Başlık</dt><dd className="wrap">{baslik.trim() || "Başlıksız hizmet"}</dd></div>
              <div><dt>Adres</dt><dd className="wrap">/hizmetler/{slug || "…"}</dd></div>
              <div><dt>İkon</dt><dd>{ikon.trim() || "—"}</dd></div>
              <div><dt>Video</dt><dd>{videoUrl.trim() ? "Var" : "Yok"}</dd></div>
            </dl>
            <p className="tm-bubble">{kartOzeti.trim() || "Kart özeti eklenmedi."}</p>
          </aside>
        </form>
      </div>
    </AdminShell>
  );
}

/** Kayıtlı hizmeti getirip düzenleme formunu açar; kayıt yoksa formun "bulunamadı" durumu gösterilir. */
export function HizmetDetail({ id }: { id: string }) {
  const state = useResource(() => getLandingService(id), [id], { demoInitial: () => demoLandingServiceInitial(id) });
  if (state.error instanceof ApiRequestError && state.error.status === 404) return <HizmetForm key="missing" mode="duzenle" base={null} />;
  if (!state.data) return <AdminShell><div className="fav-page"><ResourceStatus state={state} label="Hizmet" /></div></AdminShell>;
  return <HizmetForm key={JSON.stringify(state.data)} mode="duzenle" base={state.data} />;
}
