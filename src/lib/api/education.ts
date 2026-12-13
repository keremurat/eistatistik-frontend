// Eğitimler — müşteri/analizör tarafı (docs/api/education.md): katalog, kurs detayı, kayıtlarım, ders ilerlemesi,
// kayıt yazışması ve indirim kodu. Personel kayıtları `coursePurchases.ts`, içerik yönetimi `courseAdmin.ts` içindedir.
// Fiyat alanları (`price`, `discount`, `total`) yalnızca fiyat görmeye yetkili rollere gönderilir (`price_visibility`).

import { apiGet, apiSend, demo, demoNotFound, isDemoMode } from "./client";
import { demoCatalogCourses, demoCourseDetails, demoEnrollmentThreads, demoMyEnrollments, DEMO_DISCOUNT } from "./demo/education";

export type Money = { amount: string; currency: "TRY" };
export type CourseTone = "blue" | "navy" | "sand" | "green" | "purple" | "orange";
/** Oturumdaki kullanıcıya göre kursun durumu: satın alınabilir / ödeme bekliyor / sahip. */
export type CourseViewerState = "available" | "payment" | "owned";

export type CatalogCourse = {
  id: number;
  slug: string;
  title: string;
  description: string;
  /** `self_paced` kendi hızında, `live` canlı. */
  format: "self_paced" | "live";
  level: string;
  tone: CourseTone;
  /** Erişim süresi etiketi ("12 ay", "Süresiz"). */
  accessLabel: string;
  /** Kapsam etiketi ("5 modül", "6 görüşme"). */
  moduleLabel: string;
  /** Süre etiketi ("41 saat", "Doküman destekli"). */
  durationLabel: string;
  viewerState: CourseViewerState;
  /** Yalnızca fiyat görmeye yetkili rollere gelir. */
  price?: Money;
};

export type CourseModuleSummary = { position: number; title: string; lessonCount: number; hours: number };

export type CourseDetail = CatalogCourse & {
  /** Kapak sanatı: büyük değer + alt yazı ("5" / "eğitim bir arada"). */
  cover: { value: string; caption: string };
  lessonCount: number;
  videoHours: number;
  moduleCount: number;
  certificate: string;
  overview: { headline: string; body: string; audience: string[] };
  modules: CourseModuleSummary[];
  /** Oturumdaki kullanıcının bu kurstaki kaydı (yoksa null). */
  enrollment: null | {
    code: string;
    status: "payment_pending" | "active" | "cancelled";
    statusLabel: string;
    /** Erişim başlangıcı notu ("Ödeme onayından sonra başlar"). */
    accessNote: string;
  };
};

export type Enrollment = {
  code: string;
  position: number;
  course: { slug: string; title: string; kindLabel: string; tone: CourseTone; coverLines: string[]; summary: string };
  progress: { percent: number; completedLessons: number; totalLessons: number };
  progressLabel: string;
  actionLabel: string;
  nextLesson: null | { id: number; title: string };
  lastStudiedAt: string | null;
};

export type ThreadMessage = { id: number; kind: "message"; author: { name: string; initials: string; side: "customer" | "staff" }; body: string; sentAt: string };
export type ThreadEvent = { id: number; kind: "event"; title: string; occurredAt: string; details: { label: string; value: string }[] };
export type ThreadItem = ThreadMessage | ThreadEvent;

export type DiscountQuote = { code: string; discount: Money; total: Money };

/* ── Katalog ─────────────────────────────────────────────────────────────── */

/** Satıştaki eğitimler. Filtre: `format`, `q`. */
export function listCourses(query: { format?: "self_paced" | "live"; q?: string } = {}): Promise<CatalogCourse[]> {
  if (isDemoMode) return demo(demoCatalogCourses);
  return apiGet<CatalogCourse[]>("/courses", query);
}
export const demoCourses = () => demoCatalogCourses;

export function getCourse(slug: string): Promise<CourseDetail> {
  if (isDemoMode) {
    const course = demoCourseDetails.find(item => item.slug === slug);
    return course ? demo(course) : Promise.reject(demoNotFound("Eğitim"));
  }
  return apiGet<CourseDetail>(`/courses/${encodeURIComponent(slug)}`);
}
export const demoCourse = (slug: string) => demoCourseDetails.find(item => item.slug === slug);

/* ── Kayıtlarım ──────────────────────────────────────────────────────────── */

export function listMyEnrollments(): Promise<Enrollment[]> {
  if (isDemoMode) return demo(demoMyEnrollments);
  return apiGet<Enrollment[]>("/me/enrollments");
}
export const demoEnrollments = () => demoMyEnrollments;

/** Ders ilerlemesi: dersi tamamlandı işaretler / video konumunu kaydeder. */
export function updateLessonProgress(enrollmentCode: string, lessonId: number, progress: { completed?: boolean; positionSeconds?: number }): Promise<Enrollment["progress"]> {
  if (isDemoMode) return demo(demoMyEnrollments.find(item => item.code === enrollmentCode)?.progress ?? { percent: 0, completedLessons: 0, totalLessons: 0 });
  return apiSend<Enrollment["progress"]>("PATCH", `/me/enrollments/${encodeURIComponent(enrollmentCode)}/lessons/${lessonId}/progress`, { progress });
}

/** Kayıt yazışması (mesajlar + sistem hareketleri, gösterim sırasıyla). */
export function listEnrollmentThread(enrollmentCode: string): Promise<ThreadItem[]> {
  if (isDemoMode) return demo(demoEnrollmentThreads[enrollmentCode] ?? []);
  return apiGet<ThreadItem[]>(`/me/enrollments/${encodeURIComponent(enrollmentCode)}/messages`);
}
export const demoEnrollmentThread = (enrollmentCode: string) => demoEnrollmentThreads[enrollmentCode] ?? [];

export function sendEnrollmentMessage(enrollmentCode: string, body: string): Promise<ThreadMessage> {
  if (isDemoMode) return demo({ id: Date.now(), kind: "message", author: { name: "Siz", initials: "KM", side: "customer" }, body, sentAt: new Date().toISOString() });
  return apiSend<ThreadMessage>("POST", `/me/enrollments/${encodeURIComponent(enrollmentCode)}/messages`, { message: { body } });
}

/** İndirim kodunu sunucuda doğrular; geçersizse 422 (`invalid_discount_code`). */
export function quoteEnrollmentDiscount(enrollmentCode: string, discountCode: string, price: Money): Promise<DiscountQuote> {
  if (isDemoMode) {
    const code = discountCode.trim().toLocaleUpperCase("tr");
    if (code !== DEMO_DISCOUNT.code) return Promise.reject(new Error("İndirim kodu geçerli değil."));
    const amount = Number(price.amount);
    const discount = Math.round(amount * DEMO_DISCOUNT.rate);
    return demo({ code, discount: { amount: discount.toFixed(2), currency: "TRY" }, total: { amount: (amount - discount).toFixed(2), currency: "TRY" } });
  }
  return apiSend<DiscountQuote>("POST", `/me/enrollments/${encodeURIComponent(enrollmentCode)}/discount_quote`, { discountCode });
}

/* ── Gösterim yardımcıları ───────────────────────────────────────────────── */

const TZ = "Europe/Istanbul";
const dayKey = (date: Date) => date.toLocaleDateString("en-CA", { timeZone: TZ });

/** "9.000 TL" */
export const formatTl = (money: Money) => `${Number(money.amount).toLocaleString("tr-TR", { maximumFractionDigits: 0 })} TL`;
/** "09:21" */
export const formatTime = (iso: string) => new Date(iso).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
/** "23 Temmuz 2026" */
export const formatLongDate = (iso: string) => new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });
/** "02 Tem 2026" */
export const formatShortDate = (iso: string) => new Date(iso).toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric", timeZone: TZ });
/** "14.09.2018" */
export const formatNumericDate = (iso: string) => new Date(iso).toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: TZ });
/** Aynı gün mü (İstanbul saatine göre). */
export const isToday = (iso: string) => dayKey(new Date(iso)) === dayKey(new Date());
/** "bugün, 10:24" ya da "23 Temmuz, 10:24" */
export const formatLastActivity = (iso: string) => `${isToday(iso) ? "bugün" : new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: TZ })}, ${formatTime(iso)}`;

/** Yazışmayı gün gruplarına böler: bugünün öğeleri ve önceki günler (gösterim sırası korunur). */
export function groupThread(items: ThreadItem[]) {
  const at = (item: ThreadItem) => item.kind === "message" ? item.sentAt : item.occurredAt;
  const today = items.filter(item => isToday(at(item)));
  const earlier: { day: string; items: ThreadItem[] }[] = [];
  items.filter(item => !isToday(at(item))).forEach(item => {
    const day = formatLongDate(at(item));
    const last = earlier[earlier.length - 1];
    if (last && last.day === day) last.items.push(item); else earlier.push({ day, items: [item] });
  });
  return { today, earlier };
}
