// Demo takvim verisi (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/calendar.md).
import type { AccountRole } from "../auth";
import type { CalendarEvent, CalendarEventType } from "../calendar";
import type { Person } from "../meetings";

/** Personel takvimindeki kişi filtresi (adlar büyük harfle saklanır; ekranda `kisiAdi()` ile gösterilir). */
export const demoCalendarAssignees: Person[] = [
  { id: 101, name: "eistatistik ANALİZÖR" },
  { id: 102, name: "KEREM MURAT" },
  { id: 103, name: "MEHMET MEŞE" },
  { id: 104, name: "KAAN KARAKAYA" },
  { id: 105, name: "YASİN YILDIRIM" },
  { id: 106, name: "SÜMEYYE İNAN" },
  { id: 107, name: "RABİA AKTAŞ" },
  { id: 108, name: "ESRA ÖZTÜRK" },
  { id: 109, name: "eistatistik Genel Analizör" },
  { id: 110, name: "E YÖNETİM" },
  { id: 111, name: "ALİİHSAN ŞÜKÜR" },
  { id: 112, name: "FATİH AKAR" },
  { id: 113, name: "NACİ YILMAZ" },
];
const byName = (name: string) => demoCalendarAssignees.find(person => person.name === name) ?? { id: 0, name };

/** Analizör (Naci Yılmaz) programı: görüşme, teslim ve işler. İş → kalemler, görüşme → randevu, teslim → teslimat bölümü. */
const NACI: Person = { id: 7, name: "Naci Yılmaz" };
const analystSection: Record<CalendarEventType, string> = { task: "items", meeting: "appointments", delivery: "delivery" };
const a = (id: number, at: string, title: string, subtitle: string, type: CalendarEventType, orderCode: string): CalendarEvent =>
  ({ id, type, startsAt: `${at}:00+03:00`, title, subtitle, orderCode, additional: false, assignee: NACI, target: { kind: "order", code: orderCode, section: analystSection[type] } });

const analystEvents: CalendarEvent[] = [
  a(1, "2026-08-03T09:30", "Veri seti kontrolü", "SA260803014 · Kerem Murat", "task", "SA260803014"),
  a(2, "2026-08-03T14:30", "Analiz öncesi görüşme", "Kerem Murat · Google Meet", "meeting", "SA260803014"),
  a(3, "2026-08-03T17:00", "Analiz raporu teslimi", "SA260803014", "delivery", "SA260803014"),
  a(11, "2026-08-03T16:00", "Müşteri dosyasını incele", "EA260729004 · Ada Duman", "task", "EA260729004"),
  a(4, "2026-08-05T17:00", "Regresyon raporu teslimi", "SA260801009 · Barış Ünal", "delivery", "SA260801009"),
  a(5, "2026-08-07T11:00", "Ek analiz değerlendirmesi", "Barış Ünal · Google Meet", "meeting", "SA260801009"),
  a(6, "2026-08-10T10:00", "Sonuç tablolarını kontrol et", "SA260801009", "task", "SA260801009"),
  a(7, "2026-08-12T15:30", "Yöntem ve kapsam görüşmesi", "Ada Duman · Google Meet", "meeting", "SA260803014"),
  a(8, "2026-08-14T16:00", "Ek analiz teslimi", "EA260729004", "delivery", "EA260729004"),
  a(9, "2026-08-18T10:00", "Power analizi sonuç sunumu", "Sena Lale · Google Meet", "meeting", "PA260802006"),
  a(10, "2026-08-21T17:30", "Power analizi teslimi", "PA260802006", "delivery", "PA260802006"),
  a(12, "2026-07-31T13:00", "Analiz sonuçları görüşmesi", "Hande Saygın · Google Meet", "meeting", "SA260728002"),
  a(13, "2026-09-02T11:00", "Tez savunması hazırlık görüşmesi", "Kerem Murat · Google Meet", "meeting", "SA260803014"),
];

/** Personel (yönetici / editör / asistan) takvimi: analiz teslimleri ve görüşmeler. Görüşme → randevu, teslim → genel bakış. */
const s = (id: number, at: string, orderCode: string, additional: boolean, type: "delivery" | "meeting", assignee: string): CalendarEvent =>
  ({ id, type, startsAt: `${at}:00+03:00`, title: orderCode, orderCode, additional, assignee: byName(assignee), target: { kind: "order", code: orderCode, section: type === "meeting" ? "appointments" : "overview" } });

const staffEvents: CalendarEvent[] = [
  s(1, "2026-07-27T16:51", "SA260716006", false, "delivery", "NACİ YILMAZ"),
  s(2, "2026-07-31T09:00", "SA260711005", true, "delivery", "SÜMEYYE İNAN"),
  s(3, "2026-08-03T09:00", "SA260725002", true, "delivery", "MEHMET MEŞE"),
  s(4, "2026-08-03T09:00", "SA260729013", true, "delivery", "NACİ YILMAZ"),
  s(5, "2026-08-03T09:43", "SA260730002", true, "delivery", "KEREM MURAT"),
  s(6, "2026-08-03T10:24", "SA260617010", false, "delivery", "ALİİHSAN ŞÜKÜR"),
  s(7, "2026-08-03T11:45", "SA260721006", false, "delivery", "SÜMEYYE İNAN"),
  s(8, "2026-08-03T13:37", "SA260722004", false, "delivery", "eistatistik ANALİZÖR"),
  s(9, "2026-08-03T15:03", "SA260727022", false, "delivery", "FATİH AKAR"),
  s(10, "2026-08-03T16:21", "SA260713005", false, "delivery", "ESRA ÖZTÜRK"),
  s(11, "2026-08-03T16:43", "SA260713020", false, "delivery", "RABİA AKTAŞ"),
  s(12, "2026-08-04T09:00", "SA260728012", false, "delivery", "NACİ YILMAZ"),
  s(13, "2026-08-04T10:47", "SA260731002", false, "delivery", "KEREM MURAT"),
  s(14, "2026-08-04T11:17", "SA260723009", false, "delivery", "MEHMET MEŞE"),
  s(15, "2026-08-04T11:25", "SA260723020", false, "delivery", "SÜMEYYE İNAN"),
  s(16, "2026-08-04T11:53", "SA260723003", false, "delivery", "eistatistik ANALİZÖR"),
  s(17, "2026-08-05T09:00", "SA260716018", true, "delivery", "ALİİHSAN ŞÜKÜR"),
  s(18, "2026-08-05T10:47", "SA260723011", false, "delivery", "FATİH AKAR"),
  s(19, "2026-08-05T10:50", "PA260727004", false, "meeting", "ESRA ÖZTÜRK"),
  s(20, "2026-08-05T12:11", "SA260729009", false, "delivery", "KEREM MURAT"),
  s(21, "2026-08-05T13:23", "SA260724005", false, "delivery", "NACİ YILMAZ"),
  s(22, "2026-08-05T14:13", "SA260730003", false, "delivery", "MEHMET MEŞE"),
  s(23, "2026-08-05T15:10", "SA260725003", false, "delivery", "SÜMEYYE İNAN"),
  s(24, "2026-08-06T09:00", "SA260708004", false, "delivery", "eistatistik ANALİZÖR"),
  s(25, "2026-08-06T09:00", "SA260724001", false, "delivery", "RABİA AKTAŞ"),
  s(26, "2026-08-06T09:00", "SA260730007", false, "delivery", "ALİİHSAN ŞÜKÜR"),
  s(27, "2026-08-06T09:00", "SA260731015", false, "delivery", "KEREM MURAT"),
  s(28, "2026-08-06T09:00", "SA260801002", true, "delivery", "FATİH AKAR"),
  s(29, "2026-08-06T11:03", "SA260728003", false, "delivery", "NACİ YILMAZ"),
  s(30, "2026-08-06T11:27", "SA260727017", false, "delivery", "MEHMET MEŞE"),
  s(31, "2026-08-06T11:39", "SA260612011", false, "delivery", "SÜMEYYE İNAN"),
  s(32, "2026-08-06T14:37", "PA260731006", false, "meeting", "ESRA ÖZTÜRK"),
  s(33, "2026-08-07T09:00", "SA260624016", false, "delivery", "eistatistik ANALİZÖR"),
  s(34, "2026-08-07T09:00", "SA260725014", false, "delivery", "KEREM MURAT"),
  s(35, "2026-08-07T11:38", "SA260801005", false, "delivery", "RABİA AKTAŞ"),
  s(36, "2026-08-07T12:04", "SA260729003", false, "delivery", "ALİİHSAN ŞÜKÜR"),
  s(37, "2026-08-07T12:19", "SA260718006", false, "delivery", "NACİ YILMAZ"),
  s(38, "2026-08-07T15:54", "SA260719004", false, "delivery", "MEHMET MEŞE"),
  s(39, "2026-08-07T16:58", "SA260720012", false, "delivery", "SÜMEYYE İNAN"),
  s(40, "2026-08-10T09:00", "SA260716021", true, "delivery", "KEREM MURAT"),
  s(41, "2026-08-10T14:20", "SA260730004", false, "delivery", "MEHMET MEŞE"),
  s(42, "2026-08-11T09:00", "SA260730008", true, "delivery", "NACİ YILMAZ"),
  s(43, "2026-08-11T09:00", "SA260731011", true, "delivery", "SÜMEYYE İNAN"),
  s(44, "2026-08-11T09:00", "SA260731013", true, "delivery", "eistatistik ANALİZÖR"),
  s(45, "2026-08-11T09:00", "SA260731014", true, "delivery", "KEREM MURAT"),
  s(46, "2026-08-11T09:00", "SA260802003", true, "delivery", "RABİA AKTAŞ"),
  s(47, "2026-08-11T09:47", "SA260803004", true, "delivery", "ALİİHSAN ŞÜKÜR"),
  s(48, "2026-08-11T11:18", "PA260723005", false, "meeting", "ESRA ÖZTÜRK"),
  s(49, "2026-08-11T13:37", "SA260722003", false, "delivery", "FATİH AKAR"),
  s(50, "2026-08-11T15:54", "SA260731003", false, "delivery", "MEHMET MEŞE"),
  s(51, "2026-08-11T16:43", "SA260721013", false, "delivery", "NACİ YILMAZ"),
  s(52, "2026-08-12T09:00", "SA260731011", true, "delivery", "SÜMEYYE İNAN"),
  s(53, "2026-08-12T12:11", "PA260724006", false, "meeting", "ESRA ÖZTÜRK"),
  s(54, "2026-08-13T09:00", "SA260724003", false, "delivery", "KEREM MURAT"),
  s(55, "2026-08-13T09:00", "SA260724008", false, "delivery", "MEHMET MEŞE"),
  s(56, "2026-08-13T09:00", "SA260724013", false, "delivery", "NACİ YILMAZ"),
  s(57, "2026-08-17T09:00", "SA260810001", false, "delivery", "SÜMEYYE İNAN"),
  s(58, "2026-08-17T10:30", "SA260810002", true, "delivery", "KEREM MURAT"),
  s(59, "2026-08-17T13:15", "PA260810003", false, "meeting", "ESRA ÖZTÜRK"),
  s(60, "2026-08-18T09:00", "SA260811001", false, "delivery", "NACİ YILMAZ"),
  s(61, "2026-08-18T11:00", "SA260811004", false, "delivery", "MEHMET MEŞE"),
  s(62, "2026-08-18T14:00", "PA260811002", false, "meeting", "ESRA ÖZTÜRK"),
  s(63, "2026-08-19T09:00", "SA260812003", true, "delivery", "ALİİHSAN ŞÜKÜR"),
  s(64, "2026-08-19T11:30", "SA260812005", false, "delivery", "FATİH AKAR"),
  s(65, "2026-08-20T10:15", "SA260813004", false, "delivery", "RABİA AKTAŞ"),
  s(66, "2026-08-20T13:00", "SA260813007", true, "delivery", "eistatistik ANALİZÖR"),
  s(67, "2026-08-21T09:00", "SA260814005", false, "delivery", "KEREM MURAT"),
  s(68, "2026-08-21T14:30", "SA260814008", false, "delivery", "SÜMEYYE İNAN"),
  s(69, "2026-08-24T09:00", "SA260817001", false, "delivery", "NACİ YILMAZ"),
  s(70, "2026-08-24T11:30", "SA260817002", true, "delivery", "FATİH AKAR"),
  s(71, "2026-08-24T15:00", "PA260817006", false, "meeting", "ESRA ÖZTÜRK"),
  s(72, "2026-08-25T09:00", "SA260818003", false, "delivery", "MEHMET MEŞE"),
  s(73, "2026-08-25T11:00", "SA260818006", false, "delivery", "ALİİHSAN ŞÜKÜR"),
  s(74, "2026-08-26T10:00", "SA260819004", false, "delivery", "KEREM MURAT"),
  s(75, "2026-08-26T14:00", "SA260819007", true, "delivery", "RABİA AKTAŞ"),
  s(76, "2026-08-27T09:00", "SA260820005", false, "delivery", "NACİ YILMAZ"),
  s(77, "2026-08-27T13:45", "PA260820008", false, "meeting", "ESRA ÖZTÜRK"),
  s(78, "2026-08-28T09:00", "SA260821002", false, "delivery", "eistatistik ANALİZÖR"),
  s(79, "2026-08-28T14:30", "SA260821006", true, "delivery", "MEHMET MEŞE"),
  s(80, "2026-08-31T09:00", "SA260824001", false, "delivery", "ALİİHSAN ŞÜKÜR"),
  s(81, "2026-08-31T11:30", "SA260824004", false, "delivery", "FATİH AKAR"),
  s(82, "2026-09-01T09:00", "SA260825001", false, "delivery", "KEREM MURAT"),
  s(83, "2026-09-02T10:00", "SA260826003", true, "delivery", "NACİ YILMAZ"),
];

export function demoCalendarEventsFor(viewer: AccountRole): CalendarEvent[] {
  return viewer === "analizor" ? analystEvents : viewer === "musteri" ? [] : staffEvents;
}
