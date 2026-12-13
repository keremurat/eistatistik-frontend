// Duyurular (docs/api/announcements.md). Yönetim: `diger.duyuru` (yönetici, editör, asistan). Müşteriye gösterilen
// aktif duyurular ayrı uçtan gelir (`GET /announcements/active`). Arka plan görseli bir URL'dir; dosya önce
// `POST /announcements/uploads` ile yüklenir.

import { apiPage, apiSend, demo, demoCollection, demoNotFound, demoPage, isDemoMode, apiGet, type ListQuery, type Page } from "./client";
import { nowIso } from "./contentDates";
import { uploadContentImage } from "./contentUploads";
import { announcementSeed } from "./demo/announcements";

export type AnnouncementStatus = "active" | "passive";

export type Announcement = {
  id: number;
  title: string;
  /** Markdown gövde. */
  body: string;
  createdAt: string;
  publishAt: string;
  status: AnnouncementStatus;
  /** Girişte modal olarak gösterilsin mi? */
  showAsModal: boolean;
  imageUrl: string | null;
};

export type AnnouncementInput = Omit<Announcement, "id" | "createdAt">;
export type AnnouncementListQuery = ListQuery & { status?: AnnouncementStatus };

const store = demoCollection<Announcement>("announcements", announcementSeed);
const newestFirst = (items: Announcement[]) => [...items].sort((a, b) => b.id - a.id);

/** Duyuru listesi (en yeni önce). */
export function listAnnouncements(query: AnnouncementListQuery = {}): Promise<Page<Announcement>> {
  if (isDemoMode) return demo(demoPage(newestFirst(store.all()), query));
  return apiPage<Announcement>("/announcements", { perPage: 100, ...query });
}

/** Demo ilk boyama: yalnız tohum veri (sunucu çıktısıyla aynı, hydration uyumlu). */
export const demoAnnouncementsInitial = () => demoPage(newestFirst(announcementSeed));

export function getAnnouncement(id: string | number): Promise<Announcement> {
  if (isDemoMode) {
    const item = store.find(id);
    return item ? demo(item) : Promise.reject(demoNotFound("Duyuru"));
  }
  return apiGet<Announcement>(`/announcements/${encodeURIComponent(String(id))}`);
}

export const demoAnnouncementInitial = (id: string | number) => announcementSeed.find(item => String(item.id) === String(id));

export function createAnnouncement(input: AnnouncementInput): Promise<Announcement> {
  if (isDemoMode) {
    const id = Math.max(0, ...store.all().map(item => item.id)) + 1;
    return demo(store.create({ ...input, id, createdAt: nowIso() }));
  }
  return apiSend<Announcement>("POST", "/announcements", input);
}

export function updateAnnouncement(id: number, input: AnnouncementInput): Promise<Announcement> {
  if (isDemoMode) {
    const item = store.update(id, input);
    return item ? demo(item) : Promise.reject(demoNotFound("Duyuru"));
  }
  return apiSend<Announcement>("PATCH", `/announcements/${id}`, input);
}

export function deleteAnnouncement(id: number): Promise<void> {
  if (isDemoMode) { store.remove(id); return demo(undefined); }
  return apiSend<void>("DELETE", `/announcements/${id}`);
}

/** Arka plan görselini yükler, kayıtta saklanacak URL'yi döner. */
export const uploadAnnouncementImage = (file: File) => uploadContentImage("/announcements/uploads", file);
