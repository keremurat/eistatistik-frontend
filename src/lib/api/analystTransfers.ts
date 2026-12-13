// Analizör aktarımı (docs/api/analyst-transfer.md). Yönetici bir analizörün aktif siparişlerinin tamamını başka bir
// analizöre aktarır (`siparis.analizor`). İşlem geri alınamaz; cevap aktarılan sipariş sayısını döner.

import { apiGet, apiSend, demo, isDemoMode } from "./client";
import { demoTransferAnalysts } from "./demo/analystTransfers";

export type TransferAnalyst = { id: number; name: string; title: string; activeOrderCount: number };
export type AnalystTransferInput = { fromAnalystId: number; toAnalystId: number };
export type AnalystTransferResult = { fromAnalystId: number; toAnalystId: number; transferredCount: number; transferredAt: string };

/** `GET /analysts?include=active_order_count` — aktarım ekranının analizör listesi. */
export function listTransferAnalysts(): Promise<TransferAnalyst[]> {
  if (isDemoMode) return demo(demoTransferAnalysts.all());
  return apiGet<TransferAnalyst[]>("/analysts", { include: "active_order_count" });
}

export const demoAnalystList = () => demoTransferAnalysts.seed;

/** `POST /analyst_transfers` — kaynak analizörün aktif siparişlerini hedefe aktarır. 422: aynı kişi / aktif sipariş yok. */
export function createAnalystTransfer(input: AnalystTransferInput): Promise<AnalystTransferResult> {
  if (isDemoMode) {
    const source = demoTransferAnalysts.find(input.fromAnalystId);
    const target = demoTransferAnalysts.find(input.toAnalystId);
    const transferredCount = source?.activeOrderCount ?? 0;
    if (source && target) {
      demoTransferAnalysts.update(source.id, { activeOrderCount: 0 });
      demoTransferAnalysts.update(target.id, { activeOrderCount: target.activeOrderCount + transferredCount });
    }
    return demo({ ...input, transferredCount, transferredAt: new Date().toISOString() });
  }
  return apiSend<AnalystTransferResult>("POST", "/analyst_transfers", input);
}
