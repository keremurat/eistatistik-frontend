"use client";

import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { SystemDropdown } from "../../components/SystemDropdown";
import { useToast } from "../../components/ToastProvider";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { createAnalystTransfer, demoAnalystList, listTransferAnalysts, type TransferAnalyst } from "@/lib/api/analystTransfers";
import { useResource } from "@/lib/api/useResource";

const ICONS = {
  user: "user",
  transfer: "transfer",
  arrow: "arrowDown",
  orders: "orders",
  warning: "warning",
} as const satisfies Record<string, MenuIconName>;

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

type Analyst = { id: string; name: string; role: string; activeOrders: number };

const toAnalyst = (item: TransferAnalyst): Analyst => ({ id: String(item.id), name: item.name, role: item.title, activeOrders: item.activeOrderCount });


export default function AnalizorDegistirPage() {
  const analystsState = useResource(() => listTransferAnalysts().then(items => items.map(toAnalyst)), [], { demoInitial: () => demoAnalystList().map(toAnalyst) });
  const analysts = useMemo(() => analystsState.data ?? [], [analystsState.data]);
  const [transferring, setTransferring] = useState(false);
  const [sourceId, setSourceId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [approved, setApproved] = useState(false);
  const toast = useToast();

  const source = analysts.find((item) => item.id === sourceId);
  const target = analysts.find((item) => item.id === targetId);
  const sourceOptions = useMemo(() => analysts.map((item) => ({
    value: item.id,
    label: `${item.name} · ${item.activeOrders} aktif sipariş`,
  })), [analysts]);
  const targetOptions = useMemo(() => analysts.filter((item) => item.id !== sourceId).map((item) => ({
    value: item.id,
    label: `${item.name} · ${item.activeOrders} aktif sipariş`,
  })), [analysts, sourceId]);

  function changeSource(value: string) {
    setSourceId(value);
    if (targetId === value) setTargetId("");
    setApproved(false);
  }

  function changeTarget(value: string) {
    setTargetId(value);
    setApproved(false);
  }

  async function transferOrders() {
    if (!source || !target || !approved || source.activeOrders === 0) return;
    setTransferring(true);
    try {
      const result = await createAnalystTransfer({ fromAnalystId: Number(source.id), toAnalystId: Number(target.id) });
      const transferred = result.transferredCount;
      analystsState.setData((current = []) => current.map((item) => {
        if (item.id === source.id) return { ...item, activeOrders: 0 };
        if (item.id === target.id) return { ...item, activeOrders: item.activeOrders + transferred };
        return item;
      }));
      toast.success(`${transferred} aktif sipariş ${target.name} hesabına aktarıldı.`);
      setApproved(false);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Siparişler aktarılamadı.");
      analystsState.reload();
    } finally {
      setTransferring(false);
    }
  }

  const canTransfer = Boolean(source && target && approved && source.activeOrders > 0 && !transferring);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Sipariş Analizör Değiştir</h1>
            
          </div>
        </header>

        <ResourceStatus state={analystsState} label="Analizörler" />
        <div className="stype-layout">
          <section className="stype-stack" aria-label="Analizör aktarım seçimleri">
            <article className="fav-card stype-section">
              <header><span className="fav-mark"><Icon name="user" /></span><h2>Kaynak analizör</h2></header>
              <label className="stype-field">
                <span>Siparişleri aktarılacak analizör</span>
                <SystemDropdown value={sourceId} onChange={changeSource} placeholder="Kaynak analizör seçin" ariaLabel="Kaynak analizör seçin" options={sourceOptions} />
                <small>Seçtiğiniz analizörün aktif siparişlerinin tamamı hedef analizöre aktarılır.</small>
              </label>
            </article>

            <article className={`fav-card stype-section${source ? "" : " xfer-waiting"}`}>
              <header><span className="fav-mark"><Icon name="transfer" /></span><h2>Hedef analizör</h2></header>
              <label className="stype-field">
                <span>Siparişlerin aktarılacağı analizör</span>
                <SystemDropdown value={targetId} onChange={changeTarget} placeholder={source ? "Hedef analizör seçin" : "Önce kaynak analizörü seçin"} ariaLabel="Hedef analizör seçin" options={targetOptions} disabled={!source} />
                <small>Kaynak analizör bu listede görünmez. Aynı kişi seçilemez.</small>
              </label>
            </article>
          </section>

          <aside className="fav-card xfer-summary" aria-label="Aktarım özeti">
            <header><span className="fav-mark"><Icon name="orders" /></span><h2>Aktarım özeti</h2></header>
            <div className="xfer-route">
              <div>
                <small>Kaynak</small>
                <strong>{source?.name ?? "Analizör seçilmedi"}</strong>
                {source && <span>{source.role}</span>}
              </div>
              <i><Icon name="arrow" size={16} /></i>
              <div>
                <small>Hedef</small>
                <strong>{target?.name ?? "Analizör seçilmedi"}</strong>
                {target && <span>{target.role}</span>}
              </div>
            </div>
            <dl className="xfer-counts">
              <div><dt>Aktarılacak sipariş</dt><dd>{source?.activeOrders ?? "—"}</dd></div>
              <div><dt>Hedef mevcut sipariş</dt><dd>{target?.activeOrders ?? "—"}</dd></div>
              <div className="total"><dt>Aktarım sonrası hedef</dt><dd>{source && target ? source.activeOrders + target.activeOrders : "—"}</dd></div>
            </dl>
            <div className="xfer-warning"><Icon name="warning" size={18} /><p>Bu işlem geri alınamaz. Aktif siparişler kalıcı olarak hedef analizöre aktarılır.</p></div>
            <label className={`xfer-approval${source && target ? " available" : ""}`}>
              <input type="checkbox" checked={approved} disabled={!source || !target || source.activeOrders === 0} onChange={(event) => setApproved(event.target.checked)} />
              <span>Aktarım bilgilerini kontrol ettim.</span>
            </label>
            <button type="button" className="fav-save" disabled={!canTransfer} onClick={transferOrders}>
              <Icon name="transfer" size={16} />
              {source ? `${source.activeOrders} siparişi aktar` : "Siparişleri aktar"}
            </button>
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}
