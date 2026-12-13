// Demo abonelik ve plan verisi (backend bağlanınca kullanılmaz). Alanlar docs/api/subscriptions.md ile aynıdır.
import type { PaymentStatus, Subscription, SubscriptionPlan, SubscriptionStatus } from "../subscriptions";
import { KULLANICILAR } from "@/app/admin/kullanici-yonetimi/data";

/** Demo müşteri kimliği: abonelikteki adı kullanıcı kayıtlarıyla eşleştirir (eşleşme yoksa null). */
function customerId(name: string) {
  const needle = name.toLocaleLowerCase("tr-TR").trim();
  return KULLANICILAR.find((record) => record.adSoyad.toLocaleLowerCase("tr-TR").startsWith(needle))?.id ?? null;
}

const row = (id: number, name: string, status: SubscriptionStatus, startsOn: string, endsOn: string, fee: string, paymentStatus: PaymentStatus): Subscription => ({
  id, customer: { id: customerId(name), name }, status, startsOn, endsOn, fee: { amount: fee, currency: "TRY" }, paymentStatus,
});

export const subscriptionSeed: Subscription[] = [
  row(1, "Kerem Murat", "active", "2026-01-12", "2027-01-12", "2400.00", "paid"),
  row(2, "Gaye Coşkun", "active", "2026-02-03", "2027-02-03", "2400.00", "paid"),
  row(3, "Nehir Ekinci", "passive", "2025-11-20", "2026-11-20", "1800.00", "pending"),
  row(4, "Umut Ünal", "active", "2026-03-08", "2027-03-08", "3600.00", "paid"),
  row(5, "Bora Yalçın", "cancelled", "2025-09-14", "2026-09-14", "1800.00", "failed"),
  row(6, "Naci Yılmaz", "active", "2026-02-01", "2027-02-01", "2400.00", "paid"),
  row(7, "Rabia Aktaş", "passive", "2025-12-17", "2026-12-17", "1800.00", "pending"),
  row(8, "Fatih Akar", "active", "2026-01-25", "2027-01-25", "3600.00", "paid"),
  row(9, "Arda Duman", "active", "2026-02-09", "2027-02-09", "2400.00", "paid"),
  row(10, "Zeren Coşkun", "cancelled", "2025-06-28", "2026-06-28", "1800.00", "failed"),
  row(11, "İlker Aydemir", "active", "2026-04-22", "2027-04-22", "2400.00", "paid"),
  row(12, "Aliihsan Şükür", "passive", "2025-12-05", "2026-12-05", "1800.00", "pending"),
  row(13, "Selin Işık", "active", "2026-03-18", "2027-03-18", "3600.00", "paid"),
  row(14, "E Yönetim", "active", "2026-01-30", "2027-01-30", "2400.00", "paid"),
];

export const subscriptionPlanSeed: SubscriptionPlan = {
  name: "Abonelik Planı",
  description: "",
  monthlyFee: { amount: "2400.00", currency: "TRY" },
  onSale: false,
  activeSubscriberCount: 42,
};
