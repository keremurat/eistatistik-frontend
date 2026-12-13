"use client";

import { useMemo, useState } from "react";
import { AdminShell } from "../../AdminShell";
import { useToast } from "../../../components/ToastProvider";
import { basHarf, kisiAdi } from "../taskFormat";

// ── Tipler ────────────────────────────────────────────────────────────────────
type EtiketKey = "Acil" | "Arama Talebi" | "Önemli" | "Düşük Öncelikli" | "Hatırlatma";
type PanoKey   = "yapilacaklar" | "yapiliyor" | "yapildi";

interface ArsivGorev {
  id: number;
  baslik: string;
  etiket: EtiketKey;
  atanan: string;
  tarih: string;
  arsivTarihi: string;
  pano: PanoKey;
  aciklama: string;
  siparisKodu?: string;
  musteriAdi?: string;
  musteriTel?: string;
}

// ── Etiket ────────────────────────────────────────────────────────────────────
const ETIKET_CLS: Record<EtiketKey, string> = {
  "Acil":            "gorev-etiket gorev-etiket-acil",
  "Arama Talebi":    "gorev-etiket gorev-etiket-aramatalebi",
  "Önemli":          "gorev-etiket gorev-etiket-onemli",
  "Düşük Öncelikli": "gorev-etiket gorev-etiket-dusuk",
  "Hatırlatma":      "gorev-etiket gorev-etiket-hatirlatma",
};

const PANO_LABEL: Record<PanoKey, string> = {
  yapilacaklar: "Yapılacaklar",
  yapiliyor:    "Yapılıyor",
  yapildi:      "Yapıldı",
};
type Filtre = "hepsi" | PanoKey;
const FILTRELER: Filtre[] = ["hepsi", "yapilacaklar", "yapiliyor", "yapildi"];

// ── Mock arşiv verisi ─────────────────────────────────────────────────────────
const INIT_ARSIV: ArsivGorev[] = [
  { id: 901, baslik: "HATIRLATMA",           etiket: "Hatırlatma",    atanan: "SÜMEYYE İNAN",  tarih: "15.06.2026 09:00", arsivTarihi: "20.07.2026 14:32", pano: "yapildi",      aciklama: "Hocaya ödeme hatırlatması yapıldı.", musteriAdi: "NEHİR EKİNCİ",     musteriTel: "555 381 32 93" },
  { id: 902, baslik: "Ek Analiz Talebi",     etiket: "Önemli",        atanan: "NACİ MURAT",    tarih: "22.06.2026 11:15", arsivTarihi: "18.07.2026 10:05", pano: "yapildi",      aciklama: "Ek analiz talebi karşılandı ve teslim edildi.", siparisKodu: "SA260622001" },
  { id: 903, baslik: "BİLGİLENDİRME",        etiket: "Acil",          atanan: "MEHMET MEŞE",   tarih: "01.07.2026 16:40", arsivTarihi: "15.07.2026 09:20", pano: "yapildi",      aciklama: "Müşteri bilgilendirildi ve süreç kapandı.", siparisKodu: "SA260701003", musteriAdi: "LALE TEKİN", musteriTel: "555 600 72 95" },
  { id: 904, baslik: "Rapor Teslimi",         etiket: "Arama Talebi",  atanan: "ALİHSAN ŞÜKÜR", tarih: "28.06.2026 14:00", arsivTarihi: "10.07.2026 16:55", pano: "yapildi",      aciklama: "Rapor teslim edildi, müşteri onayladı.", siparisKodu: "SA260628002" },
  { id: 905, baslik: "EĞİTİM TAKİBİ",        etiket: "Düşük Öncelikli", atanan: "DİLARA YILMAZ", tarih: "10.07.2026 10:30", arsivTarihi: "01.08.2026 11:00", pano: "yapiliyor", aciklama: "Eğitim takibi tamamlandı." },
  { id: 906, baslik: "Teslimat Onayı",        etiket: "Acil",          atanan: "ESRA ÖZTÜRK",   tarih: "05.07.2026 08:45", arsivTarihi: "28.07.2026 17:30", pano: "yapildi",      aciklama: "Teslimat müşteri tarafından onaylandı.", siparisKodu: "SA260705004", musteriAdi: "Ada Rona", musteriTel: "555 188 20 12" },
  { id: 907, baslik: "ARAMA TAKİBİ",          etiket: "Arama Talebi",  atanan: "SÜMEYYE İNAN",  tarih: "18.07.2026 13:20", arsivTarihi: "31.07.2026 09:10", pano: "yapilacaklar", aciklama: "Müşteri arandı, mesaj bırakıldı.", musteriAdi: "NAZLI AYDEMİR", musteriTel: "555 193 95 03" },
];

// ── İkon ─────────────────────────────────────────────────────────────────────
type IName = "undo" | "trash" | "search";
function Icon({ name, size = 16 }: { name: IName; size?: number }) {
  const p: Record<IName, React.ReactNode> = {
    undo:   <><path d="M3 7v6h6" /><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" /></>,
    trash:  <><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.35-4.35" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p[name]}</svg>;
}

// ── Ana sayfa ─────────────────────────────────────────────────────────────────
export default function ArsivPage() {
  const toast = useToast();
  const [gorevler, setGorevler] = useState<ArsivGorev[]>(INIT_ARSIV);
  const [silOnay,  setSilOnay]  = useState<number | null>(null);
  const [arama,    setArama]    = useState("");
  const [filtre,   setFiltre]   = useState<Filtre>("hepsi");

  const sayilar = useMemo(() => {
    const out: Record<Filtre, number> = { hepsi: gorevler.length, yapilacaklar: 0, yapiliyor: 0, yapildi: 0 };
    gorevler.forEach(g => { out[g.pano] += 1; });
    return out;
  }, [gorevler]);

  const needle = arama.trim().toLocaleLowerCase("tr-TR");
  const gorunen = gorevler.filter(g => (filtre === "hepsi" || g.pano === filtre) && (!needle
    || [g.baslik, g.aciklama, g.atanan, g.etiket, g.siparisKodu ?? "", g.musteriAdi ?? "", g.musteriTel ?? ""].join(" ").toLocaleLowerCase("tr-TR").includes(needle)));

  function geriAl(g: ArsivGorev) {
    setGorevler(prev => prev.filter(x => x.id !== g.id));
    toast.success(`“${g.baslik}” ${PANO_LABEL[g.pano]} panosuna geri alındı.`);
  }

  function sil(g: ArsivGorev) {
    setGorevler(prev => prev.filter(x => x.id !== g.id));
    setSilOnay(null);
    toast.info(`“${g.baslik}” kalıcı olarak silindi.`);
  }

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Görev Arşivi <span>{gorevler.length}</span></h1>
            <p>Arşivlenen görevler burada saklanır. Geri aldığınız görev orijinal panosuna döner.</p>
          </div>
        </header>

        <section className="fav-card" aria-label="Arşivlenen görevler">
          <label className="fav-search">
            <Icon name="search" size={17} />
            <input value={arama} onChange={e => setArama(e.target.value)} placeholder="Görev, müşteri, atanan veya sipariş kodu ara" aria-label="Arşivde ara" />
          </label>
          <div className="role-heads" role="tablist" aria-label="Orijinal pano">
            {FILTRELER.map(key => (
              <button key={key} type="button" role="tab" aria-selected={filtre === key} className={filtre === key ? "on" : ""} onClick={() => setFiltre(key)}>
                {key === "hepsi" ? "Tümü" : PANO_LABEL[key]} <span>{sayilar[key]}</span>
              </button>
            ))}
          </div>

          {gorunen.length === 0 ? (
            <div className="fav-empty">
              <strong>{gorevler.length === 0 ? "Arşivde görev yok" : "Eşleşen görev yok"}</strong>
              <p>{gorevler.length === 0 ? "Görev listesinden arşivlediğiniz kayıtlar burada görünür." : "Aramayı veya pano filtresini değiştirin."}</p>
            </div>
          ) : (
            <ul className="fav-list">
              {gorunen.map(g => {
                const meta = [g.siparisKodu, g.musteriAdi ? kisiAdi(g.musteriAdi) + (g.musteriTel ? ` · ${g.musteriTel}` : "") : "", g.aciklama].filter(Boolean).join(" · ");
                return (
                  <li key={g.id} className="task-archive-row">
                    <span className="fav-mark user-initials" title={kisiAdi(g.atanan)}>{basHarf(g.atanan)}</span>
                    <span className="fav-copy">
                      <strong>{g.baslik}</strong>
                      <small className="mtpl-snippet" title={meta}>{meta || "Ek bilgi yok"}</small>
                    </span>
                    <span className="task-archive-who">
                      <strong>{kisiAdi(g.atanan)}</strong>
                      <small>{PANO_LABEL[g.pano]} panosundan</small>
                    </span>
                    <span className={ETIKET_CLS[g.etiket]}>{g.etiket}</span>
                    <span className="task-archive-dates">
                      <small>Görev {g.tarih}</small>
                      <small>Arşiv {g.arsivTarihi}</small>
                    </span>
                    <span className="task-archive-actions">
                      {silOnay === g.id ? (
                        <>
                          <span>Silinsin mi?</span>
                          <button type="button" className="fav-delete" onClick={() => sil(g)}>Sil</button>
                          <button type="button" className="user-cancel" onClick={() => setSilOnay(null)}>Vazgeç</button>
                        </>
                      ) : (
                        <>
                          <button type="button" className="user-cancel" onClick={() => geriAl(g)} title="Görev listesine geri al">
                            <Icon name="undo" size={15} /> Geri al
                          </button>
                          <button type="button" className="task-archive-delete" onClick={() => setSilOnay(g.id)} aria-label={`${g.baslik} görevini kalıcı olarak sil`} title="Kalıcı olarak sil">
                            <Icon name="trash" size={15} />
                          </button>
                        </>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
