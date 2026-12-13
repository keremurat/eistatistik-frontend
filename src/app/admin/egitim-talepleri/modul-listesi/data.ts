// Modül ekranlarının görünüm modeli: API kaydından (`AdminModule`, src/lib/api/courseAdmin.ts) türetilir.
import type { AdminModule, AdminModuleInput } from "@/lib/api/courseAdmin";

export type Modul = {
  id: number;
  adi: string;
  url: string;
  aciklama: string;
  driveUrl: string;
  dersler?: string[];
};

export const toModul = (module: AdminModule): Modul => ({
  id: module.id,
  adi: module.name,
  url: module.siteUrl,
  aciklama: module.description,
  driveUrl: module.documentsUrl,
  ...(module.lessonNames ? { dersler: module.lessonNames } : {}),
});

export const toModuleInput = (draft: Omit<Modul, "id">): AdminModuleInput => ({
  name: draft.adi,
  siteUrl: draft.url,
  description: draft.aciklama,
  documentsUrl: draft.driveUrl,
  lessonNames: draft.dersler ?? null,
});

export const moduleBasePath = (pathname: string) => pathname.startsWith("/editor") ? "/editor/egitim-talepleri/modul-listesi" : "/admin/egitim-talepleri/modul-listesi";
