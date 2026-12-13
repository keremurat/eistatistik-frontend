// Görev ekranlarının (liste, kart panosu, arşiv) ortak görünüm modeli. Veri `src/lib/api/tasks.ts` üzerinden gelir
// (docs/api/tasks.md); bu dosya API kaydını ekranın Türkçe alanlarına ve etiketlerine çevirir.

import { formatTaskDate, parseTaskDate, type AssigneeRole, type Task, type TaskAssignee, type TaskBoard, type TaskInput, type TaskLabel } from "@/lib/api/tasks";

export type EtiketKey = "Acil" | "Arama Talebi" | "Önemli" | "Düşük Öncelikli" | "Hatırlatma";

export interface YapilanItem { id: number; metin: string; tamamlandi: boolean; }
export interface Gorev {
  id: number;
  baslik: string;
  pano: string;
  etiket: EtiketKey;
  tarih: string;
  siparisKodu?: string;
  musteriAdi?: string;
  musteriTel?: string;
  aciklama: string;
  atanan: string;
  atananId: number | null;
  yapilanlar: YapilanItem[];
  arsivTarihi: string;
}
export interface Pano { key: string; baslik: string; sira: number; aciklama?: string; }

/** Modal kaydı: kimlik düzenlemede gelir. */
export type GorevForm = Omit<Gorev, "id" | "arsivTarihi"> & { id?: number };

const LABELS: Record<TaskLabel, EtiketKey> = { urgent: "Acil", call_request: "Arama Talebi", important: "Önemli", low: "Düşük Öncelikli", reminder: "Hatırlatma" };
const LABEL_KEYS = Object.fromEntries(Object.entries(LABELS).map(([key, label]) => [label, key])) as Record<EtiketKey, TaskLabel>;

export const ETIKET_CLS: Record<EtiketKey, string> = {
  "Acil":             "gorev-etiket gorev-etiket-acil",
  "Arama Talebi":     "gorev-etiket gorev-etiket-aramatalebi",
  "Önemli":           "gorev-etiket gorev-etiket-onemli",
  "Düşük Öncelikli":  "gorev-etiket gorev-etiket-dusuk",
  "Hatırlatma":       "gorev-etiket gorev-etiket-hatirlatma",
};
export const ETIKET_LIST: EtiketKey[] = ["Acil", "Arama Talebi", "Önemli", "Düşük Öncelikli", "Hatırlatma"];

export type AtananRol = "Admin" | "Analist" | "Asistan";
export const ROL_LABEL: Record<AssigneeRole, AtananRol> = { admin: "Admin", analyzer: "Analist", asistan: "Asistan" };
export const ROL_RENK: Record<AtananRol, { bg: string; color: string }> = {
  Admin:   { bg: "#fff3f2", color: "#c85a51" },
  Analist: { bg: "var(--blue-soft)", color: "var(--blue)" },
  Asistan: { bg: "#f0faf6", color: "#287a55" },
};

export function toGorev(task: Task): Gorev {
  return {
    id: task.id,
    baslik: task.title,
    pano: task.boardKey,
    etiket: LABELS[task.label],
    tarih: formatTaskDate(task.dueAt),
    siparisKodu: task.orderCode ?? undefined,
    musteriAdi: task.customer?.name,
    musteriTel: task.customer?.phone,
    aciklama: task.description,
    atanan: task.assignee?.name ?? "",
    atananId: task.assignee?.id ?? null,
    yapilanlar: task.checklist.map(item => ({ id: item.id, metin: item.text, tamamlandi: item.done })),
    arsivTarihi: formatTaskDate(task.archivedAt),
  };
}

export function toTaskInput(form: GorevForm): TaskInput {
  return {
    title: form.baslik,
    boardKey: form.pano,
    label: LABEL_KEYS[form.etiket],
    dueAt: parseTaskDate(form.tarih),
    assigneeId: form.atananId,
    description: form.aciklama,
    checklist: form.yapilanlar.map(item => ({ id: item.id, text: item.metin, done: item.tamamlandi })),
    orderCode: form.siparisKodu ?? null,
  };
}

export const toPano = (board: TaskBoard): Pano => ({ key: board.key, baslik: board.title, sira: board.position, aciklama: board.description });

/** Atanan seçenekleri (`SimpleSelect`): değer kullanıcı kimliğidir. */
export const assigneeOptions = (people: TaskAssignee[]) => people.map(person => ({
  value: String(person.id),
  label: person.name.split(" ").map(part => part === part.toLocaleUpperCase("tr-TR") && part.length > 1 ? part[0] + part.slice(1).toLocaleLowerCase("tr-TR") : part).join(" "),
  meta: ROL_LABEL[person.role],
  metaBg: ROL_RENK[ROL_LABEL[person.role]].bg,
  metaColor: ROL_RENK[ROL_LABEL[person.role]].color,
}));
