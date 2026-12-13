// Site içeriği (docs/api/site-content.md): landing hizmetleri ve SEO sayfaları, anasayfa ayarları, rehber adımları.
// Yönetim yetkisi `diger.dashboard`. Landing'in okuduğu herkese açık uçlar aynı dosyada belgelidir.

import { apiGet, apiPage, apiSend, demo, demoCollection, demoNotFound, demoPage, isDemoMode, type ListQuery, type Page } from "./client";
import { uploadContentFiles } from "./contentUploads";
import { homeSettingsSeed, landingServiceSeed } from "./demo/siteContent";

/* ── Landing hizmetleri ─────────────────────────────────────────────────────── */

export type LandingService = {
  id: number;
  position: number;
  title: string;
  /** `/hizmetler/<slug>`; oluşturulduktan sonra değişmez. */
  slug: string;
  /** Ana sayfa kartındaki kısa özet. */
  summary: string;
  body: string;
  /** Lucide ikon adı (ör. `bar-chart-2`). */
  icon: string;
  videoUrl: string;
  seoDescription: string;
  active: boolean;
};

export type LandingServiceInput = Omit<LandingService, "id">;

const services = demoCollection<LandingService>("landing_services", landingServiceSeed);
const byPosition = <T extends { position: number }>(items: T[]) => [...items].sort((a, b) => a.position - b.position);
const nextId = (items: { id: number }[]) => Math.max(0, ...items.map(item => item.id)) + 1;

export function listLandingServices(query: ListQuery & { active?: boolean } = {}): Promise<Page<LandingService>> {
  if (isDemoMode) return demo(demoPage(byPosition(services.all()).filter(item => query.active === undefined || item.active === query.active), query));
  return apiPage<LandingService>("/landing-services", { perPage: 100, ...query });
}

export const demoLandingServicesInitial = () => demoPage(byPosition(landingServiceSeed));

export function getLandingService(id: string | number): Promise<LandingService> {
  if (isDemoMode) {
    const item = services.find(id);
    return item ? demo(item) : Promise.reject(demoNotFound("Hizmet"));
  }
  return apiGet<LandingService>(`/landing-services/${encodeURIComponent(String(id))}`);
}

export const demoLandingServiceInitial = (id: string | number) => landingServiceSeed.find(item => String(item.id) === String(id));

export function createLandingService(input: LandingServiceInput): Promise<LandingService> {
  if (isDemoMode) return demo(services.create({ ...input, id: nextId(services.all()) }));
  return apiSend<LandingService>("POST", "/landing-services", input);
}

export function updateLandingService(id: number, input: Omit<LandingServiceInput, "slug">): Promise<LandingService> {
  if (isDemoMode) {
    const item = services.update(id, input);
    return item ? demo(item) : Promise.reject(demoNotFound("Hizmet"));
  }
  return apiSend<LandingService>("PATCH", `/landing-services/${id}`, input);
}

export function deleteLandingService(id: number): Promise<void> {
  if (isDemoMode) { services.remove(id); return demo(undefined); }
  return apiSend<void>("DELETE", `/landing-services/${id}`);
}

/** Başlıktan adres parçası üretir (önizleme; kalıcı slug'ı sunucu belirler ve benzersizleştirir). */
export function slugify(text: string) {
  const map: Record<string, string> = { ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u" };
  return text.toLocaleLowerCase("tr").replace(/[çğıİöşü]/g, (c) => map[c] ?? c).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

/* ── Anasayfa ayarları (tekil kaynak) ───────────────────────────────────────── */

export type HomeStep = { id: string; icon: string; title: string; description: string; videoUrl: string };
/** `price` serbest metindir (landing kartındaki ücret etiketi), sipariş tutarı değildir. */
export type HomeEducation = { id: string; title: string; format: string; duration: string; price: string; level: string; coverUrl: string; description: string };
export type HomeFaq = { id: string; question: string; answer: string };
export type HomeReview = { id: string; name: string; role: string; institution: string; quote: string; rating: string; avatarUrl: string };
export type HomeSettings = {
  hero: { badge: string; title: string; description: string; primaryText: string; primaryUrl: string; secondaryText: string; secondaryUrl: string };
  introVideoUrl: string;
  process: { title: string; intro: string; steps: HomeStep[] };
  educations: HomeEducation[];
  corporate: { title: string; description: string; benefits: string; buttonText: string; email: string };
  contact: { email: string; phone: string; address: string; instagram: string; linkedin: string; x: string; facebook: string; googleReview: string };
  visibility: { services: boolean; blog: boolean; faq: boolean; reviews: boolean };
  faqs: HomeFaq[];
  videos: string[];
  reviews: HomeReview[];
};

const homeStore = demoCollection<HomeSettings & { id: string }>("home_settings", [{ ...homeSettingsSeed, id: "home" }]);
function stripId(stored: HomeSettings & { id: string }): HomeSettings {
  const settings: Partial<HomeSettings & { id: string }> = { ...homeSettingsSeed, ...stored };
  delete settings.id;
  return settings as HomeSettings;
}

export function getHomeSettings(): Promise<HomeSettings> {
  if (isDemoMode) {
    const item = homeStore.find("home");
    return demo(item ? stripId(item) : homeSettingsSeed);
  }
  return apiGet<HomeSettings>("/home-settings");
}

export const demoHomeSettingsInitial = () => homeSettingsSeed;

export function updateHomeSettings(settings: HomeSettings): Promise<HomeSettings> {
  if (isDemoMode) { homeStore.replace([{ ...settings, id: "home" }]); return demo(settings); }
  return apiSend<HomeSettings>("PUT", "/home-settings", settings);
}

/* ── Rehber adımları ────────────────────────────────────────────────────────── */

export type GuideStepType = "tour" | "modal";
export type GuideDirection = "bottom" | "top" | "left" | "right";
export type GuideImage = { name: string; url: string };

export type GuideStep = {
  id: number;
  title: string;
  /** Markdown gövde. */
  content: string;
  /** Virgülle ayrılmış hizmet kodları; boşsa tüm hizmetler. */
  serviceCodes: string;
  /** Hedef CSS seçicisi (tur adımı). */
  target: string;
  type: GuideStepType;
  direction: GuideDirection;
  position: number;
  active: boolean;
  images: GuideImage[];
};

export type GuideStepInput = Omit<GuideStep, "id">;

const guideSteps = demoCollection<GuideStep>("guide_steps", []);

export function listGuideSteps(query: ListQuery & { active?: boolean } = {}): Promise<Page<GuideStep>> {
  if (isDemoMode) return demo(demoPage(byPosition(guideSteps.all()).filter(item => query.active === undefined || item.active === query.active), query));
  return apiPage<GuideStep>("/guide-steps", { perPage: 100, ...query });
}

export const demoGuideStepsInitial = () => demoPage<GuideStep>([]);

export function getGuideStep(id: string | number): Promise<GuideStep> {
  if (isDemoMode) {
    const item = guideSteps.find(id);
    return item ? demo(item) : Promise.reject(demoNotFound("Rehber adımı"));
  }
  return apiGet<GuideStep>(`/guide-steps/${encodeURIComponent(String(id))}`);
}

/** Tohum boş olduğundan demo ilk boyamada kayıt yoktur (yükleniyor gösterilir). */
export const demoGuideStepInitial = (): GuideStep | undefined => undefined;

export function createGuideStep(input: GuideStepInput): Promise<GuideStep> {
  if (isDemoMode) {
    const item = { ...input, id: nextId(guideSteps.all()) };
    guideSteps.replace([...guideSteps.all(), item]);
    return demo(item);
  }
  return apiSend<GuideStep>("POST", "/guide-steps", input);
}

export function updateGuideStep(id: number, input: GuideStepInput): Promise<GuideStep> {
  if (isDemoMode) {
    const item = guideSteps.update(id, input);
    return item ? demo(item) : Promise.reject(demoNotFound("Rehber adımı"));
  }
  return apiSend<GuideStep>("PATCH", `/guide-steps/${id}`, input);
}

export function deleteGuideStep(id: number): Promise<void> {
  if (isDemoMode) { guideSteps.remove(id); return demo(undefined); }
  return apiSend<void>("DELETE", `/guide-steps/${id}`);
}

/** Rehber görsellerini yükler (PNG/JPEG/WEBP). Demo modda yalnız dosya adı tutulur. */
export async function uploadGuideImages(files: File[]): Promise<GuideImage[]> {
  const uploaded = await uploadContentFiles("/guide-steps/uploads", files);
  return uploaded.map(file => ({ name: file.name, url: file.url }));
}
