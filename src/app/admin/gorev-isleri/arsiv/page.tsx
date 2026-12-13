"use client";

import { useMemo, useState } from "react";
import { AdminShell } from "../../AdminShell";
import { useToast } from "../../../components/ToastProvider";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { basHarf, kisiAdi } from "../taskFormat";
import { useResource } from "@/lib/api/useResource";
import { deleteTask, demoTaskList, listTasks, restoreTask } from "@/lib/api/tasks";
import { ETIKET_CLS, toGorev, type Gorev } from "../taskView";

type PanoKey = "yapilacaklar" | "yapiliyor" | "yapildi";
type ArsivGorev = Gorev;

const PANO_LABEL: Record<string, string> = {
  yapilacaklar: "Yapılacaklar",
  yapiliyor:    "Yapılıyor",
  yapildi:      "Yapıldı",
};
type Filtre = "hepsi" | PanoKey;
const FILTRELER: Filtre[] = ["hepsi", "yapilacaklar", "yapiliyor", "yapildi"];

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
  const archiveState = useResource(() => listTasks({ archived: true }).then(items => items.map(toGorev)), [], { demoInitial: () => demoTaskList({ archived: true }).map(toGorev) });
  const gorevler = useMemo(() => archiveState.data ?? [], [archiveState.data]);
  const setGorevler = (update: (prev: ArsivGorev[]) => ArsivGorev[]) => archiveState.setData(current => update(current ?? []));
  const [silOnay,  setSilOnay]  = useState<number | null>(null);
  const [arama,    setArama]    = useState("");
  const [filtre,   setFiltre]   = useState<Filtre>("hepsi");

  const sayilar = useMemo(() => {
    const out: Record<Filtre, number> = { hepsi: gorevler.length, yapilacaklar: 0, yapiliyor: 0, yapildi: 0 };
    gorevler.forEach(g => { if (g.pano in out) out[g.pano as PanoKey] += 1; });
    return out;
  }, [gorevler]);

  const needle = arama.trim().toLocaleLowerCase("tr-TR");
  const gorunen = gorevler.filter(g => (filtre === "hepsi" || g.pano === filtre) && (!needle
    || [g.baslik, g.aciklama, g.atanan, g.etiket, g.siparisKodu ?? "", g.musteriAdi ?? "", g.musteriTel ?? ""].join(" ").toLocaleLowerCase("tr-TR").includes(needle)));

  function failed(reason: unknown) {
    toast.error(reason instanceof Error ? reason.message : "İşlem tamamlanamadı.");
    archiveState.reload();
  }

  function geriAl(g: ArsivGorev) {
    setGorevler(prev => prev.filter(x => x.id !== g.id));
    toast.success(`“${g.baslik}” ${PANO_LABEL[g.pano] ?? g.pano} panosuna geri alındı.`);
    restoreTask(g.id).catch(failed);
  }

  function sil(g: ArsivGorev) {
    setGorevler(prev => prev.filter(x => x.id !== g.id));
    setSilOnay(null);
    toast.info(`“${g.baslik}” kalıcı olarak silindi.`);
    deleteTask(g.id).catch(failed);
  }

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Görev Arşivi <span>{gorevler.length}</span></h1>
            
          </div>
        </header>

        <ResourceStatus state={archiveState} label="Arşiv" />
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
                      <small>{PANO_LABEL[g.pano] ?? g.pano} panosundan</small>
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
