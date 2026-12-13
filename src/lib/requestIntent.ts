// "Talep oluştur" → kayıt → e-posta doğrulama → giriş → talep formu akışı.
// Yalnızca bu dosyadaki sabit hizmet anahtarları kabul edilir; adres parametresinden gelen değer
// hiçbir zaman doğrudan yönlendirme adresi olarak kullanılmaz (açık yönlendirme açığı oluşmaz).

/** Talep formunun (`/yeni-analiz-talebi?service=`) tanıdığı hizmetler. */
export const requestServices = {
  "statistical-analysis": "İstatistiksel veri analizi",
  "power-analysis": "Power ve örneklem analizi",
  mentoring: "Online mentörlük",
  "graphical-abstract": "Graphical abstract",
  "proforma-invoice": "Proforma fatura",
  "academic-mobile-app": "Akademik mobil uygulama",
} as const;

export type RequestServiceId = keyof typeof requestServices;

/** Landing hizmet sayfası adresinden talep formundaki hizmete eşleme. */
export const requestServiceForLanding: Record<string, RequestServiceId | undefined> = {
  "istatistiksel-analiz": "statistical-analysis",
  "power-analizi": "power-analysis",
  danismanlik: "mentoring",
  "graphical-abstract": "graphical-abstract",
  proforma: "proforma-invoice",
  "akademik-mobil-uygulama": "academic-mobile-app",
};

const GENERAL = "genel";
const STORAGE_KEY = "eistatistik_request_intent";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // e-posta doğrulaması birkaç gün sürebilir

const isServiceId = (value: string): value is RequestServiceId => Object.prototype.hasOwnProperty.call(requestServices, value);

/** "Talep oluştur" bağlantısı: kayıt sekmesini açar ve talebi taşır. */
export function requestSignupHref(service?: RequestServiceId) {
  return `/giris?mod=kayit&talep=${service ?? GENERAL}`;
}

export type RequestIntent = { path: string; serviceTitle: string | null };

/** `talep` parametresini doğrular; tanınmayan değerde `null` döner. */
export function parseRequestIntent(raw: string | string[] | undefined): RequestIntent | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return null;
  if (value === GENERAL) return { path: "/hizmetler", serviceTitle: null };
  if (isServiceId(value)) return { path: `/yeni-analiz-talebi?service=${value}`, serviceTitle: requestServices[value] };
  return null;
}

/** Kayıt sonrası e-posta doğrulanıp giriş yapılana kadar talebi saklar. */
export function rememberRequestIntent(raw: string) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ value: raw, at: Date.now() }));
  } catch { /* depolama kapalıysa akış ana sayfayla devam eder */ }
}

/** Saklanan talebi bir kez okur ve siler; süresi geçmişse yok sayar. */
export function takeRequestIntent(): RequestIntent | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
    if (!stored) return null;
    const { value, at } = JSON.parse(stored) as { value?: string; at?: number };
    if (typeof value !== "string" || typeof at !== "number" || Date.now() - at > MAX_AGE_MS) return null;
    return parseRequestIntent(value);
  } catch {
    return null;
  }
}
