// Satın alınan eğitimler — personel (asistan/editör/yönetici) tarafı (docs/api/education.md): kayıt listesi ve
// filtreleri, kayıt detayı ve bölümleri, yazışma, iptal/silme/arşiv/işaret, ödeme onayı, iade, ürün atama,
// yeni kayıt kataloğu, eğitim istekleri ve arşiv. `price` / ödeme alanları yalnızca `price_visibility` açık rollere gelir.

import { apiGet, apiSend, demo, isDemoMode } from "./client";
import type { CatalogCourse, Money, ThreadItem, ThreadMessage } from "./education";
import { demoArchivedPurchases, demoCourseRequests, demoPurchaseDetail, demoPurchaseThread, demoPurchases, demoStaffCatalog } from "./demo/education";

export type PurchaseStatus = "pending" | "active" | "cancelled";

export type CoursePurchase = {
  code: string;
  /** Taslak kayıtta kursiyer henüz seçilmemiştir (null). */
  student: null | { id: number; name: string; email: string };
  course: { id: number; title: string; formatLabel: string };
  registeredAt: string;
  /** Taslak (personelin yeni kayıt kataloğundan açtığı, henüz kursiyere atanmamış) kayıt. */
  draft: boolean;
  status: PurchaseStatus;
  /** Erişim süresi etiketi ("12 ay", "Süresiz", "Sona erdi"). */
  accessLabel: string;
  /** Yalnızca fiyat görmeye yetkili rollere gelir. */
  price?: Money;
};

export type PurchaseListQuery = { status?: PurchaseStatus; courseTitle?: string; q?: string };

export type CoursePurchaseDetail = CoursePurchase & {
  certificateNote: string;
  modules: { position: number; title: string; lessonCount: number }[];
  /** Yalnızca fiyat görmeye yetkili rollere gelir. */
  payment?: { method: null | "transfer" | "card"; discount: Money; discountNote: string };
  contents: { id: number; title: string; kind: "document" | "video"; count: number; durationMinutes?: number }[];
  invoice: null | { id: number; number: string; url: string };
  tasks: { id: number; title: string; assignee?: string; dueAt?: string; note?: string; done: boolean }[];
  activity: { id: number; title: string; occurredAt: string }[];
  products: { id: number; title: string; kind: "document" | "mentorship_hours" | "module" }[];
};

/** Personelin "yeni eğitim kaydı" kataloğu: her kurs için açılacak taslak kaydın kodu. */
export type StaffCatalogCourse = CatalogCourse & { draftPurchaseCode: string };

export type ArchiveStatus = "cancelled" | "completed" | "expired";
export type ArchivedPurchase = {
  code: string;
  student: { id: number; name: string; email: string };
  course: { id: number; title: string; formatLabel: string };
  registeredAt: string;
  accessStartsOn: string;
  accessEndsOn: string;
  status: ArchiveStatus;
  price?: Money;
};

export type CourseRequestStatus = "new" | "reviewing" | "completed";
export type CourseRequest = {
  id: number;
  user: { id: number; name: string; email: string };
  ownedCourses: string[];
  body: string;
  createdAt: string;
  status: CourseRequestStatus;
  reviewNote?: string;
};

const path = (code: string) => `/course_purchases/${encodeURIComponent(code)}`;

/* ── Kayıtlar ────────────────────────────────────────────────────────────── */

export function listCoursePurchases(query: PurchaseListQuery = {}): Promise<CoursePurchase[]> {
  if (isDemoMode) return demo(demoPurchases);
  return apiGet<CoursePurchase[]>("/course_purchases", query);
}
export const demoCoursePurchases = () => demoPurchases;

/** Kayıt detayı (bütün bölümler tek cevapta). Demo modda bilinmeyen kod prototipteki örnek kayda düşer. */
export function getCoursePurchase(code: string): Promise<CoursePurchaseDetail> {
  if (isDemoMode) return demo(demoPurchaseDetail(code));
  return apiGet<CoursePurchaseDetail>(path(code));
}
export const demoCoursePurchase = (code: string) => demoPurchaseDetail(code);

export function listPurchaseThread(code: string): Promise<ThreadItem[]> {
  if (isDemoMode) return demo(demoPurchaseThread(code));
  return apiGet<ThreadItem[]>(`${path(code)}/messages`);
}
export const demoCoursePurchaseThread = (code: string) => demoPurchaseThread(code);

export function sendPurchaseMessage(code: string, body: string): Promise<ThreadMessage> {
  if (isDemoMode) return demo({ id: Date.now(), kind: "message", author: { name: "Admin", initials: "AD", side: "staff" }, body, sentAt: new Date().toISOString() });
  return apiSend<ThreadMessage>("POST", `${path(code)}/messages`, { message: { body } });
}

/* İşlemler — demo modda prototip davranışı korunur: kayıt değişmez. */
const demoNoop = () => Promise.resolve(undefined);

export function cancelCoursePurchase(code: string, reason?: string): Promise<void> {
  if (isDemoMode) return demoNoop();
  return apiSend<void>("POST", `${path(code)}/cancel`, { reason });
}
export function deleteCoursePurchase(code: string): Promise<void> {
  if (isDemoMode) return demoNoop();
  return apiSend<void>("DELETE", path(code));
}
export function archiveCoursePurchase(code: string): Promise<void> {
  if (isDemoMode) return demoNoop();
  return apiSend<void>("POST", `${path(code)}/archive`);
}
export function unarchiveCoursePurchase(code: string): Promise<void> {
  if (isDemoMode) return demoNoop();
  return apiSend<void>("POST", `${path(code)}/unarchive`);
}
export function setCoursePurchaseFlag(code: string, flagged: boolean): Promise<void> {
  if (isDemoMode) return demoNoop();
  return apiSend<void>(flagged ? "POST" : "DELETE", `${path(code)}/flag`);
}
/** Havale/EFT dekontunu onaylar; erişim açılır, fatura süreci başlar. */
export function approveCoursePayment(code: string): Promise<CoursePurchaseDetail> {
  if (isDemoMode) return demo(demoPurchaseDetail(code));
  return apiSend<CoursePurchaseDetail>("POST", `${path(code)}/payment/approve`);
}
export function refundCoursePurchase(code: string, refund: { amount: Money; reason?: string }): Promise<CoursePurchaseDetail> {
  if (isDemoMode) return demo(demoPurchaseDetail(code));
  return apiSend<CoursePurchaseDetail>("POST", `${path(code)}/refund`, { refund });
}
export function assignPurchaseProduct(code: string, product: { kind: CoursePurchaseDetail["products"][number]["kind"]; refId?: number; quantity?: number }): Promise<CoursePurchaseDetail> {
  if (isDemoMode) return demo(demoPurchaseDetail(code));
  return apiSend<CoursePurchaseDetail>("POST", `${path(code)}/products`, { product });
}

/** Yaygın işlem adlarını uç noktalara bağlar (liste satırı menüsü). */
export function runPurchaseAction(action: string, code: string): Promise<void> {
  if (action === "İptal Et") return cancelCoursePurchase(code);
  if (action === "Sil") return deleteCoursePurchase(code);
  if (action === "Arşivle") return archiveCoursePurchase(code);
  return Promise.resolve();
}

/* ── Yeni kayıt kataloğu ─────────────────────────────────────────────────── */

export function listStaffCatalog(): Promise<StaffCatalogCourse[]> {
  if (isDemoMode) return demo(demoStaffCatalog);
  return apiGet<StaffCatalogCourse[]>("/course_purchases/catalog");
}
export const demoStaffCourses = () => demoStaffCatalog;

/* ── Arşiv ───────────────────────────────────────────────────────────────── */

export function listArchivedPurchases(query: { status?: ArchiveStatus; courseTitle?: string; q?: string } = {}): Promise<ArchivedPurchase[]> {
  if (isDemoMode) return demo(demoArchivedPurchases);
  return apiGet<ArchivedPurchase[]>("/course_purchases/archive", query);
}
export const demoArchive = () => demoArchivedPurchases;

/* ── Eğitim istekleri ────────────────────────────────────────────────────── */

export function listCourseRequests(query: { status?: CourseRequestStatus; q?: string } = {}): Promise<CourseRequest[]> {
  if (isDemoMode) return demo(demoCourseRequests);
  return apiGet<CourseRequest[]>("/course_requests", query);
}
export const demoRequests = () => demoCourseRequests;

export function updateCourseRequest(id: number, patch: { status?: CourseRequestStatus; reviewNote?: string }): Promise<CourseRequest | undefined> {
  if (isDemoMode) return demo(demoCourseRequests.find(item => item.id === id));
  return apiSend<CourseRequest>("PATCH", `/course_requests/${id}`, { courseRequest: patch });
}
