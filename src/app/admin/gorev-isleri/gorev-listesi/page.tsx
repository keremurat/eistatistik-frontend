"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { AdminShell } from "../../AdminShell";
import { DatePicker } from "../../../components/DatePicker";
import { TimePicker } from "../../../components/TimePicker";
import { useToast } from "../../../components/ToastProvider";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { basHarf, kisiAdi } from "../taskFormat";
import { cssRect, cssViewport } from "../../../../lib/uiZoom";
import { useResource } from "@/lib/api/useResource";
import { archiveTask, bulkUpdateTasks, createTask, createTaskBoard, deleteTask, demoTaskAssignees, demoTaskBoards, demoTaskList, listTaskAssignees, listTaskBoards, listTasks, updateTask, type TaskAssignee } from "@/lib/api/tasks";
import { assigneeOptions, ETIKET_CLS, ETIKET_LIST, toGorev, toPano, toTaskInput, type EtiketKey, type Gorev, type GorevForm, type Pano, type YapilanItem } from "../taskView";

// Geçici kimlikler: sunucu cevabı gelene kadar iyimser eklenen kart/pano.
let _tempId = 0;

// ── İkon ─────────────────────────────────────────────────────────────────────
type IName = "folder" | "plus" | "x" | "dots" | "trash" | "edit" | "archive" | "check" | "chevron" | "move" | "search";
function Icon({ name, size = 16 }: { name: IName; size?: number }) {
  const p: Record<IName, React.ReactNode> = {
    folder:  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />,
    plus:    <><path d="M12 5v14M5 12h14" /></>,
    x:       <><path d="m18 6-12 12M6 6l12 12" /></>,
    dots:    <><circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none" /></>,
    trash:   <><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" /></>,
    edit:    <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z" /></>,
    archive: <><polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" /><line x1="10" y1="12" x2="14" y2="12" /></>,
    check:   <path d="M20 6 9 17l-5-5" />,
    chevron: <path d="m6 9 6 6 6-6" />,
    move:    <><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20" /></>,
    search:  <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.35-4.35" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p[name]}</svg>;
}

// ── SimpleSelect ──────────────────────────────────────────────────────────────
interface SSOption { value: string; label: string; meta?: string; metaBg?: string; metaColor?: string; }
function SimpleSelect({ id, value, onChange, options, placeholder = "Seçin" }: {
  id?: string; value: string; onChange: (v: string) => void; options: SSOption[]; placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const trigRef = useRef<HTMLButtonElement>(null);
  const panRef  = useRef<HTMLDivElement>(null);
  const panH    = options.length * 44 + 10;

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (trigRef.current?.contains(e.target as Node)) return;
      if (panRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  function toggle() {
    if (!trigRef.current) return;
    const r = cssRect(trigRef.current);
    const top = cssViewport().height - r.bottom - 8 < panH ? r.top - panH - 4 : r.bottom + 4;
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
          {o.meta && <span className="task-select-meta" style={{ background: o.metaBg ?? "var(--canvas)", color: o.metaColor ?? "var(--muted)" }}>{o.meta}</span>}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <button id={id} ref={trigRef} type="button" aria-haspopup="listbox" aria-expanded={open}
        className={`cs-trigger task-select-trigger${open ? " open" : ""}`} onClick={toggle}>
        <span className="task-select-value">
          {selected
            ? <><span>{selected.label}</span>{selected.meta && <span className="task-select-meta compact" style={{ background: selected.metaBg ?? "var(--canvas)", color: selected.metaColor ?? "var(--muted)" }}>{selected.meta}</span>}</>
            : <span className="cs-placeholder">{placeholder}</span>}
        </span>
        <span className="cs-arrow">▾</span>
      </button>
      {open && typeof document !== "undefined" && createPortal(panel, document.body)}
    </>
  );
}

// ── Görev modalı (ekle + düzenle) ────────────────────────────────────────────
function GorevModal({ panolar, assignees, initial, onClose, onSave }: {
  panolar: Pano[]; assignees: TaskAssignee[]; initial?: Gorev; onClose: () => void;
  onSave: (g: GorevForm) => void;
}) {
  const toast = useToast();
  const isEdit = !!initial;
  const parseDT = (s: string) => { const p = s.split(" "); return { t: p[0] ?? "", s: p[1] ?? "" }; };
  const init = initial ? parseDT(initial.tarih) : { t: "", s: "" };

  const [baslik,     setBaslik]     = useState(initial?.baslik ?? "");
  const [pano,       setPano]       = useState(initial?.pano ?? panolar[0]?.key ?? "");
  const [atanan,     setAtanan]     = useState(initial ? (initial.atananId != null ? String(initial.atananId) : "") : String(assignees[0]?.id ?? ""));
  const [tarih,      setTarih]      = useState(init.t);
  const [saat,       setSaat]       = useState(init.s);
  const [etiket,     setEtiket]     = useState<EtiketKey>((initial?.etiket as EtiketKey) ?? ETIKET_LIST[0]);
  const [aciklama,   setAciklama]   = useState(initial?.aciklama ?? "");
  const [yapilanlar, setYapilanlar] = useState<YapilanItem[]>(initial?.yapilanlar ?? []);

  function handleSave() {
    if (!baslik.trim()) return;
    const tarihStr = [tarih, saat].filter(Boolean).join(" ");
    onSave({
      ...(isEdit ? { id: initial!.id, siparisKodu: initial!.siparisKodu, musteriAdi: initial!.musteriAdi, musteriTel: initial!.musteriTel } : {}),
      baslik: baslik.trim(), pano, etiket,
      atanan: assignees.find(k => String(k.id) === atanan)?.name ?? initial?.atanan ?? "",
      atananId: atanan ? Number(atanan) : null,
      tarih: tarihStr || new Date().toLocaleDateString("tr-TR"),
      aciklama: aciklama.trim(),
      yapilanlar: yapilanlar.filter(y => y.metin.trim()),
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
          <div className="admin-modal-grid-2">
            <div className="form-field"><label htmlFor="gm-b">İş Başlığı</label><input id="gm-b" type="text" placeholder="Görev başlığı" value={baslik} onChange={e => setBaslik(e.target.value)} /></div>
            <div className="form-field"><label htmlFor="gm-p">Pano Adı</label><SimpleSelect id="gm-p" value={pano} onChange={setPano} options={panoOptions} placeholder="Pano seçin" /></div>
          </div>
          <div className="admin-modal-grid-3">
            <div className="form-field"><label htmlFor="gm-a">Atananlar</label><SimpleSelect id="gm-a" value={atanan} onChange={setAtanan} options={atananOptions} placeholder="Kişi seçin" /></div>
            <div className="form-field">
              <label>Bitirme Zamanı</label>
              <div className="task-datetime-grid">
                <DatePicker value={tarih} onChange={setTarih} placeholder="GG.AA.YYYY" />
                <TimePicker value={saat}  onChange={setSaat} />
              </div>
            </div>
            <div className="form-field"><label htmlFor="gm-e">Etiket</label><SimpleSelect id="gm-e" value={etiket} onChange={v => setEtiket(v as EtiketKey)} options={etiketOptions} /></div>
          </div>
          <div className="form-field"><label htmlFor="gm-ac">Açıklama</label><textarea className="task-resizable-textarea" id="gm-ac" rows={4} placeholder="Görev açıklaması…" value={aciklama} onChange={e => setAciklama(e.target.value)} /></div>
          <div className="form-field">
            <label>Yapılacaklar Listesi</label>
            <div className="yapilanlar-list">
              {yapilanlar.map(y => (
                <div key={y.id} className="yapilanlar-item">
                  <input className="yapilanlar-input" type="text" placeholder="Yapılacak madde…" value={y.metin} onChange={e => setYapilanlar(prev => prev.map(p => p.id === y.id ? { ...p, metin: e.target.value } : p))} />
                  <button type="button" className="yapilanlar-remove" onClick={() => setYapilanlar(prev => prev.filter(p => p.id !== y.id))} aria-label="Kaldır"><Icon name="x" size={13} /></button>
                </div>
              ))}
              <button type="button" className="yapilanlar-add" onClick={() => setYapilanlar(prev => [...prev, { id: Date.now(), metin: "", tamamlandi: false }])}><Icon name="plus" size={13} /> Ekle</button>
            </div>
          </div>
        </div>
        <footer className="admin-modal-foot">
          <button className="btn-cancel" onClick={onClose}>Kapat</button>
          <button className="btn-save" onClick={handleSave} disabled={!baslik.trim()}>
            {isEdit ? "Güncelle" : "Kaydet"}
          </button>
        </footer>
      </section>
    </div>
  );
}

// ── Pano ekle modalı ──────────────────────────────────────────────────────────
function PanoEkleModal({ onClose, onSave, mevcutSira }: {
  onClose: () => void; onSave: (p: Omit<Pano, "key">) => void; mevcutSira: number;
}) {
  const toast = useToast();
  const [baslik, setBaslik]   = useState("");
  const [sira,   setSira]     = useState(String(mevcutSira + 1));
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
              <div className="form-field"><label htmlFor="pm-b">Pano Başlığı</label><input id="pm-b" type="text" placeholder="Pano başlığı" value={baslik} onChange={e => setBaslik(e.target.value)} /></div>
              <div className="form-field"><label htmlFor="pm-s">Pano Sırası</label><input id="pm-s" type="number" min={1} value={sira} onChange={e => setSira(e.target.value)} /></div>
            </div>
            <div className="form-field"><label htmlFor="pm-a">Açıklama</label><textarea className="task-resizable-textarea" id="pm-a" rows={3} placeholder="Açıklama" value={aciklama} onChange={e => setAciklama(e.target.value)} /></div>
          </div>
        </div>
        <footer className="admin-modal-foot">
          <button className="btn-cancel" onClick={onClose}>Kapat</button>
          <button className="btn-save" onClick={handleSave} disabled={!baslik.trim()}>
            Kaydet
          </button>
        </footer>
      </section>
    </div>
  );
}

// ── Satır 3-nokta menüsü ──────────────────────────────────────────────────────
function RowMenu({ onEdit, onArchive, onDelete }: { onEdit: () => void; onArchive: () => void; onDelete: () => void }) {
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
    document.addEventListener("keydown", onKey);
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
      <button role="menuitem" onClick={() => { setOpen(false); onEdit(); }}><Icon name="edit" size={14} />Düzenle</button>
      <button role="menuitem" onClick={() => { setOpen(false); onArchive(); }}><Icon name="archive" size={14} />Arşivle</button>
      <div className="task-context-separator" />
      <button className="danger" role="menuitem" onClick={() => { setOpen(false); onDelete(); }}><Icon name="trash" size={14} />Sil</button>
    </div>
  );

  return (
    <>
      <button ref={btnRef} type="button" className="gl-dots-btn" aria-haspopup="menu" aria-expanded={open} aria-label="Seçenekler" onClick={toggle}>
        <Icon name="dots" size={15} />
      </button>
      {open && typeof document !== "undefined" && createPortal(menu, document.body)}
    </>
  );
}

// ── Görev satırı ─────────────────────────────────────────────────────────────
function GorevRow({ gorev, checked, onCheck, onEdit, onArchive, onDelete }: {
  gorev: Gorev; checked: boolean;
  onCheck: (v: boolean) => void; onEdit: () => void; onArchive: () => void; onDelete: () => void;
}) {
  const parts: string[] = [];
  if (gorev.musteriAdi) parts.push(kisiAdi(gorev.musteriAdi) + (gorev.musteriTel ? ` · ${gorev.musteriTel}` : ""));
  if (gorev.siparisKodu && !gorev.musteriAdi) parts.push(gorev.siparisKodu);
  if (gorev.aciklama) parts.push(gorev.aciklama);
  const subText = parts.join(" · ");

  return (
    <div className={`gorev-liste-row${checked ? " selected" : ""}`} role="row">
      <input type="checkbox" className="gorev-liste-cb" checked={checked}
        onChange={e => onCheck(e.target.checked)} aria-label={`${gorev.baslik} seç`} />
      <span className="gorev-liste-text" title={gorev.baslik + (subText ? ": " + subText : "")}>
        <b>{gorev.baslik}</b>{subText ? <small>{subText}</small> : null}
      </span>
      <span className="gorev-liste-atanan"><i aria-hidden="true">{basHarf(gorev.atanan)}</i>{kisiAdi(gorev.atanan)}</span>
      <span className="gorev-liste-tarih">{gorev.tarih}</span>
      <div className="gorev-liste-etiket"><span className={ETIKET_CLS[gorev.etiket]}>{gorev.etiket}</span></div>
      <div className="gl-dots"><RowMenu onEdit={onEdit} onArchive={onArchive} onDelete={onDelete} /></div>
    </div>
  );
}

// ── Pano bölümü (katlanabilir) ────────────────────────────────────────────────
function SectionGroup({ pano, gorevler, selected, empty, onToggleAll, onToggleOne, onEdit, onArchive, onDelete }: {
  pano: Pano; gorevler: Gorev[]; selected: Set<number>; empty: string;
  onToggleAll: (ids: number[], check: boolean) => void;
  onToggleOne: (id: number, check: boolean) => void;
  onEdit: (g: Gorev) => void; onArchive: (id: number) => void; onDelete: (id: number) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const ids        = gorevler.map(g => g.id);
  const checkedAll = ids.length > 0 && ids.every(id => selected.has(id));
  const indeterminate = !checkedAll && ids.some(id => selected.has(id));

  const cbRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (cbRef.current) cbRef.current.indeterminate = indeterminate; }, [indeterminate]);

  return (
    <section className="fav-card gorev-liste-section">
      <div className="gorev-liste-sec-head" onClick={() => setCollapsed(c => !c)} role="button" aria-expanded={!collapsed}>
        <input ref={cbRef} type="checkbox" className="gorev-liste-cb"
          checked={checkedAll} onChange={e => { e.stopPropagation(); onToggleAll(ids, e.target.checked); }}
          onClick={e => e.stopPropagation()} aria-label={`${pano.baslik} tümünü seç`} />
        <span className={`gorev-liste-sec-chevron${collapsed ? " collapsed" : ""}`}><Icon name="chevron" size={16} /></span>
        <i className={`kanban-col-dot ${pano.key}`} aria-hidden="true" />
        <span className="gorev-liste-sec-title">{pano.baslik}</span>
        <span className="gorev-liste-sec-count">{gorevler.length}</span>
      </div>
      {!collapsed && gorevler.map(g => (
        <GorevRow key={g.id} gorev={g} checked={selected.has(g.id)}
          onCheck={v => onToggleOne(g.id, v)}
          onEdit={() => onEdit(g)}
          onArchive={() => onArchive(g.id)}
          onDelete={() => onDelete(g.id)} />
      ))}
      {!collapsed && gorevler.length === 0 && <p className="gorev-liste-empty">{empty}</p>}
    </section>
  );
}

// ── Taşı dropdown ─────────────────────────────────────────────────────────────
function TasiDropdown({ panolar, onPick, onClose, anchorRef }: {
  panolar: Pano[]; onPick: (key: string) => void; onClose: () => void;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const panRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (anchorRef.current) {
      const r = cssRect(anchorRef.current);
      setPos({ top: r.bottom + 6, left: r.left });
    }
    function onDown(e: MouseEvent) {
      if (panRef.current?.contains(e.target as Node)) return;
      if (anchorRef.current?.contains(e.target as Node)) return;
      onClose();
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [anchorRef, onClose]);

  const dropdown = (
    <div ref={panRef} className="task-context-menu task-move-menu" role="menu" style={{ top: pos.top, left: pos.left }}>
      <p>Pano seçin</p>
      {panolar.map(p => (
        <button key={p.key} role="menuitem" onClick={() => { onPick(p.key); onClose(); }}>
          {p.baslik}
        </button>
      ))}
    </div>
  );

  return typeof document !== "undefined" ? createPortal(dropdown, document.body) : null;
}

// ── Ana sayfa ─────────────────────────────────────────────────────────────────
export function TaskBoardContent() {
  const toast = useToast();
  const boardsState    = useResource(() => listTaskBoards().then(items => items.map(toPano)), [], { demoInitial: () => demoTaskBoards().map(toPano) });
  const tasksState     = useResource(() => listTasks().then(items => items.map(toGorev)), [], { demoInitial: () => demoTaskList().map(toGorev) });
  const assigneesState = useResource(() => listTaskAssignees(), [], { demoInitial: demoTaskAssignees });
  const panolar   = useMemo(() => boardsState.data ?? [], [boardsState.data]);
  const gorevler  = useMemo(() => tasksState.data ?? [], [tasksState.data]);
  const assignees = assigneesState.data ?? [];
  const setPanolar  = (update: (prev: Pano[]) => Pano[]) => boardsState.setData(current => update(current ?? []));
  const setGorevler = (update: (prev: Gorev[]) => Gorev[]) => tasksState.setData(current => update(current ?? []));
  const [selected,     setSelected]     = useState<Set<number>>(new Set());
  const [gorevModal,   setGorevModal]   = useState(false);
  const [editingGorev, setEditingGorev] = useState<Gorev | null>(null);
  const [panoModal,    setPanoModal]    = useState(false);
  const [tasiOpen,     setTasiOpen]     = useState(false);
  const [arama,        setArama]        = useState("");
  const tasiRef = useRef<HTMLButtonElement>(null);

  const maxSira    = panolar.reduce((m, p) => Math.max(m, p.sira), 0);
  const selCount   = selected.size;
  const hasSelected = selCount > 0;

  function toggleAll(ids: number[], check: boolean) {
    setSelected(prev => {
      const next = new Set(prev);
      ids.forEach(id => check ? next.add(id) : next.delete(id));
      return next;
    });
  }

  function toggleOne(id: number, check: boolean) {
    setSelected(prev => { const n = new Set(prev); if (check) n.add(id); else n.delete(id); return n; });
  }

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
      .then(task => setGorevler(prev => prev.map(e => e.id === tempId ? toGorev(task) : e)))
      .catch(failed);
  }

  function updateGorev(g: GorevForm) {
    setGorevler(prev => prev.map(e => e.id === g.id ? { ...e, ...g } as Gorev : e));
    if (g.id != null) updateTask(g.id, toTaskInput(g)).catch(failed);
  }

  function archiveOne(id: number) {
    setGorevler(prev => prev.filter(g => g.id !== id));
    setSelected(prev => { const n = new Set(prev); n.delete(id); return n; });
    archiveTask(id).catch(failed);
  }

  function archiveSelected() {
    const ids = [...selected];
    setGorevler(prev => prev.filter(g => !selected.has(g.id)));
    setSelected(new Set());
    bulkUpdateTasks({ ids, action: "archive" }).catch(failed);
  }

  function deleteOne(id: number) {
    setGorevler(prev => prev.filter(g => g.id !== id));
    setSelected(prev => { const n = new Set(prev); n.delete(id); return n; });
    deleteTask(id).catch(failed);
  }

  function moveSelected(panoKey: string) {
    const ids = [...selected];
    setGorevler(prev => prev.map(g => selected.has(g.id) ? { ...g, pano: panoKey } : g));
    setSelected(new Set());
    bulkUpdateTasks({ ids, action: "move", boardKey: panoKey }).catch(failed);
  }

  function addPano(p: Omit<Pano, "key">) {
    const key = `pano-tmp-${--_tempId}`;
    setPanolar(prev => [...prev, { key, ...p }]);
    createTaskBoard({ title: p.baslik, position: p.sira, description: p.aciklama })
      .then(board => setPanolar(prev => prev.map(e => e.key === key ? toPano(board) : e)))
      .catch(failed);
  }

  const sorted = [...panolar].sort((a, b) => a.sira - b.sira);
  const needle = arama.trim().toLocaleLowerCase("tr-TR");
  const gorevlerFiltreli = needle
    ? gorevler.filter(g => [g.baslik, g.aciklama, g.atanan, g.siparisKodu ?? "", g.musteriAdi ?? "", g.musteriTel ?? ""].join(" ").toLocaleLowerCase("tr-TR").includes(needle))
    : gorevler;

  return (
    <>
      <div className="fav-page gorev-liste-page">
        <header className="fav-head">
          <div>
            <h1>Görev Listesi <span>{gorevler.length}</span></h1>
            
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

        <section className="fav-card task-toolbar" aria-label="Görev araçları">
          <label className="fav-search">
            <Icon name="search" size={17} />
            <input type="text" placeholder="Görev, müşteri, atanan veya sipariş kodu ara"
              value={arama} onChange={e => setArama(e.target.value)} aria-label="Görevlerde ara" />
          </label>
          <div className="task-toolbar-filters">
            {hasSelected
              ? <span className="fav-count active">{selCount} görev seçildi</span>
              : <span className="fav-count">{gorevlerFiltreli.length} görev</span>}
            <button ref={tasiRef} type="button" disabled={!hasSelected} className="task-bulk-btn"
              onClick={() => hasSelected && setTasiOpen(o => !o)}>
              <Icon name="move" size={15} /> Taşı
            </button>
            {tasiOpen && (
              <TasiDropdown panolar={sorted} onPick={moveSelected} onClose={() => setTasiOpen(false)} anchorRef={tasiRef} />
            )}
            <button type="button" disabled={!hasSelected} className="task-bulk-btn"
              onClick={() => { if (hasSelected) archiveSelected(); }}>
              <Icon name="archive" size={15} /> Arşivle
            </button>
          </div>
        </section>

        <ResourceStatus state={tasksState} label="Görevler" />
        {/* Bölümler */}
        {sorted.map(pano => {
          const cards = gorevlerFiltreli.filter(g => g.pano === pano.key);
          return (
            <SectionGroup
              key={pano.key}
              pano={pano}
              gorevler={cards}
              empty={needle ? "Bu panoda aramayla eşleşen görev yok." : "Bu panoda henüz görev yok."}
              selected={selected}
              onToggleAll={toggleAll}
              onToggleOne={toggleOne}
              onEdit={setEditingGorev}
              onArchive={archiveOne}
              onDelete={deleteOne}
            />
          );
        })}
      </div>

      {gorevModal && (
        <GorevModal panolar={panolar} assignees={assignees} onClose={() => setGorevModal(false)}
          onSave={g => { addGorev(g); setGorevModal(false); }} />
      )}
      {editingGorev && (
        <GorevModal panolar={panolar} assignees={assignees} initial={editingGorev} onClose={() => setEditingGorev(null)}
          onSave={g => { updateGorev(g); setEditingGorev(null); }} />
      )}
      {panoModal && (
        <PanoEkleModal mevcutSira={maxSira} onClose={() => setPanoModal(false)}
          onSave={p => { addPano(p); setPanoModal(false); }} />
      )}
    </>
  );
}

export default function GorevListesiPage() {
  return <AdminShell><TaskBoardContent /></AdminShell>;
}
