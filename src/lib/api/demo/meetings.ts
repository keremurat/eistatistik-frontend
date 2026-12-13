// Demo görüşme verisi (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/meetings.md).
import type { AccountRole } from "../auth";
import type { Meeting } from "../meetings";

const p = (id: number, name: string) => ({ id, name });
const NACI = p(7, "Naci Yılmaz");
const KEREM = p(12, "Kerem Murat");

const m = (id: number, startsAt: string, durationMinutes: number, title: string, orderCode: string, customer: Meeting["customer"], analyst: Meeting["analyst"], note: string, status: Meeting["status"] = "scheduled"): Meeting =>
  ({ id, title, note, startsAt: `${startsAt}:00+03:00`, durationMinutes, status, channel: "google_meet", joinUrl: "https://meet.google.com/", orderCode, customer, analyst });

/** Müşteri (Kerem Murat) — bugün 24 Temmuz. */
const customerMeetings: Meeting[] = [
  m(1, "2026-07-24T14:30", 45, "Ek analiz değerlendirmesi", "SA260723002", KEREM, NACI, "Ek analiz kapsamı ve tez bulgularının yorumu görüşülecek."),
  m(2, "2026-07-28T11:00", 30, "Ara sonuç görüşmesi", "SA260721001", KEREM, NACI, "Regresyon modelinin ilk sonuçları birlikte değerlendirilecek."),
  m(3, "2026-07-31T15:30", 30, "Teklif ve kapsam görüşmesi", "DS260723008", KEREM, p(9, "Ece Güner"), "Güç analizi danışmanlığının kapsamı ve ücret teklifi netleştirilecek."),
  m(4, "2026-07-20T13:00", 40, "Analiz öncesi görüşme", "SA260721001", KEREM, NACI, "Görüşme tamamlandı; toplantı notları siparişinize eklendi.", "completed"),
];

/** Analizör (Naci Yılmaz) — bugün 3 Ağustos. */
const analystMeetings: Meeting[] = [
  m(11, "2026-08-03T14:30", 45, "Analiz öncesi değerlendirme", "SA260803014", KEREM, NACI, "Veri seti, araştırma soruları ve analiz planı görüşülecek."),
  m(12, "2026-08-07T11:00", 30, "Ek analiz değerlendirmesi", "EA260729004", p(21, "Barış Ünal"), NACI, "Ek analiz kapsamı ve teslim planı netleştirilecek."),
  m(13, "2026-08-12T15:30", 45, "Yöntem ve kapsam görüşmesi", "SA260801009", p(22, "Ada Duman"), NACI, "Regresyon modeli ve raporlama kapsamı değerlendirilecek."),
  m(14, "2026-08-18T10:00", 30, "Sonuç sunumu", "PA260802006", p(23, "Sena Lale"), NACI, "Power analizi sonuçları müşteriye sunulacak."),
  m(15, "2026-07-31T13:00", 40, "Analiz sonuçları görüşmesi", "SA260728002", p(24, "Hande Saygın"), NACI, "Görüşme tamamlandı ve toplantı notları siparişe eklendi.", "completed"),
];

/** Personel (yönetici / editör / asistan) — bütün görüşmeler, bugün 3 Ağustos. */
const staffMeetings: Meeting[] = [
  m(21, "2026-08-03T11:00", 30, "Analiz öncesi değerlendirme", "PA260731006", p(9, "Ece Güner"), p(8, "Yasin Yıldırım"), "Örneklem ve hipotezler gözden geçirilecek."),
  m(22, "2026-08-03T14:30", 45, "Ek analiz değerlendirmesi", "SA260723002", KEREM, NACI, "Ek analiz kapsamı ve tez bulgularının yorumu."),
  m(23, "2026-08-05T10:50", 30, "Power analizi kapsam görüşmesi", "PA260727004", p(25, "Sina Saygılı"), p(10, "Esra Öztürk"), "Etki büyüklüğü ve örneklem hesabı konuşulacak."),
  m(24, "2026-08-07T11:00", 30, "Ek analiz değerlendirmesi", "EA260729004", p(21, "Barış Ünal"), NACI, "Ek analiz kapsamı ve teslim planı netleştirilecek."),
  m(25, "2026-08-12T12:11", 45, "Yöntem ve kapsam görüşmesi", "PA260724006", p(22, "Ada Duman"), p(10, "Esra Öztürk"), "Regresyon modeli ve raporlama kapsamı."),
  m(26, "2026-08-18T14:00", 30, "Sonuç sunumu", "PA260811002", p(23, "Sena Lale"), p(10, "Esra Öztürk"), "Power analizi sonuçları müşteriye sunulacak."),
  m(27, "2026-07-31T13:00", 40, "Analiz sonuçları görüşmesi", "SA260728002", p(24, "Hande Saygın"), NACI, "Görüşme tamamlandı; notlar siparişe eklendi.", "completed"),
];

export function demoMeetingsFor(viewer: AccountRole): Meeting[] {
  if (viewer === "musteri") return customerMeetings;
  if (viewer === "analizor") return analystMeetings;
  return staffMeetings;
}
