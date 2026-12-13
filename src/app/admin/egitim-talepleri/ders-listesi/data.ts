// Ders ekranlarının görünüm modeli: API kaydından (`AdminLesson`, src/lib/api/courseAdmin.ts) türetilir.
import type { AdminLesson, AdminLessonInput, LessonFile } from "@/lib/api/courseAdmin";

export type { LessonFile };
export type Ders = { id: number; adi: string; aciklama: string; modul: string; youtubeUrl: string; videolar?: string[]; dosyalar?: LessonFile[] };

export const toDers = (lesson: AdminLesson): Ders => ({
  id: lesson.id,
  adi: lesson.title,
  aciklama: lesson.description,
  modul: lesson.moduleName,
  youtubeUrl: lesson.videoUrls[0] ?? "",
  videolar: lesson.videoUrls,
  dosyalar: lesson.files,
});

export const toLessonInput = (draft: Omit<Ders, "id">): AdminLessonInput => ({
  title: draft.adi,
  description: draft.aciklama,
  moduleName: draft.modul,
  videoUrls: draft.videolar ?? (draft.youtubeUrl ? [draft.youtubeUrl] : []),
  files: draft.dosyalar ?? [],
});

export const lessonBasePath = (pathname: string) => pathname.startsWith("/editor") ? "/editor/egitim-talepleri/ders-listesi" : "/admin/egitim-talepleri/ders-listesi";
