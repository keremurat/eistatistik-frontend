// Demo kullanıcı verisi (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/users.md).
import { demoCollection } from "../client";
import type { LedgerEntry, UserActivity, UserEducationRequest, UserOrder, UserSummary } from "../users";

type DemoUserRecord = { user: UserSummary; orders: UserOrder[]; educationRequests: UserEducationRequest[]; activities: UserActivity[]; ledger: LedgerEntry[] };

/** Kullanıcı başına profil + detay sekmelerinin verisi (`GET /users/:id/...` cevapları). */
export const demoUserRecords: DemoUserRecord[] = [
  {
    user: { id: 10157, name: "BORA YALÇIN", email: "musteri04@example.com", phone: "5555339575", accountType: "individual", status: "active", role: "customer", registeredOn: "2025-03-12", university: "İstanbul Üniversitesi", faculty: "İktisat Fakültesi", department: "İktisat", city: "İstanbul", district: "Kadıköy", address: "Moda Cad. No:12" },
    orders: [{ code: "DS120325001", service: "SPSS Analizi", orderedOn: "2025-03-15", status: "delivered", price: { amount: "1200.00", currency: "TRY" }},{ code: "DS120325002", service: "Anket Değerlendirme", orderedOn: "2025-04-20", status: "in_progress", price: { amount: "850.00", currency: "TRY" }}],
    educationRequests: [{ course: "SPSS Temel Eğitim", requestedOn: "2025-04-01", status: "completed" }],
    activities: [{ occurredAt: "2026-07-20T14:32:00+03:00", action: "Giriş yapıldı", ip: "192.0.2.10" },{ occurredAt: "2026-07-18T09:15:00+03:00", action: "Sipariş oluşturuldu", ip: "192.0.2.10" },{ occurredAt: "2026-07-10T11:00:00+03:00", action: "Profil güncellendi", ip: "192.0.2.10" }],
    ledger: [{ date: "2025-03-15", description: "DS120325001 ödemesi", amount: { amount: "1200.00", currency: "TRY" }, kind: "payment" },{ date: "2025-04-20", description: "DS120325002 ödemesi", amount: { amount: "850.00", currency: "TRY" }, kind: "payment" }],
  },
  {
    user: { id: 10156, name: "NAZLI TEKİN", email: "musteri05@example.com", phone: "5559075095", accountType: "individual", status: "active", role: "customer", registeredOn: "2025-02-05", university: "Hacettepe Üniversitesi", faculty: "Fen Bilimleri Enstitüsü", department: "İstatistik", city: "Ankara", district: "Çankaya", address: "Kızılay Mah. 14/3" },
    orders: [{ code: "DS050225001", service: "R Analizi", orderedOn: "2025-02-10", status: "delivered", price: { amount: "2200.00", currency: "TRY" }}],
    educationRequests: [],
    activities: [{ occurredAt: "2026-07-19T10:00:00+03:00", action: "Giriş yapıldı", ip: "192.0.2.11" }],
    ledger: [{ date: "2025-02-10", description: "DS050225001 ödemesi", amount: { amount: "2200.00", currency: "TRY" }, kind: "payment" }],
  },
  {
    user: { id: 10155, name: "MELİS YALÇIN", email: "musteri06@example.com", phone: "5550808512", accountType: "individual", status: "active", role: "customer", registeredOn: "2025-01-18", university: "Gazi Üniversitesi", faculty: "Sağlık Bilimleri Fakültesi", department: "Hemşirelik", city: "Ankara", district: "Keçiören", address: "Bağlum Cad. No:7" },
    orders: [],
    educationRequests: [{ course: "SPSS İleri Eğitim", requestedOn: "2025-06-15", status: "in_progress" }],
    activities: [{ occurredAt: "2026-07-21T08:45:00+03:00", action: "Giriş yapıldı", ip: "192.0.2.12" }],
    ledger: [],
  },
  {
    user: { id: 10154, name: "CANSU KALKAN", email: "musteri07@example.com", phone: "5556392069", accountType: "individual", status: "active", role: "customer", registeredOn: "2024-11-22", university: "Ege Üniversitesi", faculty: "Mühendislik Fakültesi", department: "Bilgisayar Mühendisliği", city: "İzmir", district: "Bornova", address: "Atatürk Cad. 88" },
    orders: [{ code: "DS221124001", service: "Python Analizi", orderedOn: "2024-11-25", status: "delivered", price: { amount: "1800.00", currency: "TRY" }},{ code: "DS221124002", service: "Görselleştirme", orderedOn: "2025-01-15", status: "cancelled", price: { amount: "600.00", currency: "TRY" }}],
    educationRequests: [],
    activities: [{ occurredAt: "2026-07-15T16:20:00+03:00", action: "Giriş yapıldı", ip: "192.0.2.13" },{ occurredAt: "2026-07-10T09:30:00+03:00", action: "Sipariş oluşturuldu", ip: "192.0.2.13" }],
    ledger: [{ date: "2024-11-25", description: "DS221124001 ödemesi", amount: { amount: "1800.00", currency: "TRY" }, kind: "payment" },{ date: "2025-01-15", description: "DS221124002 iadesi", amount: { amount: "600.00", currency: "TRY" }, kind: "refund" }],
  },
  {
    user: { id: 10153, name: "HANDE BALCI", email: "musteri08@example.com", phone: "5557186680", accountType: "individual", status: "active", role: "customer", registeredOn: "2024-09-14", university: "Marmara Üniversitesi", faculty: "Sosyal Bilimler Enstitüsü", department: "Psikoloji", city: "İstanbul", district: "Üsküdar", address: "Burhaniye Mah. 22/B" },
    orders: [{ code: "DS140924001", service: "Ölçek Geliştirme", orderedOn: "2024-09-20", status: "delivered", price: { amount: "3200.00", currency: "TRY" }}],
    educationRequests: [{ course: "SPSS Temel Eğitim", requestedOn: "2024-10-01", status: "completed" },{ course: "Amos Yapısal Eşitlik", requestedOn: "2024-11-01", status: "completed" }],
    activities: [{ occurredAt: "2026-07-22T11:00:00+03:00", action: "Giriş yapıldı", ip: "192.0.2.14" }],
    ledger: [{ date: "2024-09-20", description: "DS140924001 ödemesi", amount: { amount: "3200.00", currency: "TRY" }, kind: "payment" }],
  },
  {
    user: { id: 10152, name: "BORA RONA", email: "musteri09@example.com", phone: "5553920583", accountType: "individual", status: "passive", role: "customer", registeredOn: "2024-07-03", city: "Bursa", district: "Nilüfer", address: "Beşevler Mah. 4/1" },
    orders: [],
    educationRequests: [],
    activities: [{ occurredAt: "2025-01-01T12:00:00+03:00", action: "Hesap pasife alındı", ip: "admin" }],
    ledger: [],
  },
  {
    user: { id: 10151, name: "KEREM MURAT", email: "musteri10@example.com", phone: "5555327268", accountType: "individual", status: "active", role: "admin", registeredOn: "2024-01-01", university: "Ondokuz Mayıs Üniversitesi", faculty: "Mühendislik Fakültesi", department: "Endüstri Mühendisliği", city: "Samsun", district: "İlkadım", address: "Batıkent Mah. No:1" },
    orders: [],
    educationRequests: [],
    activities: [{ occurredAt: "2026-08-03T09:00:00+03:00", action: "Giriş yapıldı", ip: "192.0.2.15" },{ occurredAt: "2026-08-02T14:30:00+03:00", action: "Kullanıcı düzenlendi (#10155)", ip: "192.0.2.15" }],
    ledger: [],
  },
  {
    user: { id: 10150, name: "ZEREN COŞKUN", email: "musteri11@example.com", phone: "5557391081", accountType: "individual", status: "active", role: "customer", registeredOn: "2024-06-28", university: "Alanya Alaaddin Keykubat Üniversitesi", faculty: "İİBF", department: "İşletme", city: "Antalya", district: "Alanya", address: "Atatürk Bul. 55" },
    orders: [{ code: "DS280624001", service: "Regresyon Analizi", orderedOn: "2024-07-05", status: "delivered", price: { amount: "1500.00", currency: "TRY" }}],
    educationRequests: [],
    activities: [{ occurredAt: "2026-07-18T15:00:00+03:00", action: "Giriş yapıldı", ip: "192.0.2.16" }],
    ledger: [{ date: "2024-07-05", description: "DS280624001 ödemesi", amount: { amount: "1500.00", currency: "TRY" }, kind: "payment" }],
  },
  {
    user: { id: 10149, name: "OĞUZ HIZIR", email: "musteri12@example.com", phone: "5550703038", accountType: "individual", status: "active", role: "customer", registeredOn: "2024-05-10", city: "Konya", district: "Selçuklu", address: "Meram Yeni Yol 8/3" },
    orders: [],
    educationRequests: [{ course: "SPSS Temel Eğitim", requestedOn: "2024-06-15", status: "completed" }],
    activities: [{ occurredAt: "2026-07-05T10:30:00+03:00", action: "Giriş yapıldı", ip: "192.0.2.17" }],
    ledger: [],
  },
  {
    user: { id: 10148, name: "İLKER AYDEMİR", email: "musteri13@example.com", phone: "5554218721", accountType: "individual", status: "active", role: "customer", registeredOn: "2024-04-22", university: "Selçuk Üniversitesi", faculty: "Sağlık Bilimleri Enstitüsü", department: "Fizyoterapi", city: "Konya", district: "Meram", address: "Sarıcalar Mah. 12" },
    orders: [{ code: "DS220424001", service: "SPSS Analizi", orderedOn: "2024-04-30", status: "delivered", price: { amount: "900.00", currency: "TRY" }}],
    educationRequests: [],
    activities: [{ occurredAt: "2026-07-20T13:00:00+03:00", action: "Giriş yapıldı", ip: "192.0.2.18" }],
    ledger: [{ date: "2024-04-30", description: "DS220424001 ödemesi", amount: { amount: "900.00", currency: "TRY" }, kind: "payment" }],
  },
];

/** Düzenleme/silme tarayıcıda saklanır (yalnız demo). */
export const demoUsers = demoCollection<UserSummary>("users", demoUserRecords.map(record => record.user));
