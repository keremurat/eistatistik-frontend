// Görev işleri (docs/api/tasks.md): panolar (kanban kolonları), görev kartları, taşıma/sıralama, toplu işlem, arşiv.
// Görev listesi, kart panosu ve arşiv aynı kaynağı okur. Yetkiler: `pano.listele` (okuma), `pano.olustur` (pano),
// `kart.olustur` / `kart.duzenle` / `kart.sil` (kart). Sipariş detayındaki "Görev ata" da bu kaynağa kart ekler.

import { apiGet, apiSend, demo, demoNotFound, isDemoMode } from "./client";
import { demoAssignees, demoBoards, demoTaskSeed, demoTasks, syncDemoOrderTasks } from "./demo/tasks";

export type TaskLabel = "urgent" | "call_request" | "important" | "low" | "reminder";
export type AssigneeRole = "admin" | "analyzer" | "asistan";

export type TaskBoard = { key: string; title: string; position: number; description?: string };
export type TaskPerson = { id: number; name: string };
export type TaskAssignee = TaskPerson & { role: AssigneeRole };
export type TaskChecklistItem = { id: number; text: string; done: boolean };

export type Task = {
  id: number;
  title: string;
  boardKey: string;
  label: TaskLabel;
  /** Bitiş zamanı: ISO zaman ya da yalnız gün (`2026-07-24`). */
  dueAt: string | null;
  orderCode?: string | null;
  customer?: { name: string; phone?: string } | null;
  description: string;
  assignee: TaskPerson | null;
  checklist: TaskChecklistItem[];
  /** Arşivlenmişse arşiv zamanı. */
  archivedAt: string | null;
  createdAt: string;
};

export type TaskInput = {
  title: string;
  boardKey: string;
  label: TaskLabel;
  dueAt: string | null;
  assigneeId: number | null;
  description: string;
  checklist: { id?: number; text: string; done: boolean }[];
  orderCode?: string | null;
};

export type TaskListQuery = { archived?: boolean; boardKey?: string; label?: TaskLabel; assigneeId?: number; q?: string };
export type BoardInput = { title: string; position: number; description?: string };
export type TaskBulkAction = { ids: number[]; action: "move"; boardKey: string } | { ids: number[]; action: "archive" };

/* ── Demo yardımcıları ─────────────────────────────────────────────────────── */

const demoNextId = () => demoTasks.all().reduce((max, task) => Math.max(max, task.id), 0) + 1;

function demoFromInput(input: TaskInput, base?: Task): Task {
  const assignee = input.assigneeId == null ? null : demoAssignees.find(person => person.id === input.assigneeId) ?? base?.assignee ?? null;
  const checklist = input.checklist.map((item, index) => ({ id: item.id ?? Date.now() + index, text: item.text, done: item.done }));
  return {
    id: base?.id ?? demoNextId(),
    title: input.title, boardKey: input.boardKey, label: input.label, dueAt: input.dueAt, description: input.description,
    assignee: assignee ? { id: assignee.id, name: assignee.name } : null, checklist,
    orderCode: input.orderCode ?? base?.orderCode ?? null, customer: base?.customer ?? null,
    archivedAt: base?.archivedAt ?? null, createdAt: base?.createdAt ?? new Date().toISOString(),
  };
}

const visible = (task: Task, query: TaskListQuery) => (query.archived ? task.archivedAt !== null : task.archivedAt === null)
  && (!query.boardKey || task.boardKey === query.boardKey)
  && (!query.label || task.label === query.label)
  && (query.assigneeId === undefined || task.assignee?.id === query.assigneeId);

/* ── Panolar ───────────────────────────────────────────────────────────────── */

/** `GET /task_boards` — sıraya göre. */
export function listTaskBoards(): Promise<TaskBoard[]> {
  if (isDemoMode) return demo(demoBoards.all().map(({ key, title, position, description }) => ({ key, title, position, description })));
  return apiGet<TaskBoard[]>("/task_boards");
}

export const demoTaskBoards = (): TaskBoard[] => demoBoards.seed;

/** `POST /task_boards` — anahtarı sunucu üretir. */
export function createTaskBoard(input: BoardInput): Promise<TaskBoard> {
  if (isDemoMode) {
    const board = { key: `pano-${Date.now()}`, ...input };
    demoBoards.create({ id: board.key, ...board });
    return demo(board);
  }
  return apiSend<TaskBoard>("POST", "/task_boards", input);
}

/* ── Görevler ──────────────────────────────────────────────────────────────── */

/** `GET /tasks` — pano içi sıraya göre (sıralama dizideki sıradır). Varsayılan: arşivlenmemiş görevler. */
export function listTasks(query: TaskListQuery = {}): Promise<Task[]> {
  if (isDemoMode) { syncDemoOrderTasks(); return demo(demoTasks.all().filter(task => visible(task, query))); }
  return apiGet<Task[]>("/tasks", { ...query, archived: query.archived ?? false });
}

/** Demo modda ilk boyama için tohum veri (sipariş detayından eklenenler `listTasks` ile gelir). */
export const demoTaskList = (query: TaskListQuery = {}) => demoTaskSeed.filter(task => visible(task, query));

/** `GET /tasks/assignees` — görev atanabilir kullanıcılar (rolü `gorevAtamasi` açık olanlar + yöneticiler). */
export function listTaskAssignees(): Promise<TaskAssignee[]> {
  if (isDemoMode) return demo(demoAssignees.filter(person => person.assignable).map(({ id, name, role }) => ({ id, name, role })));
  return apiGet<TaskAssignee[]>("/tasks/assignees");
}

export const demoTaskAssignees = (): TaskAssignee[] => demoAssignees.filter(person => person.assignable).map(({ id, name, role }) => ({ id, name, role }));

/** `POST /tasks` — yeni kart pano başına eklenir. */
export function createTask(input: TaskInput): Promise<Task> {
  if (isDemoMode) return demo(demoTasks.create(demoFromInput(input)));
  return apiSend<Task>("POST", "/tasks", input);
}

/** `PATCH /tasks/:id`. */
export function updateTask(id: number, input: TaskInput): Promise<Task> {
  if (isDemoMode) {
    const current = demoTasks.find(id);
    if (!current) return Promise.reject(demoNotFound("Görev"));
    return demo(demoTasks.update(id, demoFromInput(input, current))!);
  }
  return apiSend<Task>("PATCH", `/tasks/${id}`, input);
}

/** `DELETE /tasks/:id` — 204, kalıcı silme. */
export function deleteTask(id: number): Promise<void> {
  if (isDemoMode) { demoTasks.remove(id); return demo(undefined); }
  return apiSend<void>("DELETE", `/tasks/${id}`);
}

/** `POST /tasks/:id/move` — sürükle-bırak: hedef pano ve pano içindeki 0 tabanlı sıra. */
export function moveTask(id: number, target: { boardKey: string; position: number }): Promise<Task> {
  if (isDemoMode) {
    const all = demoTasks.all();
    const task = all.find(item => item.id === id);
    if (!task) return Promise.reject(demoNotFound("Görev"));
    const rest = all.filter(item => item.id !== id);
    const moved = { ...task, boardKey: target.boardKey };
    const inBoard = rest.filter(item => item.boardKey === target.boardKey && item.archivedAt === null);
    const anchor = inBoard[target.position];
    const last = inBoard[inBoard.length - 1];
    const index = anchor ? rest.indexOf(anchor) : last ? rest.indexOf(last) + 1 : rest.length;
    rest.splice(index, 0, moved);
    demoTasks.replace(rest);
    return demo(moved);
  }
  return apiSend<Task>("POST", `/tasks/${id}/move`, target);
}

/** `POST /tasks/bulk` — seçili kartları taşır ya da arşivler; 204. */
export function bulkUpdateTasks(action: TaskBulkAction): Promise<void> {
  if (isDemoMode) {
    const ids = new Set(action.ids);
    const archivedAt = new Date().toISOString();
    demoTasks.replace(demoTasks.all().map(task => !ids.has(task.id) ? task : action.action === "move" ? { ...task, boardKey: action.boardKey } : { ...task, archivedAt }));
    return demo(undefined);
  }
  return apiSend<void>("POST", "/tasks/bulk", action);
}

/** `POST /tasks/:id/archive`. */
export function archiveTask(id: number): Promise<Task> {
  if (isDemoMode) {
    const task = demoTasks.update(id, { archivedAt: new Date().toISOString() });
    return task ? demo(task) : Promise.reject(demoNotFound("Görev"));
  }
  return apiSend<Task>("POST", `/tasks/${id}/archive`);
}

/** `POST /tasks/:id/restore` — arşivden eski panosuna döner. */
export function restoreTask(id: number): Promise<Task> {
  if (isDemoMode) {
    const task = demoTasks.update(id, { archivedAt: null });
    return task ? demo(task) : Promise.reject(demoNotFound("Görev"));
  }
  return apiSend<Task>("POST", `/tasks/${id}/restore`);
}

/* ── Tarih biçimi ──────────────────────────────────────────────────────────── */

/** `2026-07-03T15:26:00+03:00` → `03.07.2026 15:26`; yalnız gün → `03.07.2026`. */
export function formatTaskDate(value: string | null) {
  if (!value) return "";
  if (value.length === 10) { const [year, month, day] = value.split("-"); return `${day}.${month}.${year}`; }
  return new Date(value).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }).replace(",", "");
}

/** `03.07.2026` + isteğe bağlı `15:26` → ISO (İstanbul saati) ya da yalnız gün. Geçersizse `null`. */
export function parseTaskDate(text: string): string | null {
  const match = text.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})(?:\s+(\d{2}):(\d{2}))?$/);
  if (!match) return null;
  const [, day, month, year, hour, minute] = match;
  return hour ? `${year}-${month}-${day}T${hour}:${minute}:00+03:00` : `${year}-${month}-${day}`;
}
