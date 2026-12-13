// Demo sipariş verisi (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/orders.md).
import type {
  AnalystAssignment, OrderActivity, OrderAppointment, OrderDetail, OrderFile, OrderMessage, OrderPayment, OrderSettings,
  OrderStatusGroup, OrderStatusKey, OrderSummary, Person,
} from "../orders";
import { accountStorageKey } from "@/app/lib/accountStorage";

/** Demo müşterinin (Kerem Murat) siparişleri — `GET /orders` müşteri cevabı. */
export const demoCustomerOrders: OrderSummary[] = [
  { code: "DS260723008", title: "Güç analizi danışmanlığı", serviceType: "mentoring", statusGroup: "action", statusLabel: "Onayınız bekleniyor", statusDetail: "Ücret teklifi hazır", nextAction: "Teklifi incele", deliveryOption: "12 saat", createdAt: "2026-07-23T10:00:00+03:00", updatedAt: "2026-07-24T09:10:00+03:00" },
  { code: "SA260723002", title: "Yüksek lisans tezi veri analizi", serviceType: "statistical-analysis", statusGroup: "active", statusLabel: "Ek analiz görüşmesi", statusDetail: "Bugün · 14:30", nextAction: "Görüşmeye katıl", deliveryOption: "2 iş günü", createdAt: "2026-07-23T10:00:00+03:00", updatedAt: "2026-07-24T14:30:00+03:00" },
  { code: "SA260721001", title: "Regresyon analizi ve sonuç raporu", serviceType: "statistical-analysis", statusGroup: "active", statusLabel: "Analiz hazırlanıyor", statusDetail: "Son güncelleme 18 dk. önce", nextAction: "Süreci görüntüle", deliveryOption: "3 iş günü", createdAt: "2026-07-21T10:00:00+03:00", updatedAt: "2026-07-24T15:42:00+03:00" },
  { code: "PA260723007", title: "Örneklem büyüklüğü ve power analizi", serviceType: "power-analysis", statusGroup: "completed", statusLabel: "Teslim edildi", statusDetail: "23 Temmuz · 23:04", nextAction: "Dosyaları aç", deliveryOption: "12 saat", createdAt: "2026-07-23T10:00:00+03:00", updatedAt: "2026-07-23T23:04:00+03:00" },
  { code: "PR260723006", title: "Proforma fatura talebi", serviceType: "proforma-invoice", statusGroup: "completed", statusLabel: "Teslim edildi", statusDetail: "23 Temmuz · 23:01", nextAction: "Belgeyi aç", deliveryOption: "12 saat", createdAt: "2026-07-23T10:00:00+03:00", updatedAt: "2026-07-23T23:01:00+03:00" },
  { code: "SA260721005", title: "Ölçek geçerlilik ve güvenilirlik analizi", serviceType: "statistical-analysis", statusGroup: "completed", statusLabel: "Teslim edildi", statusDetail: "22 Temmuz · 14:25", nextAction: "Dosyaları aç", deliveryOption: "24 saat", createdAt: "2026-07-21T10:00:00+03:00", updatedAt: "2026-07-22T14:25:00+03:00" },
  { code: "SA260721003", title: "Normallik ve korelasyon analizi", serviceType: "statistical-analysis", statusGroup: "completed", statusLabel: "Teslim edildi", statusDetail: "22 Temmuz · 11:42", nextAction: "Dosyaları aç", deliveryOption: "2 iş günü", createdAt: "2026-07-21T10:00:00+03:00", updatedAt: "2026-07-22T11:42:00+03:00" },
  { code: "SA260719004", title: "Akademik çalışma veri düzenleme", serviceType: "statistical-analysis", statusGroup: "completed", statusLabel: "Teslim edildi", statusDetail: "20 Temmuz · 16:10", nextAction: "Dosyaları aç", deliveryOption: "24 saat", createdAt: "2026-07-19T10:00:00+03:00", updatedAt: "2026-07-20T16:10:00+03:00" },
];

export const isDemoCustomerOrder = (code: string) => demoCustomerOrders.some(order => order.code === code);

/* ── Sipariş başlıkları (bilinen kayıt, yoksa hizmet türü) ──────────────────── */

const KNOWN_TITLES: Record<string, string> = {
  PA260731006: "Yetişkinlerde Oral Hijyen Davranışları, Algılanan Engeller ve Motivasyon: Kesitsel Bir Anket Çalışması",
  SA260803014: "Yüksek lisans tezi veri analizi",
  SA260801009: "Regresyon analizi ve yorumlama",
  EA260729004: "Ek analiz değerlendirmesi",
  PA260802006: "Power ve örneklem analizi",
  SA260728002: "Ölçek geçerlilik ve güvenilirlik analizi",
  SA260720001: "Anket analizi",
  TA260731002: "Yeni analiz talebi",
  ...Object.fromEntries(demoCustomerOrders.map(order => [order.code, order.title])),
};
const PREFIX_TITLES: Record<string, string> = { SA: "İstatistiksel veri analizi", PA: "Power ve örneklem analizi", DS: "Online mentörlük", PR: "Proforma fatura", TA: "Yeni analiz talebi", EA: "Ek analiz", TR: "Eğitim talebi" };

export function orderTitleFor(code: string) {
  return KNOWN_TITLES[code] ?? PREFIX_TITLES[code.slice(0, 2)] ?? "Analiz talebi";
}


/* ── Personel siparişleri (yönetici / editör / asistan listesi) ─────────────── */

export const STAFF_STATUSES: { key: OrderStatusKey; label: string; group: OrderStatusGroup }[] = [
  { key: "siparis-verildi", label: "Sipariş verildi", group: "action" },
  { key: "yapiliyor", label: "Yapılıyor", group: "active" },
  { key: "yapildi", label: "Yapıldı", group: "active" },
  { key: "ek-ucret", label: "Ek Analiz - Ücret belirlendi", group: "active" },
  { key: "ek-yapiliyor", label: "Ek Analiz - Yapılıyor", group: "active" },
  { key: "teslim", label: "Teslim edildi", group: "completed" },
  { key: "iptal", label: "İptal edildi", group: "cancelled" },
];
export const staffStatus = (key: OrderStatusKey) => STAFF_STATUSES.find(status => status.key === key) ?? STAFF_STATUSES[0];

/** Atanabilir analizörler — `GET /orders/assignable_analysts`. */
export const demoAnalysts: Person[] = [
  { id: 7, name: "Yasin Yıldırım" }, { id: 8, name: "Esra Öztürk" }, { id: 9, name: "Rabia Aksoy" },
  { id: 10, name: "Kaan Kara" }, { id: 11, name: "Ali İhsan D." }, { id: 12, name: "Fatih Akar" },
];

/** Görev atanabilecek personel — `GET /orders/assignable_staff`. */
export const demoTaskAssignees: Person[] = [
  { id: 9005, name: "Kerem Murat" }, { id: 9002, name: "Naci Yılmaz" }, { id: 21, name: "Sümeyye İnan" },
  { id: 22, name: "Mehmet Meşe" }, { id: 23, name: "Alihsan Şükür" }, { id: 24, name: "Emre Kaya" },
];

const staffCustomers = ["ECE GÜNER", "BÜŞRA NUR GÖR", "AYTEN YILMAZ YAVUZ", "ELİF ARYA BULUT", "MELİS OYA ATEŞ", "ESRA İNCESU ÇİNKA", "MUSTAFA TETİK", "SİNA SAYGILI", "TOLGA UYSAL", "HATİCE SEVMEZ", "ZEYNEP KAYA", "MEHMET DEMİR", "ALİ VURAL", "SELİN DOĞAN"];
const staffAnalysts: (Person | null)[] = [...demoAnalysts, null];
const staffDeliveries = ["2 iş günü", "4 iş günü", "7 iş günü", "14 iş günü", "30 iş günü"];
const staffRemainings = ["6 gün", "Süre bitti.", "—", "3 gün", "12 gün", "1 gün"];
const PREFIX_SERVICES: Record<string, string> = { SA: "statistical-analysis", PA: "power-analysis", DS: "mentoring", PR: "proforma-invoice", TA: "statistical-analysis", EA: "statistical-analysis" };
const staffPrefixes = ["SA", "PA", "DS", "PR"];

/** `GET /orders` personel cevabı (46 kayıt). `id` demo koleksiyonu içindir (= code). */
export type StaffOrderRecord = Omit<OrderSummary, "id"> & { id: string };

export const demoStaffOrders: StaffOrderRecord[] = Array.from({ length: 46 }, (_, i) => {
  const status = STAFF_STATUSES[i % STAFF_STATUSES.length];
  const day = String(31 - (i % 20)).padStart(2, "0");
  const seq = String((i * 7 + 3) % 40).padStart(3, "0");
  const hour = String(9 + (i % 9)).padStart(2, "0");
  const minute = String((i * 13) % 60).padStart(2, "0");
  const prefix = staffPrefixes[i % staffPrefixes.length];
  const code = `${prefix}2607${day}${seq}`;
  const at = `2026-07-${day}T${hour}:${minute}:00+03:00`;
  const customerIndex = i % staffCustomers.length;
  return {
    id: code, code, title: orderTitleFor(code), serviceType: PREFIX_SERVICES[prefix],
    statusGroup: status.group, statusKey: status.key, statusLabel: status.label, statusDetail: staffRemainings[i % staffRemainings.length],
    deliveryOption: staffDeliveries[i % staffDeliveries.length], remainingLabel: staffRemainings[i % staffRemainings.length],
    createdAt: at, updatedAt: at,
    customer: { id: 101 + customerIndex, name: staffCustomers[customerIndex] },
    analyst: staffAnalysts[i % staffAnalysts.length],
    messagesClosed: false,
  };
});

/* ── Analizör işleri (`GET /orders?assigned_to=me`) ─────────────────────────── */

export const demoAnalystWorks: OrderSummary[] = [
  { code: "SA260803014", title: "Yüksek lisans tezi veri analizi", customer: { id: 9001, name: "Kerem Murat" }, analystStatus: "delivery", statusLabel: "Teslime hazırlanıyor", statusDetail: "Rapor son kontrolde", dueLabel: "Bugün · 17:00", remainingLabel: "4 saat", progress: 82 },
  { code: "SA260801009", title: "Regresyon analizi ve yorumlama", customer: { id: 131, name: "Barış Ünal" }, analystStatus: "active", statusLabel: "Analiz devam ediyor", statusDetail: "Çalışma dosyaları incelendi", dueLabel: "5 Ağustos", remainingLabel: "2 gün", progress: 58 },
  { code: "EA260729004", title: "Ek analiz değerlendirmesi", customer: { id: 132, name: "Ada Duman" }, analystStatus: "waiting", statusLabel: "Müşteri yanıtı bekleniyor", statusDetail: "Eksik değişken açıklaması istendi", dueLabel: "7 Ağustos", remainingLabel: "4 gün", progress: 34 },
  { code: "PA260802006", title: "Power ve örneklem analizi", customer: { id: 133, name: "Sena Lale" }, analystStatus: "new", statusLabel: "Yeni atandı", statusDetail: "Dosyalar henüz incelenmedi", dueLabel: "4 Ağustos", remainingLabel: "1 gün", progress: 8 },
  { code: "SA260728002", title: "Ölçek geçerlilik ve güvenilirlik analizi", customer: { id: 134, name: "Hande Saygın" }, analystStatus: "completed", statusLabel: "Teslim edildi", statusDetail: "Müşteriye iletildi", dueLabel: "31 Temmuz", remainingLabel: "Tamamlandı", progress: 100 },
].map((work): OrderSummary => ({
  serviceType: PREFIX_SERVICES[work.code.slice(0, 2)] ?? "statistical-analysis",
  statusGroup: work.analystStatus === "completed" ? "completed" : "active",
  deliveryOption: "", createdAt: "2026-07-28T10:00:00+03:00", updatedAt: "2026-08-03T09:00:00+03:00",
  analyst: { id: 9002, name: "Naci Yılmaz" },
  ...work,
} as OrderSummary));

/* ── Sipariş arşivi (`GET /orders?archived=true`) ───────────────────────────── */

const archiveCustomers = staffCustomers.slice(0, 12);
const archiveFees = ["1200", "850", "2400", "650", "3100", "1750", "500", "4200"];
const archiveMonths = [
  { m: "01", y: "2026" }, { m: "02", y: "2026" }, { m: "03", y: "2026" }, { m: "04", y: "2026" }, { m: "05", y: "2026" }, { m: "06", y: "2026" },
  { m: "07", y: "2025" }, { m: "08", y: "2025" }, { m: "09", y: "2025" }, { m: "10", y: "2025" }, { m: "11", y: "2025" }, { m: "12", y: "2025" },
];

export const demoArchivedOrders: StaffOrderRecord[] = Array.from({ length: 38 }, (_, i) => {
  const month = archiveMonths[i % archiveMonths.length];
  const day = String(1 + (i % 27)).padStart(2, "0");
  const seq = String((i * 11 + 5) % 99).padStart(3, "0");
  const prefix = staffPrefixes[i % staffPrefixes.length];
  const code = `${prefix}${month.y.slice(2)}${month.m}${day}${seq}`;
  const closedDay = String(Math.min(Number(day) + 3 + (i % 7), 28)).padStart(2, "0");
  const archivedDay = String(Number(closedDay) + 1 > 28 ? 28 : Number(closedDay) + 1).padStart(2, "0");
  const delivered = i % 7 !== 3;
  const customerIndex = i % archiveCustomers.length;
  return {
    id: code, code, title: orderTitleFor(code), serviceType: PREFIX_SERVICES[prefix],
    statusGroup: delivered ? "completed" : "cancelled", statusKey: delivered ? "teslim" : "iptal",
    statusLabel: delivered ? "Teslim edildi" : "İptal edildi", statusDetail: "",
    deliveryOption: "", createdAt: `${month.y}-${month.m}-${day}T10:00:00+03:00`, updatedAt: `${month.y}-${month.m}-${closedDay}T10:00:00+03:00`,
    closedAt: `${month.y}-${month.m}-${closedDay}`, archivedAt: `${month.y}-${month.m}-${archivedDay}`,
    customer: { id: 101 + customerIndex, name: archiveCustomers[customerIndex] },
    analyst: delivered ? demoAnalysts[i % demoAnalysts.length] : null,
    price: delivered ? { amount: `${archiveFees[i % archiveFees.length]}.00`, currency: "TRY", paid: true } : undefined,
  };
});

export const isDemoArchivedOrder = (code: string) => demoArchivedOrders.some(order => order.code === code);

/* ── Personel sipariş detayı (`GET /orders/:code`) ──────────────────────────── */

const LINKED_ORDER: OrderSummary = {
  id: 26737, code: "PA260731006", title: "Yetişkinlerde Oral Hijyen Davranışları, Algılanan Engeller ve Motivasyon", serviceType: "power-analysis",
  statusGroup: "active", statusKey: "yapiliyor", statusLabel: "Yapılıyor", statusDetail: "", deliveryOption: "4 iş günü",
  createdAt: "2026-07-31T09:02:00+03:00", updatedAt: "2026-08-04T10:36:00+03:00", price: { amount: "7700.00", currency: "TRY", paid: true },
};

export function demoStaffOrderDetail(code: string): OrderDetail {
  return {
    ...LINKED_ORDER, id: undefined, code, title: orderTitleFor(code),
    customer: { id: 101, name: "ECE GÜNER" }, analyst: demoAnalysts[0],
    deliveryMethod: "Power analizi için tek bir teslimat şekli bulunmaktadır",
    deliveryDuration: "4 iş günü analiz süresi ve 5. iş günü sonu teslimat",
    deliveryDueOn: "2026-08-06",
    unreadMessageCount: 2,
    timeline: [
      { label: "Sipariş Verildi", state: "done", at: "2026-07-31T09:02:00+03:00" },
      { label: "Ücret Belirlendi", state: "done", at: "2026-07-31T09:18:00+03:00" },
      { label: "Ödeme Yapıldı", state: "done", at: "2026-07-31T11:40:00+03:00" },
      { label: "Yapılıyor", state: "current", at: "2026-08-01T10:05:00+03:00" },
      { label: "Yapıldı", state: "pending", note: "Bekleniyor" },
      { label: "Teslim Edildi", state: "pending", note: "Planlanan · 6 Ağu" },
    ],
    linkedOrders: [LINKED_ORDER],
  };
}

/* ── Dosyalar ───────────────────────────────────────────────────────────────── */

// "Bugün" yüklenen dosyalar ve mesajlar için demo saatleri sayfanın açıldığı güne göre üretilir.
function todayAt(time: string) {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  return `${day}T${time}:00+03:00`;
}

const customerAuthor = (name: string) => ({ id: 101, name, role: "customer" as const });
const expertAuthor = { id: 7, name: "Yasin Yıldırım", role: "analyst" as const };

export function demoOrderFiles(code: string, category: OrderFile["category"]): OrderFile[] {
  const customerView = isDemoCustomerOrder(code);
  if (category === "work") {
    return [
      { id: 1, name: "orneklem_verileri.xlsx", size: 1887437, uploadedAt: customerView ? "2026-07-23T10:12:00+03:00" : "2026-07-31T09:30:00+03:00", uploadedBy: customerAuthor(customerView ? "Kerem Murat" : "ECE GÜNER"), category: "work" },
      { id: 2, name: "analiz_plani.docx", size: 430080, uploadedAt: todayAt("09:20"), uploadedBy: customerView ? { id: 9002, name: "Naci Yılmaz", role: "analyst" } : expertAuthor, category: "work" },
    ];
  }
  if (category === "request" && !customerView) {
    return [
      { id: 11, name: "Çalışma Planı.docx", size: 20972, uploadedAt: "2026-07-31T09:02:00+03:00", uploadedBy: customerAuthor("ECE GÜNER"), category: "request" },
      { id: 12, name: "Makale 1.pdf", size: 1426063, uploadedAt: "2026-07-31T09:02:00+03:00", uploadedBy: customerAuthor("ECE GÜNER"), category: "request" },
      { id: 13, name: "Makale 2.pdf", size: 9384755, uploadedAt: "2026-07-31T09:02:00+03:00", uploadedBy: customerAuthor("ECE GÜNER"), category: "request" },
      { id: 14, name: "Çalışma Planı.docx", size: 20972, uploadedAt: "2026-07-31T09:02:00+03:00", uploadedBy: customerAuthor("ECE GÜNER"), category: "request" },
    ];
  }
  return [];
}

/* ── Ödeme ──────────────────────────────────────────────────────────────────── */

const BANK_ACCOUNT = { holder: "Naci MURAT", bank: "Akbank (0046) — 19 Mayıs Üniversitesi Şubesi (01389)", accountNo: "0014316", iban: "TR64 0004 6013 8988 8000 0143 16" };

export function demoOrderPayment(code: string): OrderPayment {
  const customerOrder = demoCustomerOrders.find(order => order.code === code);
  if (customerOrder) {
    return { status: customerOrder.statusGroup === "action" ? "awaiting_payment" : "paid", title: customerOrder.title, reference: code, subtotal: { amount: "5000.00", currency: "TRY" }, discount: { amount: "0.00", currency: "TRY" }, total: { amount: "5000.00", currency: "TRY" }, discountCode: null, bankAccount: BANK_ACCOUNT, receipt: null, payer: { id: 9001, name: "Kerem Murat" } };
  }
  return { status: "awaiting_confirmation", title: "Yetişkinlerde Oral Hijyen Davranışları", reference: "PA260731006", subtotal: { amount: "7700.00", currency: "TRY" }, discount: { amount: "0.00", currency: "TRY" }, total: { amount: "7700.00", currency: "TRY" }, discountCode: null, bankAccount: BANK_ACCOUNT, receipt: null, payer: { id: 101, name: "ECE GÜNER" } };
}

/** Demo indirim kodu (gerçekte sunucu doğrular). */
export const DEMO_DISCOUNT = { code: "EISTATISTIK10", percent: 10 };

/* ── Yazışma ────────────────────────────────────────────────────────────────── */

export function demoOrderMessages(code: string): OrderMessage[] {
  if (isDemoCustomerOrder(code)) {
    return [
      { id: 5, kind: "note", createdAt: todayAt("09:35"), body: "orneklem_verileri.xlsx dosyası Sipariş Kalemleri’ne eklendi" },
      { id: 4, kind: "message", createdAt: todayAt("09:34"), author: { id: 9001, name: "Kerem Murat", role: "customer" }, body: "Merhaba, güncel Excel dosyasını Sipariş Kalemleri bölümüne ekledim." },
      { id: 3, kind: "message", createdAt: todayAt("09:21"), author: { id: 9002, name: "Naci Yılmaz", role: "analyst", initials: "NY" }, body: "Merhaba Kerem Bey, dosyanızı inceledim. Analiz öncesinde grup dağılımlarını doğrulamamız gerekiyor." },
      { id: 2, kind: "event", createdAt: "2026-07-24T09:18:00+03:00", event: { type: "offer", title: "Ücret teklifi hazırlandı", amount: { amount: "5000.00", currency: "TRY" }, details: [{ label: "Durum", value: "Onayınız ve ödemeniz bekleniyor" }] } },
      { id: 1, kind: "event", createdAt: "2026-07-23T23:11:00+03:00", event: { type: "order_created", title: "Sipariş oluşturuldu", details: [{ label: "Hizmet", value: "Power ve örneklem analizi" }, { label: "Seçilen teslimat", value: "12 saat" }, { label: "Teslim şekli", value: "Rapor + videolu anlatım" }] } },
    ];
  }
  return [
    { id: 5, kind: "note", createdAt: todayAt("09:35"), body: "orneklem_verileri.xlsx dosyası eklendi" },
    { id: 4, kind: "message", createdAt: todayAt("09:34"), author: { id: 101, name: "ECE GÜNER", role: "customer" }, body: "Merhaba, güncel Excel dosyasını Sipariş Kalemleri bölümüne ekledim." },
    { id: 3, kind: "message", createdAt: todayAt("09:21"), author: { id: 7, name: "Yasin Yıldırım", role: "analyst", initials: "NY" }, body: "Merhaba, dosyayı inceledim. Analiz öncesinde grup dağılımlarını doğrulamamız gerekiyor." },
    { id: 2, kind: "event", createdAt: "2026-07-31T09:18:00+03:00", event: { type: "offer", title: "Ücret teklifi hazırlandı", amount: { amount: "7700.00", currency: "TRY" }, details: [{ label: "Durum", value: "Ödeme bekleniyor" }] } },
    { id: 1, kind: "event", createdAt: "2026-07-31T14:34:00+03:00", event: { type: "order_created", title: "Sipariş oluşturuldu", details: [{ label: "Hizmet", value: "Power analizi" }, { label: "Teslimat süresi", value: "4 iş günü" }] } },
  ];
}

/* ── Randevular, analizör atamaları, ayarlar ─────────────────────────────────── */

export const demoOrderAppointments = (): OrderAppointment[] => [
  { id: 1, startsAt: "2026-07-30T11:00:00+03:00", durationMinutes: 30, channel: "google_meet", title: "Analiz öncesi değerlendirme", status: "planned", host: { id: 9002, name: "Naci Yılmaz" } },
];

export const demoAnalystAssignments = (): AnalystAssignment[] => [
  { id: 1, analyst: demoAnalysts[0], fee: { amount: "0.00", currency: "TRY" }, assignedAt: "2026-07-31T14:37:00+03:00", startsOn: "2026-07-31", endsOn: "2026-08-06" },
];

export const demoOrderSettings = (): OrderSettings => ({
  workType: null, status: "Teslim Edildi", deliveryType: "Tablolar ve akademik yorum", deliveryDuration: "12 saat", deliveryDate: "2026-07-23",
  certificate: { enabled: false, title: "Kerem Murat", name: "Kerem Murat", date: "2026-07-23" },
  linkedOrderCode: null, invoice: { status: "none" },
  linkableOrders: [{ code: "PA260731006", title: "Yetişkinlerde Oral Hijyen Davranışları" }, { code: "SA260723002", title: "Yüksek lisans tezi veri analizi" }],
});

/* ── Aktivite günlüğü (`GET /orders/:code/activities`) ──────────────────────── */

const emptyActivity = { code: null, title: null, status: null, initialPrice: null, finalPrice: null, paid: null, paidAt: null, deliveredAt: null, deliveryType: null, customerId: null, analystId: null, parentId: null, couponId: null, couponAt: null };
const kerem = { name: "KEREM MURAT", role: "customer" as const };

const staffActivities: OrderActivity[] = [
  { ...emptyActivity, version: 1, occurredAt: "2026-07-31T16:26:00+03:00", actor: kerem, title: "Kerem Murat Deneme", status: "{}", initialPrice: { amount: "0.00", currency: "TRY" }, finalPrice: { amount: "0.00", currency: "TRY" }, paid: false, deliveryType: "2", customerId: 1, analystId: 6050 },
  { ...emptyActivity, version: 2, occurredAt: "2026-07-31T16:26:00+03:00", actor: kerem, code: "SA260731010" },
  { ...emptyActivity, version: 3, occurredAt: "2026-07-31T16:26:00+03:00", actor: kerem, status: "{ordered}" },
  { ...emptyActivity, version: 4, occurredAt: "2026-07-31T16:26:00+03:00", actor: kerem },
  { ...emptyActivity, version: 5, occurredAt: "2026-07-31T16:26:00+03:00", actor: { name: "Sistem", role: "system" } },
];

const busra = { name: "BÜŞRA NUR GÖR", role: "customer" as const };
const yasin = { name: "Yasin Yıldırım", role: "analyst" as const };
const archiveActivities: OrderActivity[] = [
  { ...emptyActivity, version: 1, occurredAt: "2026-01-15T09:12:00+03:00", actor: busra, title: "Hemşirelik tez analizi", status: "{}", initialPrice: { amount: "0.00", currency: "TRY" }, finalPrice: { amount: "0.00", currency: "TRY" }, paid: false, deliveryType: "2", customerId: 8, analystId: 6050 },
  { ...emptyActivity, version: 2, occurredAt: "2026-01-15T09:12:00+03:00", actor: busra, code: "SA260115005" },
  { ...emptyActivity, version: 3, occurredAt: "2026-01-15T10:44:00+03:00", actor: yasin, status: "{working}", finalPrice: { amount: "1200.00", currency: "TRY" } },
  { ...emptyActivity, version: 4, occurredAt: "2026-01-17T14:20:00+03:00", actor: busra, paid: true, paidAt: "2026-01-17T14:20:00+03:00" },
  { ...emptyActivity, version: 5, occurredAt: "2026-01-19T11:00:00+03:00", actor: yasin, status: "{delivered}", deliveredAt: "2026-01-19T11:00:00+03:00", deliveryType: "2" },
];

export const demoOrderActivities = (code: string) => isDemoArchivedOrder(code) ? archiveActivities : staffActivities;

/* ── Sipariş indirim kodları ve görevleri (diğer yönetim ekranları da okur) ─── */

export type OrderDiscount = { id: string; orderCode: string; code: string; type: "percentage" | "amount"; value: number; expiresAt: string; createdAt: string };
export type OrderTaskRecord = { id: string; orderCode: string; title: string; assignee: string; dueDate: string; description: string; createdAt: string };

function readRecords<T>(base: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(accountStorageKey(base));
    return raw ? JSON.parse(raw) as T[] : [];
  } catch {
    return [];
  }
}
function writeRecords<T>(base: string, records: T[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(accountStorageKey(base), JSON.stringify(records));
}

const ORDER_DISCOUNTS_KEY = "eistatistik_order_discounts_v1";
const ORDER_TASKS_KEY = "eistatistik_order_tasks_v1";

export const readOrderDiscounts = () => readRecords<OrderDiscount>(ORDER_DISCOUNTS_KEY);
export const saveOrderDiscount = (record: OrderDiscount) => writeRecords(ORDER_DISCOUNTS_KEY, [record, ...readOrderDiscounts()]);
export function updateOrderDiscount(id: string, patch: Partial<OrderDiscount>) {
  writeRecords(ORDER_DISCOUNTS_KEY, readOrderDiscounts().map(record => record.id === id ? { ...record, ...patch } : record));
}
export function deleteOrderDiscount(id: string) {
  writeRecords(ORDER_DISCOUNTS_KEY, readOrderDiscounts().filter(record => record.id !== id));
}
export const readOrderTasks = () => readRecords<OrderTaskRecord>(ORDER_TASKS_KEY);
export const saveOrderTask = (record: OrderTaskRecord) => writeRecords(ORDER_TASKS_KEY, [record, ...readOrderTasks()]);
