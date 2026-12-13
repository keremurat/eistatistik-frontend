// Rol anasayfası özeti (docs/api/dashboard.md). `GET /dashboard` oturumdaki rol için özet kartları, bugünün gündemini,
// iş listesini ve son güncellemeleri tek cevapta döner. Bağlantılar URL değil `target` nesnesidir (`targets.ts`).
// Fiyatla ilgili satırlar (`price_related: true`) `price_visibility` kapalı rollere gönderilmez.
// `viewer` yalnızca demo veri setini seçer; gerçek modda rolü backend oturumdan belirler.

import { apiGet, demo, isDemoMode } from "./client";
import type { AccountRole } from "./auth";
import type { Person } from "./meetings";
import type { NotificationKind } from "./notifications";
import type { Target } from "./targets";
import { demoDashboardFor } from "./demo/dashboard";

/** Özet cümlesinin parçaları; `strong` parçalar vurgulanır. */
export type TextSegment = { text: string; strong?: boolean };
/** Anlamsal renk: mavi bilgi, amber bekleyen, yeşil olumlu, kırmızı gecikme, nötr. */
export type Tone = "blue" | "amber" | "green" | "red" | "neutral";

export type DashboardStatKey = "active_orders" | "pending_actions" | "upcoming_meetings" | "open_tasks" | "overdue_deliveries" | "pricing_pending" | "transfer_approvals" | "awaiting_reply";
export type DashboardStat = { key: DashboardStatKey; label: string; value: number; target: Target };

export type DashboardAgendaItem = {
  id: string;
  /** Saat ("14:30") ya da kısa etiket ("Bugün", "Yeni"). */
  time: string;
  /** Saatin altındaki ikincil bilgi ("45 dk.", "23:59", "10 sipariş"). */
  sub: string;
  tone: Tone;
  /** Tür çipi ("Görüşme", "Onay bekliyor"). */
  label: string;
  title: string;
  copy: string;
  meta?: string[];
  actionLabel: string;
  primary?: boolean;
  priceRelated: boolean;
  target: Target;
};

export type DashboardWorkItem = {
  orderCode: string;
  customerName?: string | null;
  title: string;
  statusLabel: string;
  tone: Tone;
  /** Sonraki adım / teslim bilgisi. */
  next: string;
  progress?: number | null;
  priceRelated: boolean;
  target: Target;
};

export type DashboardUpdate = {
  id: string;
  kind: NotificationKind;
  title: string;
  orderCode?: string | null;
  context: string;
  occurredAt: string;
  read: boolean;
  priceRelated: boolean;
  target: Target;
};

export type TaskPlan = { todo: number; doing: number; done: number; urgentTodo: number };
export type DashboardMeeting = { id: number; title: string; startsAt: string; orderCode: string; customer: Person };
export type LearningProgress = { title: string; nextLesson: string; completedLessons: number; totalLessons: number; progress: number };

/** Yönetici "Sipariş istatistikleri" panosunun bir başlığı. */
export type OrderBoardGroup = {
  id: string;
  label: string;
  hint: string;
  /** "Listeye git" hedefi. */
  listTarget: Target;
  /** Satırlar siparişin bu bölümünü açar. */
  section?: string;
  items: { code: string; title: string; who: string; when: string; urgent?: boolean }[];
};

export type Dashboard = {
  /** Sunucunun bugünü (`YYYY-MM-DD`, Türkiye saati). */
  date: string;
  summary: TextSegment[];
  stats: DashboardStat[];
  agenda?: DashboardAgendaItem[];
  workList?: DashboardWorkItem[];
  updates: DashboardUpdate[];
  taskPlan?: TaskPlan;
  upcomingMeetings?: DashboardMeeting[];
  learning?: LearningProgress | null;
  orderBoard?: OrderBoardGroup[];
};

export function getDashboard(viewer: AccountRole): Promise<Dashboard> {
  if (isDemoMode) return demo(demoDashboardFor(viewer));
  return apiGet<Dashboard>("/dashboard");
}

export const demoDashboard = (viewer: AccountRole) => demoDashboardFor(viewer);
