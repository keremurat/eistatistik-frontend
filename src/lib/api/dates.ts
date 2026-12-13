// Tarih yardımcıları (docs/api/README.md › Tarih). API ISO 8601 tarih gönderir; ekranlar gün/saat ve göreli zamanı
// Türkiye saatiyle gösterir. Demo modda her rol ekranının sabit bir "şimdi"si vardır (design.md › Demo verisi);
// gerçek modda tarayıcının saati kullanılır.

import { isDemoMode } from "./client";
import type { AccountRole } from "./auth";

export const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
export const MONTHS_SHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
export const WEEKDAYS_LONG = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

const partsFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** ISO zaman damgasını Türkiye saatine göre gün (`YYYY-MM-DD`) ve saat (`HH:MM`) olarak böler. */
export function localParts(iso: string): { date: string; time: string } {
  const parts = Object.fromEntries(partsFormat.formatToParts(new Date(iso)).map(part => [part.type, part.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

const dayParts = (date: string) => { const [year, month, day] = date.split("-").map(Number); return { year, month: month - 1, day }; };

/** "Cuma, 24 Temmuz 2026" */
export function longDayLabel(date: string) {
  const { year, month, day } = dayParts(date);
  return `${WEEKDAYS_LONG[new Date(year, month, day).getDay()]}, ${day} ${MONTHS[month]} ${year}`;
}

/** "24 Tem" */
export function shortDayLabel(date: string) {
  const { month, day } = dayParts(date);
  return `${day} ${MONTHS_SHORT[month]}`;
}

/** Göreli zaman: "18 dakika önce", "1 saat önce", "Dün", "22 Temmuz". */
export function relativeTime(iso: string, now: string) {
  const minutes = Math.floor((Date.parse(now) - Date.parse(iso)) / 60000);
  if (minutes < 1) return "Az önce";
  if (minutes < 60) return `${minutes} dakika önce`;
  const at = localParts(iso).date;
  const today = localParts(now).date;
  if (at === today) return `${Math.floor(minutes / 60)} saat önce`;
  const { year, month, day } = dayParts(today);
  const yesterday = new Date(Date.UTC(year, month, day - 1)).toISOString().slice(0, 10);
  if (at === yesterday) return "Dün";
  const parts = dayParts(at);
  return `${parts.day} ${MONTHS[parts.month]}`;
}

/** Demo saatleri: anasayfa/bildirim ekranları ve görüşme/takvim ekranları (design.md › Demo verisi). */
const DEMO_NOW: Record<"home" | "schedule", Record<AccountRole, string>> = {
  home: {
    musteri: "2026-07-24T09:36:00+03:00",
    analizor: "2026-08-03T10:00:00+03:00",
    asistan: "2026-08-07T10:00:00+03:00",
    editor: "2026-08-07T10:00:00+03:00",
    admin: "2026-07-31T10:00:00+03:00",
  },
  schedule: {
    musteri: "2026-07-24T09:36:00+03:00",
    analizor: "2026-08-03T10:00:00+03:00",
    asistan: "2026-08-03T10:00:00+03:00",
    editor: "2026-08-03T10:00:00+03:00",
    admin: "2026-08-03T10:00:00+03:00",
  },
};

/** Ekranın "şimdi"si (ISO). Gerçek modda tarayıcı saati. */
export function nowFor(role: AccountRole, context: "home" | "schedule" = "schedule") {
  return isDemoMode ? DEMO_NOW[context][role] : new Date().toISOString();
}

/** Ekranın "bugün"ü (`YYYY-MM-DD`, Türkiye saati). */
export const todayFor = (role: AccountRole, context: "home" | "schedule" = "schedule") => localParts(nowFor(role, context)).date;
