// Analiz şablonları (docs/api/analysis-templates.md). Yönetim yetkisi `diger.dashboard`; yayındaki şablonlar
// analizörlerin şablon görünümünde listelenir. Şablon dosyası `{ name, url }` (`POST /analysis-templates/uploads`).

import { apiGet, apiPage, apiSend, demo, demoCollection, demoNotFound, demoPage, isDemoMode, type ListQuery, type Page } from "./client";
import { uploadContentDocument, type ContentFile } from "./contentUploads";
import { analysisTemplateSeed } from "./demo/analysisTemplates";

export type AnalysisTemplate = {
  id: number;
  position: number;
  title: string;
  description: string;
  videoUrl: string;
  file: ContentFile | null;
  published: boolean;
};

export type AnalysisTemplateInput = Omit<AnalysisTemplate, "id">;
export type AnalysisTemplateListQuery = ListQuery & { published?: boolean };

const store = demoCollection<AnalysisTemplate>("analysis_templates", analysisTemplateSeed);
const select = (items: AnalysisTemplate[], query: AnalysisTemplateListQuery) =>
  [...items].sort((a, b) => a.position - b.position).filter(item => query.published === undefined || item.published === query.published);

export function listAnalysisTemplates(query: AnalysisTemplateListQuery = {}): Promise<Page<AnalysisTemplate>> {
  if (isDemoMode) return demo(demoPage(select(store.all(), query), query));
  return apiPage<AnalysisTemplate>("/analysis-templates", { perPage: 100, ...query });
}

export const demoAnalysisTemplatesInitial = (query: AnalysisTemplateListQuery = {}) => demoPage(select(analysisTemplateSeed, query), query);

export function getAnalysisTemplate(id: string | number): Promise<AnalysisTemplate> {
  if (isDemoMode) {
    const item = store.find(id);
    return item ? demo(item) : Promise.reject(demoNotFound("Şablon"));
  }
  return apiGet<AnalysisTemplate>(`/analysis-templates/${encodeURIComponent(String(id))}`);
}

export const demoAnalysisTemplateInitial = (id: string | number) => analysisTemplateSeed.find(item => String(item.id) === String(id));

export function createAnalysisTemplate(input: AnalysisTemplateInput): Promise<AnalysisTemplate> {
  if (isDemoMode) return demo(store.create({ ...input, id: Math.max(0, ...store.all().map(item => item.id)) + 1 }));
  return apiSend<AnalysisTemplate>("POST", "/analysis-templates", input);
}

export function updateAnalysisTemplate(id: number, input: AnalysisTemplateInput): Promise<AnalysisTemplate> {
  if (isDemoMode) {
    const item = store.update(id, input);
    return item ? demo(item) : Promise.reject(demoNotFound("Şablon"));
  }
  return apiSend<AnalysisTemplate>("PATCH", `/analysis-templates/${id}`, input);
}

export function deleteAnalysisTemplate(id: number): Promise<void> {
  if (isDemoMode) { store.remove(id); return demo(undefined); }
  return apiSend<void>("DELETE", `/analysis-templates/${id}`);
}

export const uploadAnalysisTemplateFile = (file: File) => uploadContentDocument("/analysis-templates/uploads", file);
