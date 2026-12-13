"use client";

import { useState, useRef, useEffect, useLayoutEffect, useMemo } from "react";
import { createPortal } from "react-dom";

// useLayoutEffect sunucuda uyarı vermesin diye izomorfik sarmalayıcı
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
import { AdminShell } from "../../AdminShell";
import { DatePicker } from "../../../components/DatePicker";
import { TimePicker } from "../../../components/TimePicker";
import { useToast } from "../../../components/ToastProvider";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { basHarf, kisiAdi } from "../taskFormat";
import { cssRect, cssViewport } from "../../../../lib/uiZoom";
import { useResource } from "@/lib/api/useResource";
import { archiveTask, createTask, createTaskBoard, deleteTask, demoTaskAssignees, demoTaskBoards, demoTaskList, listTaskAssignees, listTaskBoards, listTasks, moveTask, updateTask, type TaskAssignee } from "@/lib/api/tasks";
import { assigneeOptions, ETIKET_CLS, ETIKET_LIST, toGorev, toPano, toTaskInput, type EtiketKey, type Gorev, type GorevForm, type Pano, type YapilanItem } from "../taskView";

// Geçici kimlikler: sunucu cevabı gelene kadar iyimser eklenen kart/pano.
let _tempId = 0;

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
function GorevModal({ panolar, assignees, initial, onClose, onSave }: {
  panolar: Pano[];
  assignees: TaskAssignee[];
  initial?: Gorev;
  onClose: () => void;
  onSave: (g: GorevForm) => void;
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
  const [atanan,     setAtanan]     = useState(initial ? (initial.atananId != null ? String(initial.atananId) : "") : String(assignees[0]?.id ?? ""));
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
      atanan:    assignees.find(k => String(k.id) === atanan)?.name ?? initial?.atanan ?? "",
      atananId:  atanan ? Number(atanan) : null,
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
  const atananOptions = assigneeOptions(assignees);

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
    onSave({ baslik: baslik.trim().toUpperCase(), sira: parseInt(sira) || mevcutSira + 1, aciklama: aciklama.trim() || undefined });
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
  const toast = useToast();
  const boardsState    = useResource(() => listTaskBoards().then(items => items.map(toPano)), [], { demoInitial: () => demoTaskBoards().map(toPano) });
  const tasksState     = useResource(() => listTasks().then(items => items.map(toGorev)), [], { demoInitial: () => demoTaskList().map(toGorev) });
  const assigneesState = useResource(() => listTaskAssignees(), [], { demoInitial: demoTaskAssignees });
  const panolar   = useMemo(() => boardsState.data ?? [], [boardsState.data]);
  const gorevler  = useMemo(() => tasksState.data ?? [], [tasksState.data]);
  const assignees = assigneesState.data ?? [];
  const setPanolar  = (update: (prev: Pano[]) => Pano[]) => boardsState.setData(current => update(current ?? []));
  const setGorevler = (update: (prev: Gorev[]) => Gorev[]) => tasksState.setData(current => update(current ?? []));
  const dragStart = useRef<{ id: number; pano: string; index: number } | null>(null);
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

  const maxSira = panolar.reduce((m, p) => Math.max(m, p.sira), 0);

  // İşlem başarısızsa sunucudaki son hâl yeniden alınır ve kullanıcı bilgilendirilir.
  function failed(reason: unknown) {
    toast.error(reason instanceof Error ? reason.message : "İşlem tamamlanamadı.");
    tasksState.reload();
    boardsState.reload();
  }

  function addGorev(g: GorevForm) {
    const tempId = --_tempId;
    setGorevler(prev => [{ ...g, id: tempId, arsivTarihi: "" }, ...prev]);
    createTask(toTaskInput(g))
      .then(task => setGorevler(prev => prev.map(existing => existing.id === tempId ? toGorev(task) : existing)))
      .catch(failed);
  }

  function updateGorev(g: GorevForm) {
    setGorevler(prev => prev.map(existing =>
      existing.id === g.id ? { ...existing, ...g } as Gorev : existing
    ));
    if (g.id != null) updateTask(g.id, toTaskInput(g)).catch(failed);
  }

  function archiveGorev(id: number) {
    setGorevler(prev => prev.filter(g => g.id !== id));
    archiveTask(id).catch(failed);
  }

  function deleteGorev(id: number) {
    setGorevler(prev => prev.filter(g => g.id !== id));
    deleteTask(id).catch(failed);
  }

  function addPano(p: Omit<Pano, "key">) {
    const key = `pano-tmp-${--_tempId}`;
    setPanolar(prev => [...prev, { key, ...p }]);
    createTaskBoard({ title: p.baslik, position: p.sira, description: p.aciklama })
      .then(board => setPanolar(prev => prev.map(existing => existing.key === key ? toPano(board) : existing)))
      .catch(failed);
  }

  function boardIndex(list: Gorev[], id: number) {
    const gorev = list.find(g => g.id === id);
    return gorev ? { pano: gorev.pano, index: list.filter(g => g.pano === gorev.pano).findIndex(g => g.id === id) } : null;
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
    // Bırakılan konum başlangıçtan farklıysa sunucuya bildirilir (drop + dragend iki kez çağırır; ref tek sefer sağlar).
    const start = dragStart.current;
    dragStart.current = null;
    if (!start) return;
    const end = boardIndex(gorevler, start.id);
    if (!end || (end.pano === start.pano && end.index === start.index)) return;
    moveTask(start.id, { boardKey: end.pano, position: end.index }).catch(failed);
  }

  const q = arama.trim().toLocaleLowerCase("tr");
  const gorevlerFiltreli = gorevler.filter(g => {
    if (filtreEtiket !== "hepsi" && g.etiket !== filtreEtiket) return false;
    if (filtreAtanan !== "hepsi" && String(g.atananId) !== filtreAtanan) return false;
    if (!q) return true;
    const hay = [g.baslik, g.aciklama, g.atanan, g.siparisKodu, g.musteriAdi, g.musteriTel]
      .filter(Boolean).join(" ").toLocaleLowerCase("tr");
    return hay.includes(q);
  });

  const etiketFiltreOptions = [{ value: "hepsi", label: "Tüm Etiketler" }, ...ETIKET_LIST.map(e => ({ value: e, label: e }))];
  const atananFiltreOptions = [{ value: "hepsi", label: "Tüm Atananlar" }, ...assigneeOptions(assignees).map(k => ({ value: k.value, label: k.label }))];

  const sorted = [...panolar].sort((a, b) => a.sira - b.sira);

  return (
    <>
      <div className="fav-page kanban-page">
        <header className="fav-head">
          <div>
            <h1>Görev Panosu <span>{gorevler.length}</span></h1>
            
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

        <ResourceStatus state={tasksState} label="Görevler" />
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
                    onDragStart={e => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(gorev.id)); setDraggingId(gorev.id); const at = boardIndex(gorevler, gorev.id); dragStart.current = at && { id: gorev.id, ...at }; }}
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
          assignees={assignees}
          onClose={() => setGorevModal(false)}
          onSave={g => { addGorev(g); setGorevModal(false); }}
        />
      )}
      {editingGorev && (
        <GorevModal
          panolar={panolar}
          assignees={assignees}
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
