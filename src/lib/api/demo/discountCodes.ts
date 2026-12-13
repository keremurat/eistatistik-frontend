// Demo indirim kodu verisi (backend bağlanınca kullanılmaz). Alanlar docs/api/discount-codes.md ile aynıdır.
import type { DiscountCode } from "../discountCodes";

export const discountCodeSeed: DiscountCode[] = [
  { id: 1, code: "deneme61", description: "Deneme", orderCode: null, discountType: "percentage", value: "100.00", usageLimit: 1, usedCount: 1, startsOn: "2026-07-20", endsOn: "2026-07-31" },
  { id: 2, code: "5552065413", description: "PR260727007 nolu sipariş üzerinden oluşturuldu", orderCode: "PR260727007", discountType: "percentage", value: "100.00", usageLimit: 1, usedCount: 1, startsOn: "2026-07-27", endsOn: "2027-07-27" },
  { id: 3, code: "5552007345", description: "SA260715002 nolu sipariş üzerinden oluşturuldu", orderCode: "SA260715002", discountType: "amount", value: "4000.00", usageLimit: 1, usedCount: 1, startsOn: "2026-07-17", endsOn: "2027-07-17" },
  { id: 4, code: "5551974780", description: "PA260709007 nolu sipariş üzerinden oluşturuldu", orderCode: "PA260709007", discountType: "percentage", value: "100.00", usageLimit: 1, usedCount: 1, startsOn: "2026-07-09", endsOn: "2027-07-09" },
  { id: 5, code: "5551974780", description: "SA260706018 nolu sipariş üzerinden oluşturuldu", orderCode: "SA260706018", discountType: "percentage", value: "100.00", usageLimit: 1, usedCount: 1, startsOn: "2026-07-09", endsOn: "2027-07-09" },
  { id: 6, code: "5559368546", description: "SA260707014 nolu sipariş üzerinden oluşturuldu", orderCode: "SA260707014", discountType: "amount", value: "1000.00", usageLimit: 1, usedCount: 1, startsOn: "2026-07-08", endsOn: "2027-07-08" },
  { id: 7, code: "5551716038", description: "TR260703006 nolu sipariş üzerinden oluşturuldu", orderCode: "TR260703006", discountType: "percentage", value: "100.00", usageLimit: 1, usedCount: 1, startsOn: "2026-07-03", endsOn: "2027-07-03" },
  { id: 8, code: "5551755437", description: "SA260626003 nolu sipariş üzerinden oluşturuldu", orderCode: "SA260626003", discountType: "amount", value: "1000.00", usageLimit: 1, usedCount: 1, startsOn: "2026-07-01", endsOn: "2027-07-01" },
  { id: 9, code: "faseka", description: "", orderCode: null, discountType: "percentage", value: "100.00", usageLimit: 2, usedCount: 2, startsOn: "2026-06-29", endsOn: "2026-07-01" },
  { id: 10, code: "5559243135", description: "TR260630020 nolu sipariş üzerinden oluşturuldu", orderCode: "TR260630020", discountType: "percentage", value: "5559243135.00", usageLimit: 1, usedCount: 0, startsOn: "2026-06-30", endsOn: "2027-06-30" },
  { id: 11, code: "5556609884", description: "SA260628001 nolu sipariş üzerinden oluşturuldu", orderCode: "SA260628001", discountType: "amount", value: "2000.00", usageLimit: 1, usedCount: 1, startsOn: "2026-06-28", endsOn: "2027-06-28" },
  { id: 12, code: "5556873107", description: "PA260625004 nolu sipariş üzerinden oluşturuldu", orderCode: "PA260625004", discountType: "percentage", value: "50.00", usageLimit: 1, usedCount: 1, startsOn: "2026-06-25", endsOn: "2027-06-25" },
  { id: 13, code: "EIST2026", description: "Kampanya kodu", orderCode: null, discountType: "percentage", value: "10.00", usageLimit: 100, usedCount: 43, startsOn: "2026-06-01", endsOn: "2026-12-31" },
  { id: 14, code: "5550663226", description: "TR260620008 nolu sipariş üzerinden oluşturuldu", orderCode: "TR260620008", discountType: "percentage", value: "100.00", usageLimit: 1, usedCount: 1, startsOn: "2026-06-20", endsOn: "2027-06-20" },
  { id: 15, code: "5552651541", description: "SA260618005 nolu sipariş üzerinden oluşturuldu", orderCode: "SA260618005", discountType: "amount", value: "500.00", usageLimit: 1, usedCount: 1, startsOn: "2026-06-18", endsOn: "2027-06-18" },
  { id: 16, code: "5555939754", description: "PA260615002 nolu sipariş üzerinden oluşturuldu", orderCode: "PA260615002", discountType: "percentage", value: "100.00", usageLimit: 1, usedCount: 1, startsOn: "2026-06-15", endsOn: "2027-06-15" },
  { id: 17, code: "YAZ2026", description: "Yaz kampanyası", orderCode: null, discountType: "percentage", value: "15.00", usageLimit: 50, usedCount: 22, startsOn: "2026-06-01", endsOn: "2026-08-31" },
  { id: 18, code: "5558342614", description: "TR260612003 nolu sipariş üzerinden oluşturuldu", orderCode: "TR260612003", discountType: "percentage", value: "100.00", usageLimit: 1, usedCount: 1, startsOn: "2026-06-12", endsOn: "2027-06-12" },
  { id: 19, code: "5556484819", description: "SA260610007 nolu sipariş üzerinden oluşturuldu", orderCode: "SA260610007", discountType: "amount", value: "750.00", usageLimit: 1, usedCount: 0, startsOn: "2026-06-10", endsOn: "2027-06-10" },
  { id: 20, code: "5555977113", description: "PA260608001 nolu sipariş üzerinden oluşturuldu", orderCode: "PA260608001", discountType: "percentage", value: "100.00", usageLimit: 1, usedCount: 1, startsOn: "2026-06-08", endsOn: "2027-06-08" },
];
