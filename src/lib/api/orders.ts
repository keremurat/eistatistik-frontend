// Siparişler (docs/api/orders.md). `GET /orders` oturumdaki kullanıcının görebildiği siparişleri döner:
// müşteri kendi siparişlerini, analizör kendisine atananları, personel hepsini (filtrelerle). Fiyat alanları yalnızca
// fiyat görmeye yetkili rollere (yönetici + müşteri; `price_visibility`) gönderilir. Demo modda (`NEXT_PUBLIC_DEMO_MODE`)
// aynı fonksiyonlar `demo/orders.ts` verisini döndürür; ekranlar demo/gerçek ayrımını bilmez.

import { ApiRequestError, apiGet, apiRequest, apiSend, demo, demoCollection, demoNotFound, isDemoMode, type Page } from "./client";
import {
  DEMO_DISCOUNT, demoAnalystAssignments, demoAnalystWorks, demoAnalysts, demoArchivedOrders, demoCustomerOrders, demoOrderActivities,
  demoOrderAppointments, demoOrderFiles, demoOrderMessages, demoOrderPayment, demoOrderSettings, demoStaffOrderDetail, demoStaffOrders,
  demoTaskAssignees, saveOrderDiscount, saveOrderTask, staffStatus, type StaffOrderRecord,
} from "./demo/orders";

/* ── Ortak tipler ───────────────────────────────────────────────────────────── */

export type Money = { amount: string; currency: "TRY" };
export type Person = { id: number; name: string };
export type OrderStatusGroup = "action" | "active" | "completed" | "cancelled";
/** Personel ekranlarındaki ayrıntılı durum. */
export type OrderStatusKey = "siparis-verildi" | "yapiliyor" | "yapildi" | "ek-ucret" | "ek-yapiliyor" | "teslim" | "iptal";
/** Analizörün iş listesindeki durum. */
export type AnalystWorkStatus = "new" | "active" | "waiting" | "delivery" | "completed";

export type OrderSummary = {
  id?: number;
  code: string;
  title: string;
  /** Hizmet anahtarı: statistical-analysis | power-analysis | mentoring | graphical-abstract | proforma-invoice | academic-mobile-app */
  serviceType: string;
  /** Ekran gruplaması: sizden işlem bekleyen / aktif / teslim edilen / iptal. */
  statusGroup: OrderStatusGroup;
  statusLabel: string;
  statusDetail: string;
  /** Personel ekranları: ayrıntılı durum anahtarı. */
  statusKey?: OrderStatusKey;
  /** Müşteriye önerilen sonraki adım ("Teklifi incele"). */
  nextAction?: string;
  /** Siparişte seçilen teslim süresi ("12 saat", "2 iş günü"). */
  deliveryOption: string;
  /** Teslime kalan süre ("6 gün", "Süre bitti."). */
  remainingLabel?: string;
  createdAt: string;
  updatedAt: string;
  customer?: Person;
  analyst?: Person | null;
  /** Yalnızca fiyat görmeye yetkili rollere gelir. */
  price?: Money & { paid: boolean };
  /** Personel: müşteri yazışması kapatıldı mı. */
  messagesClosed?: boolean;
  /** Arşiv: kapanış (teslim/iptal) ve arşivlenme günü. */
  closedAt?: string | null;
  archivedAt?: string | null;
  /** Analizör iş listesi alanları. */
  analystStatus?: AnalystWorkStatus;
  progress?: number;
  dueLabel?: string;
};

export type OrderTimelineStep = { label: string; state: "done" | "current" | "pending"; at?: string | null; note?: string };

/** `GET /orders/:code` — özet + detay alanları. */
export type OrderDetail = OrderSummary & {
  deliveryMethod?: string;
  deliveryDuration?: string;
  deliveryDueOn?: string | null;
  timeline?: OrderTimelineStep[];
  /** Bağlantılı (üst/alt) siparişler. */
  linkedOrders?: OrderSummary[];
  unreadMessageCount?: number;
};

export type OrderFileCategory = "request" | "work" | "delivery" | "analyst_report" | "analyst_file" | "receipt";
export type OrderFile = {
  id: number | string;
  name: string;
  size: number;
  contentType?: string;
  url?: string | null;
  uploadedAt: string;
  uploadedBy: { id?: number; name: string; role: "customer" | "analyst" | "staff" };
  category: OrderFileCategory;
};

export type OrderPayment = {
  status: "awaiting_payment" | "awaiting_confirmation" | "paid";
  title: string;
  /** Havale açıklaması (sipariş kodu). */
  reference: string;
  subtotal: Money;
  discount: Money;
  total: Money;
  discountCode?: string | null;
  bankAccount: { holder: string; bank: string; accountNo: string; iban: string };
  receipt?: OrderFile | null;
  payer?: Person;
};

export type OrderMessage = {
  id: number | string;
  /** message: kişi mesajı · note: sistem notu (dosya eklendi…) · event: sistem hareketi (teklif, sipariş oluşturuldu…) */
  kind: "message" | "note" | "event";
  createdAt: string;
  author?: { id?: number; name: string; role: "customer" | "analyst" | "staff"; initials?: string };
  body?: string;
  event?: { type: string; title: string; amount?: Money; details: { label: string; value: string }[] };
};

export type OrderDelivery = { id: number | string; message: string; videoUrls: string[]; files: OrderFile[]; deliveredAt: string; deliveredBy?: Person };
export type OrderAppointment = { id: number | string; startsAt: string; durationMinutes: number; channel: "google_meet" | "zoom" | "phone"; title: string; status: "planned" | "completed" | "cancelled"; host?: Person };
export type AnalystAssignment = { id: number | string; analyst: Person; fee?: Money; assignedAt: string; startsOn: string; endsOn: string };
export type OrderTask = { id: number | string; title?: string; assignee: { id?: number; name: string }; board?: string; description: string; response?: string; dueOn?: string | null; createdAt: string };
export type OrderNote = { id: number | string; body: string; author: { id?: number; name: string }; createdAt: string };
export type OrderSettings = {
  workType: string | null;
  status: string;
  deliveryType: string;
  deliveryDuration: string;
  deliveryDate: string | null;
  certificate: { enabled: boolean; title: string; name: string; date: string | null };
  linkedOrderCode: string | null;
  invoice: { status: "none" | "issued" };
  /** Bağlanabilecek siparişler (seçim listesi). */
  linkableOrders: { code: string; title: string }[];
};
export type OrderActivity = {
  version: number;
  occurredAt: string;
  actor: { name: string; role: "customer" | "analyst" | "staff" | "system" };
  code: string | null; title: string | null; status: string | null;
  initialPrice: Money | null; finalPrice: Money | null; paid: boolean | null; paidAt: string | null;
  deliveredAt: string | null; deliveryType: string | null;
  customerId: number | null; analystId: number | null; parentId: number | null; couponId: number | null; couponAt: string | null;
};

const path = (code: string, rest = "") => `/orders/${encodeURIComponent(code)}${rest}`;

/* ── Müşteri listesi ve özet ────────────────────────────────────────────────── */

export type OrderListQuery = { statusGroup?: OrderStatusGroup; q?: string; sort?: "newest" | "oldest" };

/** Oturumdaki kullanıcının siparişleri. */
export function listOrders(query: OrderListQuery = {}): Promise<OrderSummary[]> {
  if (isDemoMode) return demo(demoCustomerOrders);
  return apiGet<OrderSummary[]>("/orders", query);
}

/** Demo modda ilk boyama için eşzamanlı veri (`useResource` `demoInitial`). */
export const demoOrders = () => demoCustomerOrders;

/** Tek sipariş (müşteri). */
export function getOrder(code: string): Promise<OrderDetail> {
  if (isDemoMode) {
    const order = demoCustomerOrders.find(item => item.code === code);
    return order ? demo(order) : Promise.reject(demoNotFound("Sipariş"));
  }
  return apiGet<OrderDetail>(path(code));
}

export const demoOrder = (code: string): OrderDetail | undefined => demoCustomerOrders.find(item => item.code === code);

/* ── Personel listesi ───────────────────────────────────────────────────────── */

export type StaffOrderQuery = { statusGroup?: OrderStatusGroup; analystId?: number | "none"; q?: string; page?: number; perPage?: number };
export type StaffOrderPage = Page<OrderSummary> & { counts: Record<"all" | OrderStatusGroup, number> };

const staffOrders = demoCollection<StaffOrderRecord>("staff_orders", demoStaffOrders);
const archivedOrders = demoCollection<StaffOrderRecord>("archived_orders", demoArchivedOrders);
const strip = ({ id: _id, ...order }: StaffOrderRecord): OrderSummary => { void _id; return order; };

function staffPage(records: StaffOrderRecord[], query: StaffOrderQuery): StaffOrderPage {
  const byAnalyst = records.filter(order => query.analystId === undefined || (query.analystId === "none" ? !order.analyst : order.analyst?.id === query.analystId));
  const counts = { all: byAnalyst.length, action: 0, active: 0, completed: 0, cancelled: 0 };
  byAnalyst.forEach(order => { counts[order.statusGroup] += 1; });
  const q = (query.q ?? "").toLocaleLowerCase("tr").trim();
  const items = byAnalyst
    .filter(order => (!query.statusGroup || order.statusGroup === query.statusGroup) && (!q || `${order.code} ${order.customer?.name ?? ""} ${order.analyst?.name ?? "—"}`.toLocaleLowerCase("tr").includes(q)))
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  const perPage = query.perPage ?? (items.length || 1);
  const page = query.page ?? 1;
  return { items: items.slice((page - 1) * perPage, page * perPage).map(strip), page, perPage, total: items.length, counts };
}

/** Personel sipariş listesi (`GET /orders` + filtreler). `meta.counts` durum sekmelerinin sayılarıdır. */
export async function listStaffOrders(query: StaffOrderQuery = {}): Promise<StaffOrderPage> {
  if (isDemoMode) return demo(staffPage(staffOrders.all(), query));
  const { data, meta } = await apiRequest<OrderSummary[]>("/orders", { query: { ...query, analystId: query.analystId === undefined ? undefined : String(query.analystId) } });
  const counts = (meta?.counts ?? {}) as Partial<StaffOrderPage["counts"]>;
  return {
    items: data, page: Number(meta?.page ?? query.page ?? 1), perPage: Number(meta?.perPage ?? query.perPage ?? data.length), total: Number(meta?.total ?? data.length),
    counts: { all: counts.all ?? 0, action: counts.action ?? 0, active: counts.active ?? 0, completed: counts.completed ?? 0, cancelled: counts.cancelled ?? 0 },
  };
}
/** Tohum veriyle eşzamanlı ilk sayfa (hydration uyumu için tarayıcı kaydı okunmaz). */
export const demoStaffOrdersPage = (query: StaffOrderQuery = {}) => staffPage(demoStaffOrders, query);

/** Siparişi iptal eder (`POST /orders/:code/cancel`). */
export function cancelOrder(code: string): Promise<OrderSummary> {
  if (isDemoMode) {
    const status = staffStatus("iptal");
    const updated = staffOrders.update(code, { statusKey: status.key, statusGroup: status.group, statusLabel: status.label });
    return updated ? demo(strip(updated)) : Promise.reject(demoNotFound("Sipariş"));
  }
  return apiSend<OrderSummary>("POST", path(code, "/cancel"));
}

/** Siparişi kalıcı siler (`DELETE /orders/:code`). */
export function deleteOrder(code: string): Promise<void> {
  if (isDemoMode) { staffOrders.remove(code); archivedOrders.remove(code); return demo(undefined); }
  return apiSend<void>("DELETE", path(code));
}

/** Siparişi arşive taşır (`POST /orders/:code/archive`). */
export function archiveOrder(code: string): Promise<OrderSummary> {
  if (isDemoMode) {
    const status = staffStatus("teslim");
    const updated = staffOrders.update(code, { statusKey: status.key, statusGroup: status.group, statusLabel: status.label, archivedAt: new Date().toISOString().slice(0, 10) });
    return updated ? demo(strip(updated)) : Promise.reject(demoNotFound("Sipariş"));
  }
  return apiSend<OrderSummary>("POST", path(code, "/archive"));
}

/** Siparişi arşivden çıkarır (`DELETE /orders/:code/archive`). */
export function unarchiveOrder(code: string): Promise<void> {
  if (isDemoMode) { archivedOrders.remove(code); return demo(undefined); }
  return apiSend<void>("DELETE", path(code, "/archive"));
}

/** Müşteri yazışmasını kapatır (`POST /orders/:code/messages/close`). */
export function closeOrderMessages(code: string): Promise<void> {
  if (isDemoMode) { staffOrders.update(code, { messagesClosed: true }); return demo(undefined); }
  return apiSend<void>("POST", path(code, "/messages/close"));
}

/** Arşivlenmiş siparişler (`GET /orders?archived=true`). */
export function listArchivedOrders(): Promise<OrderSummary[]> {
  if (isDemoMode) return demo(archivedOrders.all().map(strip));
  return apiGet<OrderSummary[]>("/orders", { archived: true });
}
export const demoArchived = () => demoArchivedOrders.map(strip);

/** Analizöre atanmış işler (`GET /orders?assigned_to=me`). */
export function listAnalystWorks(): Promise<OrderSummary[]> {
  if (isDemoMode) return demo(demoAnalystWorks);
  return apiGet<OrderSummary[]>("/orders", { assignedTo: "me" });
}
export const demoWorks = () => demoAnalystWorks;

/** Aynı müşterinin diğer siparişleri (`GET /orders/:code/related`). */
export function listRelatedOrders(code: string): Promise<OrderSummary[]> {
  if (isDemoMode) return demo(demoRelated(code));
  return apiGet<OrderSummary[]>(path(code, "/related"));
}
export function demoRelated(code: string): OrderSummary[] {
  const pool = demoArchivedOrders.some(order => order.code === code) ? demoArchivedOrders : demoStaffOrders;
  const target = pool.find(order => order.code === code);
  if (!target) return [];
  return pool.filter(order => order.customer?.name === target.customer?.name && order.code !== code).slice(0, 8).map(strip);
}

/** Sipariş aktivite günlüğü (`GET /orders/:code/activities`). */
export function listOrderActivities(code: string): Promise<OrderActivity[]> {
  if (isDemoMode) return demo(demoOrderActivities(code));
  return apiGet<OrderActivity[]>(path(code, "/activities"));
}
export const demoActivities = (code: string) => demoOrderActivities(code);

/* ── Personel / analizör sipariş detayı ─────────────────────────────────────── */

/**
 * Tek sipariş (personel/analizör). Gerçek modda aynı `GET /orders/:code` uç noktasıdır; kapsamı sunucu oturumdan çözer.
 * `audience` yalnızca demo veri kümesini seçer (analizör yalnız kendine atanan işleri açabilir).
 */
export function getOrderDetail(code: string, audience: "staff" | "analyst" = "staff"): Promise<OrderDetail> {
  if (isDemoMode) {
    const detail = demoOrderDetail(code, audience);
    return detail ? demo(detail) : Promise.reject(demoNotFound("Sipariş"));
  }
  return apiGet<OrderDetail>(path(code));
}
export function demoOrderDetail(code: string, audience: "staff" | "analyst" = "staff"): OrderDetail | undefined {
  if (audience === "analyst" && !demoAnalystWorks.some(work => work.code === code)) return undefined;
  return demoStaffOrderDetail(code);
}

/** Personel ayarları (`GET /orders/:code/settings`). Yalnız yönetici. */
export function getOrderSettings(code: string): Promise<OrderSettings> {
  if (isDemoMode) return demo(demoOrderSettings());
  return apiGet<OrderSettings>(path(code, "/settings"));
}
export const demoSettings = () => demoOrderSettings();

export type OrderSettingsInput = Omit<OrderSettings, "invoice" | "linkableOrders">;
/** Ayarları kaydeder (`PATCH /orders/:code/settings`). */
export function updateOrderSettings(code: string, input: OrderSettingsInput): Promise<OrderSettings> {
  if (isDemoMode) return demo({ ...demoOrderSettings(), ...input });
  return apiSend<OrderSettings>("PATCH", path(code, "/settings"), input);
}

/* ── Dosyalar ───────────────────────────────────────────────────────────────── */

/** Sipariş dosyaları (`GET /orders/:code/files?category=`). */
export function listOrderFiles(code: string, category: OrderFileCategory): Promise<OrderFile[]> {
  if (isDemoMode) return demo(demoOrderFiles(code, category));
  return apiGet<OrderFile[]>(path(code, "/files"), { category });
}
export const demoFiles = (code: string, category: OrderFileCategory) => demoOrderFiles(code, category);

function demoUploaded(files: File[], category: OrderFileCategory, role: OrderFile["uploadedBy"]["role"]): OrderFile[] {
  const now = new Date().toISOString();
  return files.map((file, index) => ({ id: `local-${Date.now()}-${index}`, name: file.name, size: file.size, contentType: file.type, url: null, uploadedAt: now, uploadedBy: { name: role === "customer" ? "Siz" : "Uzman", role }, category }));
}

/** Dosya yükler (`POST /orders/:code/files`, multipart `files[]` + `category`). */
export function uploadOrderFiles(code: string, files: File[], category: OrderFileCategory, demoRole: OrderFile["uploadedBy"]["role"] = "staff"): Promise<OrderFile[]> {
  if (isDemoMode) return demo(demoUploaded(files, category, demoRole));
  const form = new FormData();
  form.set("category", category);
  files.forEach(file => form.append("files[]", file));
  return apiSend<OrderFile[]>("POST", path(code, "/files"), form);
}

/* ── Ödeme ──────────────────────────────────────────────────────────────────── */

/** Ödeme özeti (`GET /orders/:code/payment`). Fiyat görmeye yetkisiz rollere 403. */
export function getOrderPayment(code: string): Promise<OrderPayment> {
  if (isDemoMode) return demo(demoOrderPayment(code));
  return apiGet<OrderPayment>(path(code, "/payment"));
}
export const demoPayment = (code: string) => demoOrderPayment(code);

const money = (value: number): Money => ({ amount: value.toFixed(2), currency: "TRY" });

/** Müşteri indirim kodu uygular (`POST /orders/:code/discount`). Geçersiz kodda 422. */
export function applyOrderDiscount(code: string, discountCode: string): Promise<OrderPayment> {
  if (isDemoMode) {
    const payment = demoOrderPayment(code);
    if (discountCode.trim().toLocaleUpperCase("tr") !== DEMO_DISCOUNT.code) return Promise.reject(new ApiRequestError("Kod geçerli değil.", 422, "invalid_discount_code", { code: ["geçerli değil"] }));
    const subtotal = Number(payment.subtotal.amount);
    const discount = Math.round(subtotal * DEMO_DISCOUNT.percent) / 100;
    return demo({ ...payment, discountCode: DEMO_DISCOUNT.code, discount: money(discount), total: money(subtotal - discount) });
  }
  return apiSend<OrderPayment>("POST", path(code, "/discount"), { code: discountCode.trim() });
}

/** Havale bildirimi + dekont (`POST /orders/:code/payment/transfer`, multipart `receipt`). */
export function notifyOrderTransfer(code: string, receipt?: File): Promise<OrderPayment> {
  if (isDemoMode) return demo(demoOrderPayment(code));
  const form = new FormData();
  if (receipt) form.set("receipt", receipt);
  return apiSend<OrderPayment>("POST", path(code, "/payment/transfer"), form);
}

/** Kredi kartı oturumu başlatır (`POST /orders/:code/payment/card`) → Akbank 3D Secure adresi. */
export function startOrderCardPayment(code: string): Promise<{ redirectUrl: string | null }> {
  if (isDemoMode) return demo({ redirectUrl: null });
  return apiSend<{ redirectUrl: string | null }>("POST", path(code, "/payment/card"));
}

/** Havaleyi personel onaylar (`POST /orders/:code/payment/confirm`). */
export function confirmOrderPayment(code: string): Promise<OrderPayment> {
  if (isDemoMode) return demo({ ...demoOrderPayment(code), status: "paid" });
  return apiSend<OrderPayment>("POST", path(code, "/payment/confirm"));
}

/** Güncel ücreti belirler (`PATCH /orders/:code/price`). `amount` "7700.00" biçimindedir. */
export function updateOrderPrice(code: string, amount: string): Promise<OrderPayment> {
  if (isDemoMode) return demo({ ...demoOrderPayment(code), subtotal: money(Number(amount)), total: money(Number(amount)) });
  return apiSend<OrderPayment>("PATCH", path(code, "/price"), { amount, currency: "TRY" });
}

export type OrderDiscountCodeInput = { code: string; type: "percentage" | "amount"; value: number; expiresOn: string };
/** Siparişe özel indirim kodu tanımlar (`POST /orders/:code/discount_codes`). */
export function createOrderDiscountCode(orderCode: string, input: OrderDiscountCodeInput): Promise<{ id: string } & OrderDiscountCodeInput> {
  if (isDemoMode) {
    const id = crypto.randomUUID();
    saveOrderDiscount({ id, orderCode, code: input.code, type: input.type, value: input.value, expiresAt: isoToTrDate(input.expiresOn), createdAt: new Date().toISOString() });
    return demo({ id, ...input });
  }
  return apiSend<{ id: string } & OrderDiscountCodeInput>("POST", path(orderCode, "/discount_codes"), input);
}

/* ── Yazışma ────────────────────────────────────────────────────────────────── */

/** Yazışma akışı, en yeni üstte (`GET /orders/:code/messages`). */
export function listOrderMessages(code: string): Promise<OrderMessage[]> {
  if (isDemoMode) return demo(demoOrderMessages(code));
  return apiGet<OrderMessage[]>(path(code, "/messages"));
}
export const demoMessages = (code: string) => demoOrderMessages(code);

/** Mesaj gönderir (`POST /orders/:code/messages`). */
export function sendOrderMessage(code: string, body: string): Promise<OrderMessage> {
  if (isDemoMode) return demo({ id: `local-${Date.now()}`, kind: "message", createdAt: new Date().toISOString(), body });
  return apiSend<OrderMessage>("POST", path(code, "/messages"), { body });
}

/* ── Teslimat ───────────────────────────────────────────────────────────────── */

/** Teslimatlar (`GET /orders/:code/deliveries`). */
export function listOrderDeliveries(code: string): Promise<OrderDelivery[]> {
  if (isDemoMode) return demo([]);
  return apiGet<OrderDelivery[]>(path(code, "/deliveries"));
}
export const demoDeliveries = (): OrderDelivery[] => [];

export type OrderDeliveryInput = { message: string; videoUrls: string[]; files: File[] };
/** Teslimat oluşturur (`POST /orders/:code/deliveries`, multipart). */
export function createOrderDelivery(code: string, input: OrderDeliveryInput): Promise<OrderDelivery> {
  if (isDemoMode) return demo({ id: `local-${Date.now()}`, message: input.message, videoUrls: input.videoUrls, files: demoUploaded(input.files, "delivery", "staff"), deliveredAt: new Date().toISOString() });
  const form = new FormData();
  form.set("message", input.message);
  input.videoUrls.forEach(url => form.append("video_urls[]", url));
  input.files.forEach(file => form.append("files[]", file));
  return apiSend<OrderDelivery>("POST", path(code, "/deliveries"), form);
}

/* ── Randevular ─────────────────────────────────────────────────────────────── */

/** Siparişe bağlı görüşmeler (`GET /orders/:code/appointments`). */
export function listOrderAppointments(code: string): Promise<OrderAppointment[]> {
  if (isDemoMode) return demo(demoOrderAppointments());
  return apiGet<OrderAppointment[]>(path(code, "/appointments"));
}
export const demoAppointments = () => demoOrderAppointments();

export type OrderAppointmentInput = { startsAt: string; durationMinutes: number; channel: OrderAppointment["channel"]; title: string };
/** Görüşme oluşturur (`POST /orders/:code/appointments`). */
export function createOrderAppointment(code: string, input: OrderAppointmentInput): Promise<OrderAppointment> {
  if (isDemoMode) return demo({ id: `local-${Date.now()}`, status: "planned", ...input });
  return apiSend<OrderAppointment>("POST", path(code, "/appointments"), input);
}

/* ── Analizör atama ─────────────────────────────────────────────────────────── */

/** Atanabilir analizörler (`GET /orders/assignable_analysts`). */
export function listAssignableAnalysts(): Promise<Person[]> {
  if (isDemoMode) return demo(demoAnalysts);
  return apiGet<Person[]>("/orders/assignable_analysts");
}
export const demoAssignableAnalysts = () => demoAnalysts;

/** Görev atanabilecek personel (`GET /orders/assignable_staff`). */
export function listTaskAssignees(): Promise<Person[]> {
  if (isDemoMode) return demo(demoTaskAssignees);
  return apiGet<Person[]>("/orders/assignable_staff");
}
export const demoAssignees = () => demoTaskAssignees;

/** Analizör atama geçmişi (`GET /orders/:code/analyst_assignments`). */
export function listAnalystAssignments(code: string): Promise<AnalystAssignment[]> {
  if (isDemoMode) return demo(demoAnalystAssignments());
  return apiGet<AnalystAssignment[]>(path(code, "/analyst_assignments"));
}
export const demoAssignments = () => demoAnalystAssignments();

export type AnalystAssignmentInput = { analystId: number; fee?: string; startsOn: string; endsOn: string };
/** Analizör atar (`POST /orders/:code/analyst_assignments`). `fee` yalnız fiyat görmeye yetkili rollerden kabul edilir. */
export function createAnalystAssignment(code: string, input: AnalystAssignmentInput): Promise<AnalystAssignment> {
  if (isDemoMode) {
    const analyst = demoAnalysts.find(item => item.id === input.analystId) ?? { id: input.analystId, name: "" };
    return demo({ id: `local-${Date.now()}`, analyst, fee: input.fee !== undefined ? money(Number(input.fee) || 0) : undefined, assignedAt: new Date().toISOString(), startsOn: input.startsOn, endsOn: input.endsOn });
  }
  return apiSend<AnalystAssignment>("POST", path(code, "/analyst_assignments"), { analystId: input.analystId, fee: input.fee === undefined ? undefined : { amount: (Number(input.fee) || 0).toFixed(2), currency: "TRY" }, startsOn: input.startsOn, endsOn: input.endsOn });
}

/* ── Görevler ve görüşme notları ─────────────────────────────────────────────── */

/** Siparişe bağlı görevler (`GET /orders/:code/tasks`). */
export function listOrderTasks(code: string): Promise<OrderTask[]> {
  if (isDemoMode) return demo([]);
  return apiGet<OrderTask[]>(path(code, "/tasks"));
}
export const demoTasks = (): OrderTask[] => [];

export type OrderTaskInput = { title?: string; assignee: { id?: number; name: string }; board?: string; description: string; response?: string; dueOn?: string | null };
/** Görev oluşturur (`POST /orders/:code/tasks`). Başlıklı görevler (Görev Ata) görev panosunda da görünür. */
export function createOrderTask(code: string, input: OrderTaskInput): Promise<OrderTask> {
  if (isDemoMode) {
    const task: OrderTask = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...input };
    if (input.title) saveOrderTask({ id: String(task.id), orderCode: code, title: input.title, assignee: input.assignee.name.toLocaleUpperCase("tr"), dueDate: isoToTrDate(input.dueOn), description: input.description, createdAt: task.createdAt });
    return demo(task);
  }
  return apiSend<OrderTask>("POST", path(code, "/tasks"), input);
}

/** Görevi siler (`DELETE /orders/:code/tasks/:id`). */
export function deleteOrderTask(code: string, id: OrderTask["id"]): Promise<void> {
  if (isDemoMode) return demo(undefined);
  return apiSend<void>("DELETE", path(code, `/tasks/${encodeURIComponent(String(id))}`));
}

/** Görüşme notları (`GET /orders/:code/notes`). */
export function listOrderNotes(code: string): Promise<OrderNote[]> {
  if (isDemoMode) return demo([]);
  return apiGet<OrderNote[]>(path(code, "/notes"));
}
export const demoNotes = (): OrderNote[] => [];

/** Görüşme notu ekler (`POST /orders/:code/notes`). */
export function createOrderNote(code: string, body: string): Promise<OrderNote> {
  if (isDemoMode) return demo({ id: `local-${Date.now()}`, body, author: { name: "Admin" }, createdAt: new Date().toISOString() });
  return apiSend<OrderNote>("POST", path(code, "/notes"), { body });
}

/* ── Yeni talep ─────────────────────────────────────────────────────────────── */

export type NewOrderInput = { serviceType: string; title: string; mobilePlatform?: string; reporting: string; delivery: string; description: string; files: File[] };
/** Yeni analiz talebi (`POST /orders`, multipart). Cevapta oluşan sipariş özeti (`code`) döner. */
export function createOrder(input: NewOrderInput): Promise<OrderSummary> {
  if (isDemoMode) {
    const now = new Date().toISOString();
    return demo({ code: "TA260724018", title: input.title, serviceType: input.serviceType, statusGroup: "action", statusLabel: "Talep alındı", statusDetail: "Uzman değerlendirmesi başladı", deliveryOption: input.delivery, createdAt: now, updatedAt: now });
  }
  const form = new FormData();
  form.set("service_type", input.serviceType);
  form.set("title", input.title);
  if (input.mobilePlatform) form.set("mobile_platform", input.mobilePlatform);
  form.set("reporting", input.reporting);
  form.set("delivery", input.delivery);
  form.set("description", input.description);
  input.files.forEach(file => form.append("files[]", file));
  return apiSend<OrderSummary>("POST", "/orders", form);
}

export type ExtraAnalysisInput = { description: string; files: File[] };
/** Teslim edilmiş siparişe ek analiz talebi (`POST /orders/:code/extra_analyses`, multipart). Yeni (alt) sipariş döner. */
export function createExtraAnalysisRequest(code: string, input: ExtraAnalysisInput): Promise<OrderSummary> {
  if (isDemoMode) {
    const now = new Date().toISOString();
    return demo({ code: `EA${code.slice(2)}`, title: "Ek analiz talebi", serviceType: "statistical-analysis", statusGroup: "action", statusLabel: "Talep alındı", statusDetail: "Uzman değerlendirmesi başladı", deliveryOption: "", createdAt: now, updatedAt: now });
  }
  const form = new FormData();
  form.set("description", input.description);
  input.files.forEach(file => form.append("files[]", file));
  return apiSend<OrderSummary>("POST", path(code, "/extra_analyses"), form);
}

/* ── Biçimlendirme yardımcıları (Europe/Istanbul) ───────────────────────────── */

const TZ = "Europe/Istanbul";
const MONTHS_SHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

function parts(iso: string) {
  const values = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) => values.find(part => part.type === type)?.value ?? "";
  return { day: get("day"), month: get("month"), year: get("year"), hour: get("hour"), minute: get("minute") };
}

/** Tarih gösterimi ("23 Temmuz 2026"). */
export const formatDate = (iso: string) => new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });
/** "23 Temmuz" */
export const formatDayMonth = (iso: string) => new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: TZ });
/** "31.07.2026" */
export function formatDay(iso: string, separator = ".") { const p = parts(iso); return [p.day, p.month, p.year].join(separator); }
/** "09:02" */
export function formatTime(iso: string) { const p = parts(iso); return `${p.hour}:${p.minute}`; }
/** "31.07.2026 09:02" */
export const formatDayTime = (iso: string, separator = ".") => `${formatDay(iso, separator)} ${formatTime(iso)}`;
/** "31 Tem · 09:02" */
export function formatShortDayTime(iso: string) { const p = parts(iso); return `${Number(p.day)} ${MONTHS_SHORT[Number(p.month) - 1]} · ${p.hour}:${p.minute}`; }
/** Gün ve kısa ay ("30", "Tem"). */
export function dayAndMonth(iso: string) { const p = parts(iso); return { day: p.day, month: MONTHS_SHORT[Number(p.month) - 1] ?? "" }; }
/** Bugün mü (İstanbul saatine göre). */
export const isToday = (iso: string) => formatDay(iso) === formatDay(new Date().toISOString());

/** "GG.AA.YYYY" → "YYYY-AA-GG" (boşsa null). */
export function trDateToIso(value: string): string | null {
  const [day, month, year] = value.split(".");
  return day && month && year ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}` : null;
}
/** "YYYY-AA-GG" → "GG.AA.YYYY". */
export function isoToTrDate(value?: string | null) {
  if (!value) return "";
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}.${month}.${year}`;
}

/** Tutar: "7.700,00" (decimals=2) veya "5.000" (decimals=0). */
export const formatAmount = (value: Money | string, decimals = 0) =>
  Number(typeof value === "string" ? value : value.amount).toLocaleString("tr-TR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
/** Türkçe yazılmış tutarı ("7.700,00") API biçimine ("7700.00") çevirir. */
export function parseTrAmount(value: string) {
  const normalized = value.trim().replace(/\./g, "").replace(",", ".");
  const number = Number(normalized);
  return Number.isFinite(number) ? number.toFixed(2) : "0.00";
}

/** Dosya boyutu ("1,8 MB", "420 KB"). */
export function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} MB`;
}
