"use client";

import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";

// useLayoutEffect sunucuda uyarı vermesin diye izomorfik sarmalayıcı
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
import { AdminShell } from "../../AdminShell";
import { DatePicker } from "../../../components/DatePicker";
import { TimePicker } from "../../../components/TimePicker";
import { readOrderTasks } from "../../orderActionData";
import { useToast } from "../../../components/ToastProvider";
import { basHarf, kisiAdi } from "../taskFormat";
import { cssRect, cssViewport } from "../../../../lib/uiZoom";

// ── Tipler ────────────────────────────────────────────────────────────────────
type EtiketKey = "Acil" | "Arama Talebi" | "Önemli" | "Düşük Öncelikli" | "Hatırlatma";

interface YapilanItem { id: number; metin: string; tamamlandi: boolean; }
interface Gorev {
  id: number;
  baslik: string;
  pano: string;
  etiket: EtiketKey;
  tarih: string;
  siparisKodu?: string;
  musteriAdi?: string;
  musteriTel?: string;
  aciklama: string;
  atanan: string;
  yapilanlar: YapilanItem[];
}
interface Pano { key: string; baslik: string; sira: number; }

// ── Mock veri ─────────────────────────────────────────────────────────────────
const INIT_PANOLAR: Pano[] = [
  { key: "yapilacaklar", baslik: "Yapılacaklar", sira: 1 },
  { key: "yapiliyor",    baslik: "Yapılıyor",    sira: 2 },
  { key: "yapildi",      baslik: "Yapıldı",      sira: 3 },
];

let _nextId = 100;
const INIT_GOREVLER: Gorev[] = [
  { id: 1,  baslik: "EĞİTİM",                   pano: "yapilacaklar", etiket: "Hatırlatma", tarih: "03.07.2026 15:26", aciklama: "Hocam müsait olduğunuzda (en kısa sürede) MODÜL 17 ve 18 eğitimleri offline olarak sisteme yükleyebilir misiniz?", atanan: "NACİ MURAT", yapilanlar: [] },
  { id: 2,  baslik: "BİLGİLENDİRME",            pano: "yapilacaklar", etiket: "Acil",       tarih: "13.07.2026 13:30", siparisKodu: "SA251007010", musteriAdi: "PELİN UYSAL", musteriTel: "555 957 52 88", aciklama: "Ek analiz ödemeyini yapınca yazışması kapandı, geldiğinde bakabilir misiniz? ***TESLİMAT TARİHİ 4 AĞUSTOS SALI", atanan: "MEHMET MEŞE", yapilanlar: [] },
  { id: 3,  baslik: "Teslimat",                  pano: "yapilacaklar", etiket: "Acil",       tarih: "21.07.2026 16:57", siparisKodu: "SA260708001", musteriAdi: "KAAN NALBANT",   musteriTel: "555 830 01 23", aciklama: "Teslimat tarihi 31 Temmuz cuma ***pazartesi online görüşme ile birlikte teslim edilecek.", atanan: "ALİHSAN ŞÜKÜR", yapilanlar: [] },
  { id: 4,  baslik: "Rapor Güncelleme",          pano: "yapilacaklar", etiket: "Önemli",         tarih: "28.07.2026 11:10", siparisKodu: "SA260715003", musteriAdi: "EREN SAYGIN", musteriTel: "555 006 99 17", aciklama: "Müşteri raporda tablo düzenlemesi istiyor, geri bildirim beklenecek.", atanan: "SÜMEYYE İNAN", yapilanlar: [] },
  { id: 5,  baslik: "HATIRLATMA",                pano: "yapiliyor",    etiket: "Arama Talebi",   tarih: "08.06.2026 16:45", musteriAdi: "OZAN RONA",             musteriTel: "555 850 29 88", aciklama: "DÜZCE ÜNİ. Tıbbi Biyokimya Eylül başında webinar için aranacak.", atanan: "SÜMEYYE İNAN", yapilanlar: [] },
  { id: 6,  baslik: "Ek Analiz Ücreti Verilecek", pano: "yapiliyor",   etiket: "Önemli",         tarih: "31.07.2026 09:28", siparisKodu: "SA260301001", musteriAdi: "TOLGA UYSAL",            musteriTel: "555 981 40 77", aciklama: "", atanan: "NACİ MURAT", yapilanlar: [] },
  { id: 7,  baslik: "BORA RONA",             pano: "yapildi",      etiket: "Hatırlatma", tarih: "01.08.2026 18:00", siparisKodu: "TR260731004", musteriAdi: "BORA RONA",          musteriTel: "555 392 05 83", aciklama: "Ücret belirlendiği halde müşteri ödeme yapmadı. Siparişinin ücretlendirildiği hatırlatılacak!", atanan: "eistatistik ANALİZÖR", yapilanlar: [] },
  { id: 8,  baslik: "Eğitim",                    pano: "yapildi",      etiket: "Acil",       tarih: "01.08.2026 12:38", siparisKodu: "TR260716007", musteriAdi: "OĞUZ KARACA",      musteriTel: "555 770 31 76", aciklama: "Tekrar aradım, tel kullanılmamakta, ödeme yapmadı. Sistemden yazmıştım dönüş yok, iptal ediyorum.", atanan: "SÜMEYYE İNAN", yapilanlar: [] },
  { id: 9,  baslik: "Eğitim",                    pano: "yapildi",      etiket: "Acil",       tarih: "01.08.2026 12:43", siparisKodu: "TR260723004", musteriAdi: "MERT HIZIR",        musteriTel: "555 354 81 05", aciklama: "Henüz düşünme aşamasındayım dedi. Salı günü tekrar arayacağım, netleşmiş olacak.", atanan: "SÜMEYYE İNAN", yapilanlar: [] },
  { id: 10, baslik: "Bilgilendirme",              pano: "yapildi",      etiket: "Düşük Öncelikli", tarih: "28.07.2026 10:15", siparisKodu: "SA260722001", musteriAdi: "NEHİR ÖZKAN", musteriTel: "555 764 99 54", aciklama: "Analiz tamamlandı, müşteriye bildirim gönderildi.", atanan: "NACİ MURAT", yapilanlar: [] },
];

// ── Atanabilir kullanıcılar (Admin + Analistler) ─────────────────────────────
interface AtanabilirKullanici { value: string; label: string; rol: "Admin" | "Analist" | "Asistan"; }
const ATANABILIR: AtanabilirKullanici[] = [
  { value: "KEREM MURAT",           label: "Kerem Murat",           rol: "Admin"    },
  { value: "NACİ MURAT",            label: "Naci Murat",            rol: "Analist"  },
  { value: "SÜMEYYE İNAN",          label: "Sümeyye İnan",          rol: "Analist"  },
  { value: "MEHMET MEŞE",           label: "Mehmet Meşe",           rol: "Analist"  },
  { value: "ALİHSAN ŞÜKÜR",         label: "Alihsan Şükür",         rol: "Analist"  },
  { value: "eistatistik ANALİZÖR",  label: "eistatistik Analizör",  rol: "Analist"  },
  { value: "EMRE KAYA",             label: "Emre Kaya",             rol: "Asistan"  },
  { value: "DİLARA YILMAZ",         label: "Dilara Yılmaz",         rol: "Asistan"  },
];

const ROL_RENK: Record<AtanabilirKullanici["rol"], { bg: string; color: string }> = {
  Admin:   { bg: "#fff3f2", color: "#c85a51" },
  Analist: { bg: "var(--blue-soft)", color: "var(--blue)" },
  Asistan: { bg: "#f0faf6", color: "#287a55" },
};

// ── Etiket renk eşleşmesi ─────────────────────────────────────────────────────
const ETIKET_CLS: Record<EtiketKey, string> = {
  "Acil":             "gorev-etiket gorev-etiket-acil",
  "Arama Talebi":     "gorev-etiket gorev-etiket-aramatalebi",
  "Önemli":           "gorev-etiket gorev-etiket-onemli",
  "Düşük Öncelikli":  "gorev-etiket gorev-etiket-dusuk",
  "Hatırlatma":       "gorev-etiket gorev-etiket-hatirlatma",
};
const ETIKET_LIST: EtiketKey[] = ["Acil", "Arama Talebi", "Önemli", "Düşük Öncelikli", "Hatırlatma"];

// ── İkon ─────────────────────────────────────────────────────────────────────
type IName = "folder" | "plus" | "x" | "dots" | "trash" | "edit" | "archive" | "check" | "search";
function Icon({ name, size = 16 }: { name: IName; size?: number }) {
  const p: Record<IName, React.ReactNode> = {
    folder:  <><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></>,
    plus:    <><path d="M12 5v14M5 12h14" /></>,
    x:       <><path d="m18 6-12 12M6 6l12 12" /></>,
    dots:    <><circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none" /></>,
    trash:   <><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" /></>,
    edit:    <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z" /></>,
    archive: <><polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" /><line x1="10" y1="12" x2="14" y2="12" /></>,
    check:   <><path d="M20 6 9 17l-5-5" /></>,
    search:  <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.35-4.35" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p[name]}</svg>;
}

// ── SimpleSelect (portal, arama yok) ─────────────────────────────────────────
interface SSOption { value: string; label: string; meta?: string; metaBg?: string; metaColor?: string; }
function SimpleSelect({ id, value, onChange, options, placeholder = "Seçin" }: {
  id?: string; value: string; onChange: (v: string) => void;
  options: SSOption[]; placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pos,  setPos]  = useState({ top: 0, left: 0, width: 0 });
  const trigRef = useRef<HTMLButtonElement>(null);
  const panRef  = useRef<HTMLDivElement>(null);
  const ITEM_H  = 44; const PAD = 10;
  const panH    = options.length * ITEM_H + PAD;

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (trigRef.current?.contains(e.target as Node)) return;
      if (panRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown",   onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  function toggle() {
    if (!trigRef.current) return;
    const r = cssRect(trigRef.current);
    const spaceBelow = cssViewport().height - r.bottom - 8;
    const top = spaceBelow < panH ? r.top - panH - 4 : r.bottom + 4;
    setPos({ top, left: r.left, width: r.width });
    setOpen(o => !o);
  }

  const selected = options.find(o => o.value === value);

  const panel = (
    <div ref={panRef} className="cs-panel task-select-panel" role="listbox"
      style={{ top: pos.top, left: pos.left, width: pos.width }}>
      {options.map(o => (
        <button key={o.value} role="option" aria-selected={o.value === value}
          className={`cs-option task-select-option${o.value === value ? " active" : ""}`}
          onClick={() => { onChange(o.value); setOpen(false); }}>
          <span>{o.label}</span>
          {o.meta && (
            <span className="task-select-meta" style={{ background: o.metaBg ?? "var(--canvas)", color: o.metaColor ?? "var(--muted)" }}>
              {o.meta}
            </span>
          )}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <button id={id} ref={trigRef} type="button" aria-haspopup="listbox" aria-expanded={open}
        className={`cs-trigger task-select-trigger${open ? " open" : ""}`} onClick={toggle}>
        <span className="task-select-value">
          {selected ? (
            <>
              <span>{selected.label}</span>
              {selected.meta && (
                <span className="task-select-meta compact" style={{ background: selected.metaBg ?? "var(--canvas)", color: selected.metaColor ?? "var(--muted)" }}>
                  {selected.meta}
                </span>
              )}
            </>
          ) : <span className="cs-placeholder">{placeholder}</span>}
        </span>
        <span className="cs-arrow">▾</span>
      </button>
      {open && typeof document !== "undefined" && createPortal(panel, document.body)}
    </>
  );
}

// ── Kart 3-nokta menüsü ───────────────────────────────────────────────────────
function CardMenu({ onEdit, onArchive, onDelete }: {
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [pos,  setPos]  = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const panRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (btnRef.current?.contains(e.target as Node)) return;
      if (panRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown",   onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  function toggle() {
    if (!btnRef.current) return;
    const r = cssRect(btnRef.current);
    setPos({ top: r.bottom + 4, left: r.right - 156 });
    setOpen(o => !o);
  }

  const menu = (
    <div ref={panRef} className="task-context-menu" role="menu" style={{ top: pos.top, left: pos.left }}>
      <button role="menuitem"
        onClick={() => { setOpen(false); onEdit(); }}>
        <Icon name="edit" size={14} />Düzenle
      </button>
      <button role="menuitem"
        onClick={() => { setOpen(false); onArchive(); }}>
        <Icon name="archive" size={14} />Arşivle
      </button>
      <div className="task-context-separator" />
      <button className="danger" role="menuitem"
        onClick={() => { setOpen(false); onDelete(); }}>
        <Icon name="trash" size={14} />Sil
      </button>
    </div>
  );

  return (
    <>
      <button ref={btnRef} className="task-card-menu-trigger" type="button" aria-haspopup="menu" aria-expanded={open} onClick={toggle}
        aria-label="Kart seçenekleri">
        <Icon name="dots" size={16} />
      </button>
      {open && typeof document !== "undefined" && createPortal(menu, document.body)}
    </>
  );
}

// ── Görev kartı ───────────────────────────────────────────────────────────────
function GorevCard({ gorev, dragging, onRef, onDragStart, onDragEnd, onDragOverCard, onEdit, onArchive, onDelete }: {
  gorev: Gorev;
  dragging: boolean;
  onRef: (el: HTMLElement | null) => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: () => void;
  onDragOverCard: (e: React.DragEvent) => void;
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
}) {
  return (
    <article ref={onRef} className={`gorev-card${dragging ? " dragging" : ""}`}
      draggable onDragStart={onDragStart} onDragEnd={onDragEnd} onDragOver={onDragOverCard}>
      <div className="gorev-card-top">
        <span className={ETIKET_CLS[gorev.etiket]}>{gorev.etiket}</span>
        <span className="gorev-card-tarih">{gorev.tarih}</span>
      </div>
      <p className="gorev-card-title">{gorev.baslik}</p>
      {gorev.siparisKodu && (
        <div className="gorev-card-meta">
          <span className="gorev-card-meta-icon"><Icon name="folder" size={13} /></span>
          <span>{gorev.siparisKodu}</span>
        </div>
      )}
      {gorev.musteriAdi && (
        <div className="gorev-card-meta">
          <span className="gorev-card-meta-icon"><Icon name="folder" size={13} /></span>
          <span>{kisiAdi(gorev.musteriAdi)}{gorev.musteriTel ? ` · ${gorev.musteriTel}` : ""}</span>
        </div>
      )}
      {gorev.aciklama && <p className="gorev-card-desc">{gorev.aciklama}</p>}
      <div className="gorev-card-foot">
        <span className="gorev-card-atanan"><i aria-hidden="true">{basHarf(gorev.atanan)}</i>{kisiAdi(gorev.atanan)}</span>
        <CardMenu onEdit={onEdit} onArchive={onArchive} onDelete={onDelete} />
      </div>
    </article>
  );
}

// ── Görev modalı (ekle + düzenle) ────────────────────────────────────────────
function GorevModal({ panolar, initial, onClose, onSave }: {
  panolar: Pano[];
  initial?: Gorev;
  onClose: () => void;
  onSave: (g: Omit<Gorev, "id"> & { id?: number }) => void;
}) {
  const toast = useToast();
  const isEdit = !!initial;

  function parseTarihSaat(tarih: string) {
    const parts = tarih.split(" ");
    return { tarih: parts[0] ?? "", saat: parts[1] ?? "" };
  }

  const init = initial ? parseTarihSaat(initial.tarih) : { tarih: "", saat: "" };

  const [baslik,     setBaslik]     = useState(initial?.baslik ?? "");
  const [pano,       setPano]       = useState(initial?.pano ?? panolar[0]?.key ?? "");
  const [atanan,     setAtanan]     = useState(initial?.atanan ?? ATANABILIR[0].value);
  const [tarih,      setTarih]      = useState(init.tarih);
  const [saat,       setSaat]       = useState(init.saat);
  const [etiket,     setEtiket]     = useState<EtiketKey>((initial?.etiket as EtiketKey) ?? ETIKET_LIST[0]);
  const [aciklama,   setAciklama]   = useState(initial?.aciklama ?? "");
  const [yapilanlar, setYapilanlar] = useState<YapilanItem[]>(initial?.yapilanlar ?? []);

  function addYapilanlar() {
    setYapilanlar(prev => [...prev, { id: Date.now(), metin: "", tamamlandi: false }]);
  }
  function updateYapilanlar(id: number, metin: string) {
    setYapilanlar(prev => prev.map(y => y.id === id ? { ...y, metin } : y));
  }
  function removeYapilanlar(id: number) {
    setYapilanlar(prev => prev.filter(y => y.id !== id));
  }

  function handleSave() {
    if (!baslik.trim()) return;
    const tarihStr = [tarih, saat].filter(Boolean).join(" ");
    onSave({
      ...(isEdit ? { id: initial!.id } : {}),
      baslik:    baslik.trim(),
      pano,
      etiket,
      atanan,
      tarih:     tarihStr || new Date().toLocaleDateString("tr-TR"),
      aciklama:  aciklama.trim(),
      yapilanlar: yapilanlar.filter(y => y.metin.trim()),
      ...(isEdit ? { siparisKodu: initial!.siparisKodu, musteriAdi: initial!.musteriAdi, musteriTel: initial!.musteriTel } : {}),
    });
    toast.success(isEdit ? "Görev güncellendi." : "Görev oluşturuldu.");
    onClose();
  }

  const panoOptions   = panolar.map(p => ({ value: p.key, label: p.baslik }));
  const etiketOptions = ETIKET_LIST.map(e => ({ value: e, label: e }));
  const atananOptions = ATANABILIR.map(k => ({
    value:     k.value,
    label:     k.label,
    meta:      k.rol,
    metaBg:    ROL_RENK[k.rol].bg,
    metaColor: ROL_RENK[k.rol].color,
  }));

  return (
    <div className="admin-modal-backdrop" role="presentation" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="gm-title">
        <header className="admin-modal-head">
          <h2 id="gm-title">{isEdit ? "Kartı Düzenle" : "Kart Bilgileri"}</h2>
          <button className="admin-modal-close" onClick={onClose} aria-label="Kapat">×</button>
        </header>

        <div className="admin-modal-body">
          {/* Satır 1: Başlık + Pano */}
          <div className="admin-modal-grid-2">
            <div className="form-field">
              <label htmlFor="gm-baslik">İş Başlığı</label>
              <input id="gm-baslik" type="text" placeholder="Görev başlığı"
                value={baslik} onChange={e => setBaslik(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="gm-pano">Pano Adı</label>
              <SimpleSelect id="gm-pano" value={pano} onChange={setPano} options={panoOptions} placeholder="Pano seçin" />
            </div>
          </div>

          {/* Satır 2: Atananlar + Bitirme Zamanı + Etiket */}
          <div className="admin-modal-grid-3">
            <div className="form-field">
              <label htmlFor="gm-atanan">Atananlar</label>
              <SimpleSelect id="gm-atanan" value={atanan} onChange={setAtanan}
                options={atananOptions} placeholder="Kişi seçin" />
            </div>
            <div className="form-field">
              <label>Bitirme Zamanı</label>
              <div className="task-datetime-grid">
                <DatePicker value={tarih} onChange={setTarih} placeholder="GG.AA.YYYY" />
                <TimePicker value={saat}  onChange={setSaat} />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="gm-etiket">Etiket</label>
              <SimpleSelect id="gm-etiket" value={etiket} onChange={v => setEtiket(v as EtiketKey)} options={etiketOptions} />
            </div>
          </div>

          {/* Açıklama */}
          <div className="form-field">
            <label htmlFor="gm-aciklama">Açıklama</label>
            <textarea id="gm-aciklama" rows={4} placeholder="Görev açıklaması veya notlar…"
              value={aciklama} onChange={e => setAciklama(e.target.value)}
              className="task-resizable-textarea" />
          </div>

          {/* Yapılacaklar listesi */}
          <div className="form-field">
            <label>Yapılacaklar Listesi</label>
            <div className="yapilanlar-list">
              {yapilanlar.map(y => (
                <div key={y.id} className="yapilanlar-item">
                  <input className="yapilanlar-input" type="text" placeholder="Yapılacak madde…"
                    value={y.metin} onChange={e => updateYapilanlar(y.id, e.target.value)} />
                  <button type="button" className="yapilanlar-remove" onClick={() => removeYapilanlar(y.id)} aria-label="Kaldır">
                    <Icon name="x" size={13} />
                  </button>
                </div>
              ))}
              <button type="button" className="yapilanlar-add" onClick={addYapilanlar}>
                <Icon name="plus" size={13} /> Ekle
              </button>
            </div>
          </div>
        </div>

        <footer className="admin-modal-foot">
          <button className="btn-cancel" onClick={onClose}>Kapat</button>
          <button className="btn-save" onClick={handleSave} disabled={!baslik.trim()}
            >
            {isEdit ? "Güncelle" : "Kaydet"}
          </button>
        </footer>
      </section>
    </div>
  );
}

// ── Yeni Pano modalı ──────────────────────────────────────────────────────────
function PanoEkleModal({ onClose, onSave, mevcutSira }: {
  onClose: () => void;
  onSave: (p: Omit<Pano, "key">) => void;
  mevcutSira: number;
}) {
  const toast = useToast();
  const [baslik,   setBaslik]   = useState("");
  const [sira,     setSira]     = useState(String(mevcutSira + 1));
  const [aciklama, setAciklama] = useState("");

  function handleSave() {
    if (!baslik.trim()) return;
    onSave({ baslik: baslik.trim().toUpperCase(), sira: parseInt(sira) || mevcutSira + 1 });
    toast.success("Pano oluşturuldu.");
    onClose();
  }

  return (
    <div className="admin-modal-backdrop" role="presentation" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="admin-modal task-board-modal" role="dialog" aria-modal="true" aria-labelledby="pm-title">
        <header className="admin-modal-head">
          <h2 id="pm-title">Pano Bilgileri</h2>
          <button className="admin-modal-close" onClick={onClose} aria-label="Kapat">×</button>
        </header>

        <div className="admin-modal-body">
          <div className="task-board-form-box">
            <div className="task-board-form-grid">
              <div className="form-field">
                <label htmlFor="pm-baslik">Pano Başlığı</label>
                <input id="pm-baslik" type="text" placeholder="Pano başlığı"
                  value={baslik} onChange={e => setBaslik(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="pm-sira">Pano Sırası</label>
                <input id="pm-sira" type="number" min={1}
                  value={sira} onChange={e => setSira(e.target.value)} />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="pm-aciklama">Açıklama</label>
              <textarea id="pm-aciklama" rows={3} placeholder="Açıklama"
                value={aciklama} onChange={e => setAciklama(e.target.value)}
                className="task-resizable-textarea" />
            </div>
          </div>
        </div>

        <footer className="admin-modal-foot">
          <button className="btn-cancel" onClick={onClose}>Kapat</button>
          <button className="btn-save" onClick={handleSave} disabled={!baslik.trim()}
            >
            Kaydet
          </button>
        </footer>
      </section>
    </div>
  );
}

// ── Ana sayfa ─────────────────────────────────────────────────────────────────
export function TaskKanbanContent() {
  const [panolar,   setPanolar]   = useState<Pano[]>(INIT_PANOLAR);
  const [gorevler,  setGorevler]  = useState<Gorev[]>(INIT_GOREVLER);
  const [gorevModal,   setGorevModal]   = useState(false);
  const [editingGorev, setEditingGorev] = useState<Gorev | null>(null);
  const [panoModal,    setPanoModal]    = useState(false);
  const [arama,        setArama]        = useState("");
  const [filtreEtiket, setFiltreEtiket] = useState("hepsi");
  const [filtreAtanan, setFiltreAtanan] = useState("hepsi");
  const [draggingId,   setDraggingId]   = useState<number | null>(null);
  const [dragOverPano, setDragOverPano] = useState<string | null>(null);
  const cardRefs = useRef<Map<number, HTMLElement>>(new Map());
  const prevRects = useRef<Map<number, ReturnType<typeof cssRect>>>(new Map());

  // FLIP: kartların sırası değiştiğinde yeni konumlarına yumuşak kaysın
  useIsoLayoutEffect(() => {
    const refs = cardRefs.current;
    const newRects = new Map<number, ReturnType<typeof cssRect>>();
    refs.forEach((el, id) => newRects.set(id, cssRect(el)));
    refs.forEach((el, id) => {
      const prev = prevRects.current.get(id);
      const next = newRects.get(id);
      if (!prev || !next) return;
      const dx = prev.left - next.left;
      const dy = prev.top - next.top;
      if (!dx && !dy) return;
      el.style.transition = "none";
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        el.style.transition = "transform .18s ease";
        el.style.transform = "";
      });
    });
    prevRects.current = newRects;
  });

  useEffect(() => {
    const saved = readOrderTasks().map((task, index): Gorev => ({ id: -(index + 1), baslik: task.title, pano: "yapilacaklar", etiket: "Önemli", tarih: task.dueDate, siparisKodu: task.orderCode, aciklama: task.description, atanan: task.assignee, yapilanlar: [] }));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hesap bazlı tarayıcı kayıtları hydration sonrasında yüklenir
    setGorevler([...saved, ...INIT_GOREVLER]);
  }, []);

  const maxSira = panolar.reduce((m, p) => Math.max(m, p.sira), 0);

  function addGorev(g: Omit<Gorev, "id"> & { id?: number }) {
    setGorevler(prev => [{ id: ++_nextId, ...g } as Gorev, ...prev]);
  }

  function updateGorev(g: Omit<Gorev, "id"> & { id?: number }) {
    setGorevler(prev => prev.map(existing =>
      existing.id === g.id ? { ...existing, ...g } as Gorev : existing
    ));
  }

  function archiveGorev(id: number) {
    setGorevler(prev => prev.filter(g => g.id !== id));
  }

  function deleteGorev(id: number) {
    setGorevler(prev => prev.filter(g => g.id !== id));
  }

  function addPano(p: Omit<Pano, "key">) {
    const key = `pano-${Date.now()}`;
    setPanolar(prev => [...prev, { key, ...p }]);
  }

  function moveGorevTo(id: number, target: { pano: string; anchorId: number | null; below: boolean }) {
    setGorevler(prev => {
      const dragged = prev.find(g => g.id === id);
      if (!dragged) return prev;
      const rest = prev.filter(g => g.id !== id);
      const moved: Gorev = { ...dragged, pano: target.pano };
      let insertAt: number;
      if (target.anchorId == null || target.anchorId === id) {
        insertAt = rest.length;
      } else {
        const idx = rest.findIndex(g => g.id === target.anchorId);
        insertAt = idx === -1 ? rest.length : (target.below ? idx + 1 : idx);
      }
      rest.splice(insertAt, 0, moved);
      // Sıra ve pano aynıysa gereksiz yeniden render etme (titremeyi önler)
      if (rest.length === prev.length && rest.every((g, i) => g.id === prev[i].id && g.pano === prev[i].pano)) {
        return prev;
      }
      return rest;
    });
  }

  function endDrag() {
    setDraggingId(null);
    setDragOverPano(null);
  }

  const q = arama.trim().toLocaleLowerCase("tr");
  const gorevlerFiltreli = gorevler.filter(g => {
    if (filtreEtiket !== "hepsi" && g.etiket !== filtreEtiket) return false;
    if (filtreAtanan !== "hepsi" && g.atanan !== filtreAtanan) return false;
    if (!q) return true;
    const hay = [g.baslik, g.aciklama, g.atanan, g.siparisKodu, g.musteriAdi, g.musteriTel]
      .filter(Boolean).join(" ").toLocaleLowerCase("tr");
    return hay.includes(q);
  });

  const etiketFiltreOptions = [{ value: "hepsi", label: "Tüm Etiketler" }, ...ETIKET_LIST.map(e => ({ value: e, label: e }))];
  const atananFiltreOptions = [{ value: "hepsi", label: "Tüm Atananlar" }, ...ATANABILIR.map(k => ({ value: k.value, label: k.label }))];

  const sorted = [...panolar].sort((a, b) => a.sira - b.sira);

  return (
    <>
      <div className="fav-page kanban-page">
        <header className="fav-head">
          <div>
            <h1>Görev Panosu <span>{gorevler.length}</span></h1>
            <p>Görevleri panolar arasında sürükleyerek taşıyın. Kart menüsünden düzenleyin, arşivleyin veya silin.</p>
          </div>
          <div className="task-head-actions">
            <button type="button" className="user-cancel" onClick={() => setPanoModal(true)}>
              <Icon name="plus" size={15} /> Yeni pano
            </button>
            <button type="button" className="orders-create" onClick={() => setGorevModal(true)}>
              <Icon name="plus" size={15} /> Yeni görev
            </button>
          </div>
        </header>

        <section className="fav-card task-toolbar" aria-label="Görev filtreleri">
          <label className="fav-search">
            <Icon name="search" size={17} />
            <input type="text" placeholder="Görev, müşteri veya sipariş kodu ara"
              value={arama} onChange={e => setArama(e.target.value)} aria-label="Görevlerde ara" />
          </label>
          <div className="task-toolbar-filters">
            <SimpleSelect value={filtreEtiket} onChange={setFiltreEtiket} options={etiketFiltreOptions} />
            <SimpleSelect value={filtreAtanan} onChange={setFiltreAtanan} options={atananFiltreOptions} />
            <span className="fav-count">{gorevlerFiltreli.length} görev</span>
          </div>
        </section>

        <div className="kanban-board">
          {sorted.map(pano => {
            const cards = gorevlerFiltreli.filter(g => g.pano === pano.key);
            return (
              <div key={pano.key}
                className={`kanban-col${dragOverPano === pano.key ? " drag-over" : ""}`}
                onDragOver={e => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dragOverPano !== pano.key) setDragOverPano(pano.key);
                  // Kart dışı boş alana gelince: bu panonun sonuna taşı (canlı)
                  if (draggingId != null && !(e.target as HTMLElement).closest(".gorev-card")) {
                    moveGorevTo(draggingId, { pano: pano.key, anchorId: null, below: false });
                  }
                }}
                onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOverPano(null); }}
                onDrop={e => { e.preventDefault(); endDrag(); }}
              >
                <div className="kanban-col-head">
                  <i className={`kanban-col-dot ${pano.key}`} aria-hidden="true" />
                  <span className="kanban-col-title">{pano.baslik}</span>
                  <span className="kanban-col-count">{cards.length}</span>
                </div>
                {cards.map(gorev => (
                  <GorevCard
                    key={gorev.id}
                    gorev={gorev}
                    dragging={draggingId === gorev.id}
                    onRef={el => { if (el) cardRefs.current.set(gorev.id, el); else cardRefs.current.delete(gorev.id); }}
                    onDragStart={e => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(gorev.id)); setDraggingId(gorev.id); }}
                    onDragEnd={endDrag}
                    onDragOverCard={e => {
                      e.preventDefault();
                      if (draggingId == null || gorev.id === draggingId) return;
                      // İmleç kartın orta çizgisinin üstünde mi altında mı? -> canlı yerleştir
                      const r = e.currentTarget.getBoundingClientRect();
                      const below = e.clientY > r.top + r.height / 2;
                      moveGorevTo(draggingId, { pano: pano.key, anchorId: gorev.id, below });
                    }}
                    onEdit={() => setEditingGorev(gorev)}
                    onArchive={() => archiveGorev(gorev.id)}
                    onDelete={() => deleteGorev(gorev.id)}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {gorevModal && (
        <GorevModal
          panolar={panolar}
          onClose={() => setGorevModal(false)}
          onSave={g => { addGorev(g); setGorevModal(false); }}
        />
      )}
      {editingGorev && (
        <GorevModal
          panolar={panolar}
          initial={editingGorev}
          onClose={() => setEditingGorev(null)}
          onSave={g => { updateGorev(g); setEditingGorev(null); }}
        />
      )}
      {panoModal && (
        <PanoEkleModal
          mevcutSira={maxSira}
          onClose={() => setPanoModal(false)}
          onSave={p => { addPano(p); setPanoModal(false); }}
        />
      )}
    </>
  );
}

export default function GorevListesiKartPage() {
  return <AdminShell><TaskKanbanContent /></AdminShell>;
}
