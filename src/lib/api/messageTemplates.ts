// Mesaj şablonları (docs/api/message-templates.md). Yönetim ekranı şablonları listeler/ekler/düzenler/siler
// (`diger.mesaj`); sipariş ve eğitim yazışmalarındaki "Mesaj şablonları" seçicisi hazır yanıtları okur.

import { apiGet, apiSend, demo, demoNotFound, isDemoMode } from "./client";
import { demoMessageTemplates, demoQuickReplies, demoTemplateSeed } from "./demo/messageTemplates";

export type MessageTemplate = { id: string; title: string; body: string; updatedAt?: string };
export type MessageTemplateInput = { title: string; body: string };

export type QuickReplyScope = "order" | "education";
export type QuickReply = { id: string; title: string; category: string; content: string };

/** `GET /message_templates` — en yeni önce. */
export function listMessageTemplates(): Promise<MessageTemplate[]> {
  if (isDemoMode) return demo(demoMessageTemplates.all());
  return apiGet<MessageTemplate[]>("/message_templates");
}

export const demoMessageTemplateList = () => demoTemplateSeed;

/** `GET /message_templates/:id`. */
export function getMessageTemplate(id: string): Promise<MessageTemplate> {
  if (isDemoMode) {
    const template = demoMessageTemplates.find(id);
    return template ? demo(template) : Promise.reject(demoNotFound("Mesaj şablonu"));
  }
  return apiGet<MessageTemplate>(`/message_templates/${encodeURIComponent(id)}`);
}

export const demoMessageTemplate = (id: string) => demoTemplateSeed.find(template => template.id === id);

/** `POST /message_templates` — 422 `fields.title` / `fields.body`. */
export function createMessageTemplate(input: MessageTemplateInput): Promise<MessageTemplate> {
  if (isDemoMode) {
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now());
    return demo(demoMessageTemplates.create({ id, ...input }));
  }
  return apiSend<MessageTemplate>("POST", "/message_templates", input);
}

/** `PATCH /message_templates/:id`. */
export function updateMessageTemplate(id: string, input: MessageTemplateInput): Promise<MessageTemplate> {
  if (isDemoMode) {
    const template = demoMessageTemplates.update(id, input);
    return template ? demo(template) : Promise.reject(demoNotFound("Mesaj şablonu"));
  }
  return apiSend<MessageTemplate>("PATCH", `/message_templates/${encodeURIComponent(id)}`, input);
}

/** `DELETE /message_templates/:id` — 204. */
export function deleteMessageTemplate(id: string): Promise<void> {
  if (isDemoMode) { demoMessageTemplates.remove(id); return demo(undefined); }
  return apiSend<void>("DELETE", `/message_templates/${encodeURIComponent(id)}`);
}

/** `GET /message_templates/quick_replies?scope=order|education` — yazışma seçicisindeki hazır yanıtlar. */
export function listQuickReplies(scope: QuickReplyScope): Promise<QuickReply[]> {
  if (isDemoMode) return demo(demoQuickReplies[scope]);
  return apiGet<QuickReply[]>("/message_templates/quick_replies", { scope });
}

export const demoQuickReplyList = (scope: QuickReplyScope) => demoQuickReplies[scope];
