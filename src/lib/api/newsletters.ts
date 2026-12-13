// Bültenler, bülten içerikleri ve bülten önizlemesi (docs/api/newsletters.md). Yönetim yetkisi `diger.dashboard`.
// Kapak görseli bir URL'dir (`POST /newsletters/uploads`); içerik dosyası `{ name, url }` (`POST /newsletter-contents/uploads`).

import { apiGet, apiPage, apiSend, demo, demoCollection, demoNotFound, demoPage, isDemoMode, type ListQuery, type Page } from "./client";
import { uploadContentDocument, uploadContentImage, type ContentFile } from "./contentUploads";
import { newsletterContentSeed, newsletterSeed } from "./demo/newsletters";

export type Newsletter = {
  id: number;
  title: string;
  description: string;
  publishAt: string | null;
  published: boolean;
  coverUrl: string | null;
  /** Bültene bağlı içerik sayısı (sunucu hesaplar). */
  contentCount: number;
};

export type NewsletterContentKind = "video" | "file" | "text";

export type NewsletterContent = {
  id: number;
  newsletterId: number | null;
  /** Bağlı bültenin özeti (sunucu ekler). */
  newsletter: { id: number; title: string } | null;
  title: string;
  description: string;
  kind: NewsletterContentKind;
  publishAt: string | null;
  youtubeUrl: string;
  file: ContentFile | null;
  /** Önizleme ızgarasında kolon genişliği. */
  width: "normal" | "full";
  published: boolean;
};

export type NewsletterInput = Omit<Newsletter, "id" | "contentCount">;
export type NewsletterContentInput = Omit<NewsletterContent, "id" | "newsletter">;
export type NewsletterListQuery = ListQuery & { published?: boolean };
export type NewsletterContentListQuery = ListQuery & { newsletterId?: number; published?: boolean };
export type NewsletterPreview = { newsletter: Newsletter; contents: NewsletterContent[] };

/* ── Demo deposu ───────────────────────────────────────────────────────────── */

type StoredNewsletter = Omit<Newsletter, "contentCount">;
type StoredContent = Omit<NewsletterContent, "newsletter">;
const newsletters = demoCollection<StoredNewsletter>("newsletters", newsletterSeed);
const contents = demoCollection<StoredContent>("newsletter_contents", newsletterContentSeed);

function withCounts(items: StoredNewsletter[], all: StoredContent[]): Newsletter[] {
  return items.map(item => ({ ...item, contentCount: all.filter(content => content.newsletterId === item.id).length }));
}
function withNewsletter(items: StoredContent[], all: StoredNewsletter[]): NewsletterContent[] {
  return items.map(item => {
    const parent = all.find(entry => entry.id === item.newsletterId);
    return { ...item, newsletter: parent ? { id: parent.id, title: parent.title } : null };
  });
}
function filterNewsletters(items: Newsletter[], query: NewsletterListQuery) {
  return query.published === undefined ? items : items.filter(item => item.published === query.published);
}
function filterContents(items: NewsletterContent[], query: NewsletterContentListQuery) {
  return items.filter(item => (query.newsletterId === undefined || item.newsletterId === query.newsletterId) && (query.published === undefined || item.published === query.published));
}
const nextId = (items: { id: number }[]) => Math.max(0, ...items.map(item => item.id)) + 1;

/* ── Bültenler ─────────────────────────────────────────────────────────────── */

export function listNewsletters(query: NewsletterListQuery = {}): Promise<Page<Newsletter>> {
  if (isDemoMode) return demo(demoPage(filterNewsletters(withCounts(newsletters.all(), contents.all()), query), query));
  return apiPage<Newsletter>("/newsletters", { perPage: 100, ...query });
}

/** Demo ilk boyama: yalnız tohum veri (hydration uyumlu). */
export const demoNewslettersInitial = (query: NewsletterListQuery = {}) => demoPage(filterNewsletters(withCounts(newsletterSeed, newsletterContentSeed), query), query);

export function getNewsletter(id: string | number): Promise<Newsletter> {
  if (isDemoMode) {
    const item = withCounts(newsletters.all(), contents.all()).find(entry => String(entry.id) === String(id));
    return item ? demo(item) : Promise.reject(demoNotFound("Bülten"));
  }
  return apiGet<Newsletter>(`/newsletters/${encodeURIComponent(String(id))}`);
}

export const demoNewsletterInitial = (id: string | number) => withCounts(newsletterSeed, newsletterContentSeed).find(entry => String(entry.id) === String(id));

export function createNewsletter(input: NewsletterInput): Promise<Newsletter> {
  if (isDemoMode) return demo({ ...newsletters.create({ ...input, id: nextId(newsletters.all()) }), contentCount: 0 });
  return apiSend<Newsletter>("POST", "/newsletters", input);
}

export function updateNewsletter(id: number, input: NewsletterInput): Promise<Newsletter> {
  if (isDemoMode) {
    const item = newsletters.update(id, input);
    return item ? demo(withCounts([item], contents.all())[0]) : Promise.reject(demoNotFound("Bülten"));
  }
  return apiSend<Newsletter>("PATCH", `/newsletters/${id}`, input);
}

export function deleteNewsletter(id: number): Promise<void> {
  if (isDemoMode) { newsletters.remove(id); return demo(undefined); }
  return apiSend<void>("DELETE", `/newsletters/${id}`);
}

export const uploadNewsletterCover = (file: File) => uploadContentImage("/newsletters/uploads", file);

/** Yayındaki bülten ve yalnız yayındaki içerikleri (müşterinin göreceği hâli). */
export function getNewsletterPreview(id: string | number): Promise<NewsletterPreview> {
  if (isDemoMode) {
    const newsletter = withCounts(newsletters.all(), contents.all()).find(entry => String(entry.id) === String(id));
    if (!newsletter) return Promise.reject(demoNotFound("Bülten"));
    return demo({ newsletter, contents: filterContents(withNewsletter(contents.all(), newsletters.all()), { newsletterId: newsletter.id, published: true }) });
  }
  return apiGet<NewsletterPreview>(`/newsletters/${encodeURIComponent(String(id))}/preview`);
}

export function demoNewsletterPreviewInitial(id: string | number): NewsletterPreview | undefined {
  const newsletter = demoNewsletterInitial(id);
  return newsletter ? { newsletter, contents: filterContents(withNewsletter(newsletterContentSeed, newsletterSeed), { newsletterId: newsletter.id, published: true }) } : undefined;
}

/* ── Bülten içerikleri ─────────────────────────────────────────────────────── */

export function listNewsletterContents(query: NewsletterContentListQuery = {}): Promise<Page<NewsletterContent>> {
  if (isDemoMode) return demo(demoPage(filterContents(withNewsletter(contents.all(), newsletters.all()), query), query));
  return apiPage<NewsletterContent>("/newsletter-contents", { perPage: 100, ...query });
}

export const demoNewsletterContentsInitial = (query: NewsletterContentListQuery = {}) => demoPage(filterContents(withNewsletter(newsletterContentSeed, newsletterSeed), query), query);

export function getNewsletterContent(id: string | number): Promise<NewsletterContent> {
  if (isDemoMode) {
    const item = withNewsletter(contents.all(), newsletters.all()).find(entry => String(entry.id) === String(id));
    return item ? demo(item) : Promise.reject(demoNotFound("İçerik"));
  }
  return apiGet<NewsletterContent>(`/newsletter-contents/${encodeURIComponent(String(id))}`);
}

export const demoNewsletterContentInitial = (id: string | number) => withNewsletter(newsletterContentSeed, newsletterSeed).find(entry => String(entry.id) === String(id));

export function createNewsletterContent(input: NewsletterContentInput): Promise<NewsletterContent> {
  if (isDemoMode) return demo(withNewsletter([contents.create({ ...input, id: nextId(contents.all()) })], newsletters.all())[0]);
  return apiSend<NewsletterContent>("POST", "/newsletter-contents", input);
}

export function updateNewsletterContent(id: number, input: NewsletterContentInput): Promise<NewsletterContent> {
  if (isDemoMode) {
    const item = contents.update(id, input);
    return item ? demo(withNewsletter([item], newsletters.all())[0]) : Promise.reject(demoNotFound("İçerik"));
  }
  return apiSend<NewsletterContent>("PATCH", `/newsletter-contents/${id}`, input);
}

export function deleteNewsletterContent(id: number): Promise<void> {
  if (isDemoMode) { contents.remove(id); return demo(undefined); }
  return apiSend<void>("DELETE", `/newsletter-contents/${id}`);
}

export const uploadNewsletterContentFile = (file: File) => uploadContentDocument("/newsletter-contents/uploads", file);
