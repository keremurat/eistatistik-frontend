// Demo proje muhasebesi verisi (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/accounting.md).
import { demoCollection } from "../client";
import type { AccountingEntry, AccountingUser } from "../accounting";

export const demoAccountingUsers: AccountingUser[] = [
  { id: 9005, name: "KEREM MURAT" },
  { id: 9002, name: "NACİ YILMAZ" },
  { id: 301, name: "SÜMEYYE İNAN" },
  { id: 302, name: "MEHMET MEŞE" },
  { id: 303, name: "ALİHSAN ŞÜKÜR" },
  { id: 304, name: "eistatistik ANALİZÖR" },
  { id: 305, name: "EMRE KAYA" },
  { id: 306, name: "DİLARA YILMAZ" },
  { id: 308, name: "ESRA ÖZTÜRK" },
  { id: 314, name: "NAZLI AYDEMİR" },
];

/** Oluşturulan kayıtlar tarayıcıda saklanır (yalnız demo). */
export const demoAccountingEntries = demoCollection<AccountingEntry>("accounting_entries", []);
