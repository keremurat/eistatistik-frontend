// Eğitim içerik yönetimi (docs/api/education.md › İçerik yönetimi): eğitimler (dönemler), modüller, dersler ve
// mentörlük ayarı. Yetki: listeleme `egitim.listele`, detay `egitim.goruntule`, oluşturma `egitim.olustur`,
// güncelleme `egitim.guncelle`, silme `egitim.sil`, mentörlük ayarı `egitim.yonetim`.
// Demo modda kayıtlar tarayıcıda (`demoCollection`) saklanır; ilk boyama tohum veriyle yapılır (hydration uyumu).

import { apiGet, apiSend, demo, demoCollection, demoNotFound, isDemoMode } from "./client";
import type { Money } from "./education";
import { demoAdminCourses, demoAdminLessons, demoAdminModules, demoCourseEnrollees, demoLessonModuleOptions, demoMentorship, demoModuleTags } from "./demo/educationContent";

export type AdminCourse = {
  id: number;
  title: string;
  description: string;
  deliveryMode: "online" | "offline";
  quota: number;
  enrolledCount: number;
  flexibleQuota: boolean;
  status: "active" | "passive";
  /** "2026-06-30" (boş olabilir). */
  startsOn: string | null;
  endsOn: string | null;
  /** Yalnızca fiyat görmeye yetkili rollere gelir. */
  price?: Money;
  siteUrl: string;
  liveUrl: string;
  imageUrl: string;
  /** Eğitimin kapsadığı modül etiketleri ("MODÜL 1"). */
  moduleTags: string[];
  accessMonths: number;
  certificate: boolean;
};
export type AdminCourseInput = Omit<AdminCourse, "id" | "enrolledCount">;

export type CourseEnrollee = { id: number; name: string; purchaseCode: string; registeredAt: string; phone: string; email: string; statusLabel: string };

export type AdminModule = { id: number; name: string; siteUrl: string; description: string; documentsUrl: string; /** null: dersler modül adına göre eşlenir. */ lessonNames: string[] | null };
export type AdminModuleInput = Omit<AdminModule, "id">;

export type LessonFile = { name: string; size: number };
export type AdminLesson = { id: number; title: string; description: string; moduleName: string; videoUrls: string[]; files: LessonFile[] };
export type AdminLessonInput = Omit<AdminLesson, "id">;

export type MentorshipSettings = { meetingUrl: string; intervalMinutes: number; startsAt: string };

const courses = demoCollection<AdminCourse>("admin_courses", demoAdminCourses);
const modules = demoCollection<AdminModule>("admin_modules", demoAdminModules);
const lessons = demoCollection<AdminLesson>("admin_lessons", demoAdminLessons);
const nextId = (items: { id: number }[]) => items.reduce((max, item) => Math.max(max, item.id), 0) + 1;

/* ── Eğitimler ───────────────────────────────────────────────────────────── */

export function listAdminCourses(query: { q?: string; deliveryMode?: string; status?: string } = {}): Promise<AdminCourse[]> {
  if (isDemoMode) return demo(courses.all());
  return apiGet<AdminCourse[]>("/admin/courses", query);
}
export const demoAdminCourseList = () => demoAdminCourses;

export function getAdminCourse(id: string | number): Promise<AdminCourse> {
  if (isDemoMode) { const item = courses.find(id); return item ? demo(item) : Promise.reject(demoNotFound("Eğitim")); }
  return apiGet<AdminCourse>(`/admin/courses/${id}`);
}
export const demoAdminCourse = (id: string | number) => demoAdminCourses.find(item => String(item.id) === String(id));

export function createAdminCourse(input: AdminCourseInput): Promise<AdminCourse> {
  if (isDemoMode) return demo(courses.create({ id: nextId(courses.all()), enrolledCount: 0, ...input }));
  return apiSend<AdminCourse>("POST", "/admin/courses", { course: input });
}
export function updateAdminCourse(id: number, input: Partial<AdminCourseInput>): Promise<AdminCourse> {
  if (isDemoMode) { const item = courses.update(id, input); return item ? demo(item) : Promise.reject(demoNotFound("Eğitim")); }
  return apiSend<AdminCourse>("PATCH", `/admin/courses/${id}`, { course: input });
}
export function deleteAdminCourse(id: number): Promise<void> {
  if (isDemoMode) { courses.remove(id); return Promise.resolve(); }
  return apiSend<void>("DELETE", `/admin/courses/${id}`);
}
/** Eğitime kayıtlı müşteriler (Excel dışa aktarımı da bu listeden üretilir). */
export function listCourseEnrollees(id: number): Promise<CourseEnrollee[]> {
  if (isDemoMode) return demo(demoCourseEnrollees);
  return apiGet<CourseEnrollee[]>(`/admin/courses/${id}/enrollments`);
}
export const demoEnrollees = () => demoCourseEnrollees;

/** Eğitim formundaki modül etiketi önerileri. */
export function listModuleTags(): Promise<string[]> {
  if (isDemoMode) return demo(demoModuleTags);
  return apiGet<string[]>("/admin/modules/tags");
}
export const demoTags = () => demoModuleTags;

/* ── Modüller ────────────────────────────────────────────────────────────── */

export function listAdminModules(query: { q?: string } = {}): Promise<AdminModule[]> {
  if (isDemoMode) return demo(modules.all());
  return apiGet<AdminModule[]>("/admin/modules", query);
}
export const demoAdminModuleList = () => demoAdminModules;

export function getAdminModule(id: string | number): Promise<AdminModule> {
  if (isDemoMode) { const item = modules.find(id); return item ? demo(item) : Promise.reject(demoNotFound("Modül")); }
  return apiGet<AdminModule>(`/admin/modules/${id}`);
}
export const demoAdminModule = (id: string | number) => demoAdminModules.find(item => String(item.id) === String(id));

export function createAdminModule(input: AdminModuleInput): Promise<AdminModule> {
  if (isDemoMode) return demo(modules.create({ id: nextId(modules.all()), ...input }));
  return apiSend<AdminModule>("POST", "/admin/modules", { module: input });
}
export function updateAdminModule(id: number, input: Partial<AdminModuleInput>): Promise<AdminModule> {
  if (isDemoMode) { const item = modules.update(id, input); return item ? demo(item) : Promise.reject(demoNotFound("Modül")); }
  return apiSend<AdminModule>("PATCH", `/admin/modules/${id}`, { module: input });
}
export function deleteAdminModule(id: number): Promise<void> {
  if (isDemoMode) { modules.remove(id); return Promise.resolve(); }
  return apiSend<void>("DELETE", `/admin/modules/${id}`);
}

/* ── Dersler ─────────────────────────────────────────────────────────────── */

export function listAdminLessons(query: { q?: string; moduleName?: string } = {}): Promise<AdminLesson[]> {
  if (isDemoMode) return demo(lessons.all());
  return apiGet<AdminLesson[]>("/admin/lessons", query);
}
export const demoAdminLessonList = () => demoAdminLessons;

export function getAdminLesson(id: string | number): Promise<AdminLesson> {
  if (isDemoMode) { const item = lessons.find(id); return item ? demo(item) : Promise.reject(demoNotFound("Ders")); }
  return apiGet<AdminLesson>(`/admin/lessons/${id}`);
}
export const demoAdminLesson = (id: string | number) => demoAdminLessons.find(item => String(item.id) === String(id));

export function createAdminLesson(input: AdminLessonInput): Promise<AdminLesson> {
  if (isDemoMode) return demo(lessons.create({ id: nextId(lessons.all()), ...input }));
  return apiSend<AdminLesson>("POST", "/admin/lessons", { lesson: input });
}
export function updateAdminLesson(id: number, input: Partial<AdminLessonInput>): Promise<AdminLesson> {
  if (isDemoMode) { const item = lessons.update(id, input); return item ? demo(item) : Promise.reject(demoNotFound("Ders")); }
  return apiSend<AdminLesson>("PATCH", `/admin/lessons/${id}`, { lesson: input });
}
export function deleteAdminLesson(id: number): Promise<void> {
  if (isDemoMode) { lessons.remove(id); return Promise.resolve(); }
  return apiSend<void>("DELETE", `/admin/lessons/${id}`);
}

/** Ders formundaki modül seçenekleri. */
export function listLessonModuleOptions(): Promise<string[]> {
  if (isDemoMode) return demo(demoLessonModuleOptions);
  return apiGet<string[]>("/admin/lessons/module_options");
}
export const demoLessonModules = () => demoLessonModuleOptions;

/* ── Mentörlük ayarı ─────────────────────────────────────────────────────── */

const MENTORSHIP_KEY = "eistatistik_demo_mentorship_settings";

export function getMentorshipSettings(): Promise<MentorshipSettings> {
  if (isDemoMode) {
    try {
      const raw = typeof window === "undefined" ? null : localStorage.getItem(MENTORSHIP_KEY);
      const parsed = raw ? JSON.parse(raw) as Partial<MentorshipSettings> : {};
      return demo({
        meetingUrl: parsed.meetingUrl?.trim() ? parsed.meetingUrl : demoMentorship.meetingUrl,
        intervalMinutes: parsed.intervalMinutes || demoMentorship.intervalMinutes,
        startsAt: parsed.startsAt?.trim() ? parsed.startsAt : demoMentorship.startsAt,
      });
    } catch { return demo(demoMentorship); }
  }
  return apiGet<MentorshipSettings>("/admin/mentorship_settings");
}
export const demoMentorshipSettings = () => demoMentorship;

export function updateMentorshipSettings(input: MentorshipSettings): Promise<MentorshipSettings> {
  if (isDemoMode) { localStorage.setItem(MENTORSHIP_KEY, JSON.stringify(input)); return demo(input); }
  return apiSend<MentorshipSettings>("PUT", "/admin/mentorship_settings", { mentorshipSettings: input });
}
