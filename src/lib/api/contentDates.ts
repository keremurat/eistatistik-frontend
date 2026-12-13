// İçerik yönetimi ekranları için tarih dönüşümleri. API ISO 8601 gönderir (docs/api/README.md › Tarih); ekranlar ve
// DatePicker/TimePicker "GG.AA.YYYY" + "SS:DD" biçimiyle çalışır. Gösterim her zaman Europe/Istanbul saatiyle yapılır
// (sunucu ve tarayıcıda aynı çıktı).

const pad = (value: number) => String(value).padStart(2, "0");

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function istanbulParts(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const parts = Object.fromEntries(formatter.formatToParts(date).map(part => [part.type, part.value]));
  return { day: parts.day, month: parts.month, year: parts.year, hour: parts.hour, minute: parts.minute };
}

/** ISO zaman damgası → "GG.AA.YYYY SS:DD" (boşsa ""). */
export function stampFromIso(iso?: string | null) {
  const parts = iso ? istanbulParts(iso) : null;
  return parts ? `${parts.day}.${parts.month}.${parts.year} ${parts.hour}:${parts.minute}` : "";
}

/** ISO zaman damgası → "GG.AA.YYYY" (boşsa ""). */
export const dayFromIso = (iso?: string | null) => stampFromIso(iso).split(" ")[0];

/** ISO zaman damgası → "SS:DD" (boşsa ""). */
export const timeFromIso = (iso?: string | null) => stampFromIso(iso).split(" ")[1] ?? "";

/** "GG.AA.YYYY" + "SS:DD" → ISO (İstanbul, +03:00). Gün geçersizse null. */
export function isoFromStamp(day: string, time = "00:00"): string | null {
  const match = day.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (!match) return null;
  const [hour = "00", minute = "00"] = (time.trim() || "00:00").split(":");
  return `${match[3]}-${pad(Number(match[2]))}-${pad(Number(match[1]))}T${pad(Number(hour) || 0)}:${pad(Number(minute) || 0)}:00+03:00`;
}

/** "GG.AA.YYYY SS:DD" metni → ISO (demo tohum verisi için). */
export const isoFromStampText = (text: string) => { const [day, time] = text.split(" "); return isoFromStamp(day, time) ?? ""; };

/** Şu anın ISO karşılığı (İstanbul, +03:00). */
export function nowIso() {
  const parts = istanbulParts(new Date().toISOString());
  return parts ? `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:00+03:00` : new Date().toISOString();
}

/** Sadece gün: "YYYY-AA-GG" → "GG.AA.YYYY" (boşsa ""). */
export function dayFromIsoDay(isoDay?: string | null) {
  const match = isoDay?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : "";
}

/** Sadece gün: "GG.AA.YYYY" → "YYYY-AA-GG" (geçersizse ""). */
export function isoDayFromDay(day: string) {
  const match = day.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  return match ? `${match[3]}-${pad(Number(match[2]))}-${pad(Number(match[1]))}` : "";
}
