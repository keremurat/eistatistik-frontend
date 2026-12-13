// Demo bildirim verisi (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/notifications.md).
// Okundu bilgisi oturum boyunca bellekte tutulur.
import type { AccountRole } from "../auth";
import type { NotificationItem } from "../notifications";
import type { Target } from "../targets";

const order = (code: string, section?: string): Target => ({ kind: "order", code, section });
const at = (value: string) => `${value}:00+03:00`;
const n = (id: string, kind: NotificationItem["kind"], title: string, context: string, createdAt: string, target: Target, extra: Partial<NotificationItem> = {}): NotificationItem =>
  ({ id, kind, title, context, orderCode: target.kind === "order" ? target.code : null, createdAt: at(createdAt), read: false, priceRelated: false, target, ...extra });

const seed: Record<AccountRole, NotificationItem[]> = {
  musteri: [
    n("musteri-dosya", "file_added", "Raporunuza yeni dosya eklendi", "Regresyon analizi", "2026-07-24T09:18", order("SA260721001", "deliveries")),
    n("musteri-gorusme", "meeting_scheduled", "Görüşmeniz planlandı", "24 Temmuz, 14:30 · Google Meet", "2026-07-23T16:00", { kind: "meetings", tab: "upcoming" }, { orderCode: "SA260723002" }),
    n("musteri-mesaj", "message", "Uzmanınız mesaj gönderdi", "Yüksek lisans tezi analizi", "2026-07-23T15:20", order("SA260723002", "messages"), { read: true }),
    n("musteri-teklif", "price_offer", "Ücret teklifiniz hazır", "Güç analizi danışmanlığı", "2026-07-23T12:10", order("DS260723008", "payment"), { read: true, priceRelated: true }),
  ],
  analizor: [
    n("analizor-is", "order_assigned", "Yeni bir iş size atandı", "Power ve örneklem analizi", "2026-08-03T09:52", order("PA260802006")),
    n("analizor-gorusme", "meeting_upcoming", "Görüşmeniz yaklaşıyor", "Bugün 14:30 · Kerem Murat", "2026-08-03T09:30", order("SA260803014", "appointments")),
    n("analizor-mesaj", "message", "Müşteri yeni yanıt gönderdi", "Kerem Murat", "2026-08-03T09:24", order("SA260803014", "messages"), { read: true }),
    n("analizor-teslim", "deadline_reminder", "Teslim süresi yaklaşıyor", "2 çalışma bugün teslim edilecek", "2026-08-03T08:00", { kind: "orders", tab: "delivery" }, { read: true }),
  ],
  asistan: [
    n("asistan-teslim", "overdue_orders", "Teslim süresi geçen siparişler var", "10 sipariş kontrol bekliyor", "2026-08-07T08:00", { kind: "orders", tab: "action" }),
    n("asistan-yanit", "message", "Müşteri yeni yanıt gönderdi", "Kerem Murat", "2026-08-07T09:48", order("SA260803014", "messages")),
    n("asistan-odeme", "payment_notice", "Havale bildirimi geldi", "Dekont kontrolü bekliyor", "2026-08-07T09:20", order("DS260731008", "payment"), { read: true, priceRelated: true }),
    n("asistan-takvim", "task_plan", "Bugünün iş planı hazır", "14 açık görev", "2026-08-07T08:00", { kind: "tasks" }, { read: true }),
  ],
  admin: [
    n("admin-siparis", "order_created", "Yeni sipariş oluşturuldu", "İstatistiksel veri analizi", "2026-07-31T09:55", order("SA260731014")),
    n("admin-odeme", "payment_notice", "Ödeme bildirimi bekliyor", "Dekont kontrolü gerekli", "2026-07-31T09:46", order("DS260731008", "payment"), { priceRelated: true }),
    n("admin-kullanici", "user_registered", "Yeni kullanıcı kaydı", "Müşteri hesabı", "2026-07-31T09:00", { kind: "users" }, { read: true }),
    n("admin-takvim", "calendar_updated", "Takvim ataması güncellendi", "Analizör görüşmesi", "2026-07-30T15:00", order("SA260803014", "appointments"), { read: true }),
  ],
  editor: [
    n("editor-siparis", "order_created", "Yeni sipariş oluşturuldu", "İstatistiksel veri analizi", "2026-08-07T09:55", order("SA260807003")),
    n("editor-odeme", "payment_notice", "Havale bildirimi geldi", "Dekont kontrolü bekliyor", "2026-08-07T09:20", order("DS260731008", "payment"), { priceRelated: true }),
    n("editor-teslim", "delivery_added", "Analizör teslimat dosyası ekledi", "Regresyon analizi", "2026-08-06T16:30", order("SA260801009", "delivery"), { read: true }),
  ],
};

const readIds: Record<AccountRole, Set<string>> = { musteri: new Set(), analizor: new Set(), asistan: new Set(), editor: new Set(), admin: new Set() };

export function demoNotificationsFor(viewer: AccountRole): NotificationItem[] {
  return seed[viewer].map(item => readIds[viewer].has(item.id) ? { ...item, read: true } : item);
}

export function markDemoNotificationsRead(viewer: AccountRole, ids: string[]) {
  ids.forEach(id => readIds[viewer].add(id));
}
