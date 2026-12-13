// Demo analizör listesi (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/analyst-transfer.md).
import { demoCollection } from "../client";
import type { TransferAnalyst } from "../analystTransfers";

const SEED: TransferAnalyst[] = [
  { id: 304, name: "eistatistik Genel Analizör", title: "Genel analizör", activeOrderCount: 31 },
  { id: 9002, name: "Naci Yılmaz", title: "Kıdemli analizör", activeOrderCount: 18 },
  { id: 307, name: "Rabia Aktaş", title: "Analizör", activeOrderCount: 16 },
  { id: 310, name: "Fatih Akar", title: "Analizör", activeOrderCount: 12 },
  { id: 303, name: "Aliihsan Şükür", title: "Analizör", activeOrderCount: 9 },
  { id: 311, name: "Ertuğrul Gümüşsu", title: "Analizör", activeOrderCount: 8 },
  { id: 302, name: "Mehmet Meşe", title: "Analizör", activeOrderCount: 7 },
  { id: 308, name: "Esra Öztürk", title: "Analizör", activeOrderCount: 5 },
  { id: 312, name: "Emre Dünder", title: "Analizör", activeOrderCount: 4 },
  { id: 313, name: "Gizem Şahin", title: "Analizör", activeOrderCount: 3 },
];

/** Aktarım sonrası sayılar tarayıcıda saklanır (yalnız demo). */
export const demoTransferAnalysts = { ...demoCollection<TransferAnalyst>("transfer_analysts", SEED), seed: SEED };
