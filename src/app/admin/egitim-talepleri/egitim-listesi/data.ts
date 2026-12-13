// Eğitim listesi ekranlarının görünüm modeli: API kaydından (`AdminCourse`, src/lib/api/courseAdmin.ts) türetilir.
// Veri burada tutulmaz; okuma/yazma yalnızca `courseAdmin.ts` fonksiyonlarıyla yapılır.
import type { AdminCourse, AdminCourseInput, CourseEnrollee } from "@/lib/api/courseAdmin";
import { formatNumericDate, formatTime } from "@/lib/api/education";

export type EgitimTur   = "Online" | "Offline";
export type EsnekKota   = "Esnek" | "Esnek Değil";
export type EgitimDurum = "Aktif" | "Pasif";
export type Sertifika   = "Sertifikasız" | "Sertifikalı";

export type Egitim = {
  id: number;
  adi: string;
  aciklama: string;
  tur: EgitimTur;
  kota: number;
  katilan: number;
  esnekKota: EsnekKota;
  durum: EgitimDurum;
  baslama: string;
  baslamaFull: string;
  bitis: string;
  bitisFull: string;
  ucret: number;
  eiUrl: string;
  canliUrl: string;
  imgUrl: string;
  moduller: string[];
  erisimZamani: number;
  sertifika: Sertifika;
};

export type EgitimMusterisi = { no: number; kullanici: string; siparisKodu: string; tarih: string; gsm: string; email: string; durum: string };

/** "2026-06-30" → "30.06.2026" (DatePicker biçimi). */
const toPickerDate = (iso: string | null) => iso ? iso.split("-").reverse().join(".") : "";
/** "30.06.2026" → "2026-06-30". */
const toIsoDate = (value: string) => /^\d{2}\.\d{2}\.\d{4}$/.test(value) ? value.split(".").reverse().join("-") : null;

export function toEgitim(course: AdminCourse): Egitim {
  return {
    id: course.id,
    adi: course.title,
    aciklama: course.description,
    tur: course.deliveryMode === "online" ? "Online" : "Offline",
    kota: course.quota,
    katilan: course.enrolledCount,
    esnekKota: course.flexibleQuota ? "Esnek" : "Esnek Değil",
    durum: course.status === "active" ? "Aktif" : "Pasif",
    baslama: toPickerDate(course.startsOn),
    baslamaFull: course.startsOn ? `${course.startsOn} 00:00:00 +0300` : "",
    bitis: toPickerDate(course.endsOn),
    bitisFull: course.endsOn ? `${course.endsOn} 00:00:00 +0300` : "",
    ucret: course.price ? Number(course.price.amount) : 0,
    eiUrl: course.siteUrl,
    canliUrl: course.liveUrl,
    imgUrl: course.imageUrl,
    moduller: course.moduleTags,
    erisimZamani: course.accessMonths,
    sertifika: course.certificate ? "Sertifikalı" : "Sertifikasız",
  };
}

/** Form taslağını API girdisine çevirir. Fiyatı göremeyen rol, mevcut kaydın fiyatını göndermez. */
export function toCourseInput(draft: Omit<Egitim, "id" | "katilan" | "baslamaFull" | "bitisFull">, original?: AdminCourse): AdminCourseInput {
  const input: AdminCourseInput = {
    title: draft.adi,
    description: draft.aciklama,
    deliveryMode: draft.tur === "Online" ? "online" : "offline",
    quota: draft.kota,
    flexibleQuota: draft.esnekKota === "Esnek",
    status: draft.durum === "Aktif" ? "active" : "passive",
    startsOn: toIsoDate(draft.baslama),
    endsOn: toIsoDate(draft.bitis),
    siteUrl: draft.eiUrl,
    liveUrl: draft.canliUrl,
    imageUrl: draft.imgUrl,
    moduleTags: draft.moduller,
    accessMonths: draft.erisimZamani,
    certificate: draft.sertifika === "Sertifikalı",
  };
  if (!original || original.price) input.price = { amount: draft.ucret.toFixed(2), currency: "TRY" };
  return input;
}

export const toMusteri = (enrollee: CourseEnrollee): EgitimMusterisi => ({
  no: enrollee.id,
  kullanici: enrollee.name,
  siparisKodu: enrollee.purchaseCode,
  tarih: `${formatNumericDate(enrollee.registeredAt).replace(/\./g, "/")} ${formatTime(enrollee.registeredAt)}`,
  gsm: enrollee.phone,
  email: enrollee.email,
  durum: enrollee.statusLabel,
});

export const editorBasePath = (pathname: string) => pathname.startsWith("/editor") ? "/editor/egitim-talepleri/egitim-listesi"
  : pathname.startsWith("/asistan") ? "/asistan/yonetim/egitim-listesi" : "/admin/egitim-talepleri/egitim-listesi";
