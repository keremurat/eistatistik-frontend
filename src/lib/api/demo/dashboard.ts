// Demo anasayfa özetleri (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/dashboard.md).
import type { AccountRole } from "../auth";
import type { Dashboard, DashboardAgendaItem, DashboardUpdate, DashboardWorkItem, TextSegment } from "../dashboard";
import type { Target } from "../targets";

const order = (code: string, section?: string): Target => ({ kind: "order", code, section });
const b = (text: string): TextSegment => ({ text, strong: true });
const t = (text: string): TextSegment => ({ text });

const agenda = (id: string, item: Omit<DashboardAgendaItem, "id" | "priceRelated"> & { priceRelated?: boolean }): DashboardAgendaItem => ({ id, priceRelated: false, ...item });
const work = (orderCode: string, customerName: string | null, title: string, statusLabel: string, tone: DashboardWorkItem["tone"], next: string, target: Target, extra: Partial<DashboardWorkItem> = {}): DashboardWorkItem =>
  ({ orderCode, customerName, title, statusLabel, tone, next, target, priceRelated: false, ...extra });
const update = (id: string, kind: DashboardUpdate["kind"], title: string, orderCode: string | null, context: string, occurredAt: string, target: Target, extra: Partial<DashboardUpdate> = {}): DashboardUpdate =>
  ({ id, kind, title, orderCode, context, occurredAt: `${occurredAt}:00+03:00`, target, read: true, priceRelated: false, ...extra });

const customer: Dashboard = {
  date: "2026-07-24",
  summary: [t("Bugün "), b("14:30’da bir görüşmeniz"), t(" var. Bir teklif de onayınızı bekliyor.")],
  stats: [
    { key: "active_orders", label: "Aktif analiz", value: 2, target: { kind: "orders", tab: "active" } },
    { key: "pending_actions", label: "Bekleyen işlem", value: 1, target: { kind: "orders", tab: "action" } },
    { key: "upcoming_meetings", label: "Yaklaşan görüşme", value: 2, target: { kind: "meetings", tab: "upcoming" } },
  ],
  agenda: [
    agenda("meeting", { time: "14:30", sub: "45 dk.", tone: "blue", label: "Görüşme", title: "Ek analiz değerlendirmesi", copy: "Yüksek lisans tezi veri analizi · SA260723002", meta: ["Google Meet", "Naci Yılmaz"], actionLabel: "Görüşmeye katıl", target: { kind: "meetings", tab: "today" }, primary: true }),
    agenda("offer", { time: "Bugün", sub: "23:59", tone: "amber", label: "Onay bekliyor", title: "Ücret teklifini inceleyin", copy: "Güç analizi danışmanlığı · DS260723008", actionLabel: "Teklifi incele", target: order("DS260723008", "payment") }),
    agenda("message", { time: "Yeni", sub: "09:18", tone: "neutral", label: "Uzman mesajı", title: "Veri dosyanız incelendi", copy: "Regresyon analizi ve raporlama · SA260721001", actionLabel: "Mesajı aç", target: order("SA260721001", "messages") }),
  ],
  workList: [
    work("SA260723002", null, "Yüksek lisans tezi veri analizi", "Görüşme bugün", "blue", "14:30 · Google Meet", order("SA260723002", "appointments"), { progress: 82 }),
    work("SA260721001", null, "Regresyon analizi ve raporlama", "Analiz hazırlanıyor", "blue", "Tahmini teslim · 29 Temmuz", order("SA260721001"), { progress: 58 }),
    work("DS260723008", null, "Güç analizi danışmanlığı", "Onayınız bekleniyor", "amber", "Ücret teklifini inceleyin", order("DS260723008", "payment"), { progress: 24 }),
  ],
  updates: [
    update("file", "file_added", "Raporunuza yeni dosya eklendi", "SA260721001", "Regresyon analizi", "2026-07-24T09:18", order("SA260721001", "deliveries"), { read: false }),
    update("meeting", "meeting_scheduled", "Görüşmeniz planlandı", "SA260723002", "24 Temmuz, 14:30", "2026-07-23T16:00", { kind: "meetings", tab: "upcoming" }, { read: false }),
    update("message", "message", "Uzmanınız mesaj gönderdi", "SA260723002", "Yüksek lisans tezi analizi", "2026-07-23T15:20", order("SA260723002", "messages")),
  ],
  learning: { title: "SPSS ile uygulamalı veri analizi", nextLesson: "Çoklu regresyon ve model kontrolü", completedLessons: 8, totalLessons: 12, progress: 64 },
};

const analyst: Dashboard = {
  date: "2026-08-03",
  summary: [t("Bugün "), b("2 tesliminiz"), t(" ve "), b("14:30’da bir görüşmeniz"), t(" var.")],
  stats: [
    { key: "active_orders", label: "Aktif analiz", value: 1, target: { kind: "orders", tab: "active" } },
    { key: "pending_actions", label: "Bekleyen işlem", value: 1, target: { kind: "orders", tab: "waiting" } },
    { key: "upcoming_meetings", label: "Yaklaşan görüşme", value: 3, target: { kind: "meetings", tab: "upcoming" } },
  ],
  agenda: [
    agenda("files", { time: "09:30", sub: "Yapıldı", tone: "neutral", label: "Dosya inceleme", title: "Yeni veri setini kontrol edin", copy: "Yüksek lisans tezi veri analizi · SA260803014", actionLabel: "Dosyaları aç", target: order("SA260803014", "items") }),
    agenda("meeting", { time: "14:30", sub: "45 dk.", tone: "blue", label: "Atanan görüşme", title: "Analiz öncesi değerlendirme", copy: "Yüksek lisans tezi veri analizi · SA260803014", meta: ["Google Meet", "Kerem Murat"], actionLabel: "Görüşmeye katıl", target: order("SA260803014", "appointments"), primary: true }),
    agenda("delivery", { time: "17:00", sub: "Bugün", tone: "amber", label: "Teslim", title: "Analiz raporunu tamamlayın", copy: "SA260803014 · Son kontrol bekliyor", actionLabel: "Teslimatı aç", target: order("SA260803014", "delivery") }),
  ],
  workList: [
    work("SA260803014", "Kerem Murat", "Yüksek lisans tezi veri analizi", "Rapor hazırlanıyor", "amber", "Teslim · Bugün 17:00", order("SA260803014"), { progress: 82 }),
    work("SA260801009", "Barış Ünal", "Regresyon analizi ve yorumlama", "Analiz devam ediyor", "blue", "Teslim · 5 Ağustos", order("SA260801009"), { progress: 58 }),
    work("EA260729004", "Ada Duman", "Ek analiz değerlendirmesi", "Yanıt bekleniyor", "neutral", "Teslim · 7 Ağustos", order("EA260729004", "messages"), { progress: 34 }),
  ],
  updates: [
    update("assigned", "order_assigned", "Yeni bir iş size atandı", "PA260802006", "Power ve örneklem analizi", "2026-08-03T09:52", order("PA260802006"), { read: false }),
    update("reply", "message", "Müşteri yeni yanıt gönderdi", "SA260803014", "Kerem Murat", "2026-08-03T09:24", order("SA260803014", "messages"), { read: false }),
    update("upload", "file_uploaded", "Müşteri yeni dosya yükledi", "SA260801009", "Regresyon analizi", "2026-08-02T16:40", order("SA260801009", "items")),
  ],
  upcomingMeetings: [
    { id: 11, title: "Analiz öncesi değerlendirme", startsAt: "2026-08-03T14:30:00+03:00", orderCode: "SA260803014", customer: { id: 12, name: "Kerem Murat" } },
    { id: 12, title: "Ek analiz değerlendirmesi", startsAt: "2026-08-07T11:00:00+03:00", orderCode: "EA260729004", customer: { id: 21, name: "Barış Ünal" } },
    { id: 13, title: "Yöntem ve kapsam görüşmesi", startsAt: "2026-08-12T15:30:00+03:00", orderCode: "SA260801009", customer: { id: 22, name: "Ada Duman" } },
  ],
};

const staffWatch = (third: DashboardWorkItem): DashboardWorkItem[] => [
  work("SA260720001", "Esra Öztürk", "Anket analizi", "Teslim tarihi geçti", "red", "24 Temmuz · analizöre hatırlatın", order("SA260720001", "analyst")),
  work("TA260731002", "Tolga Uysal", "Yeni analiz talebi", "Ücretlendirme bekliyor", "amber", "Teklif hazırlanmadı", order("TA260731002", "pricing"), { priceRelated: true }),
  third,
];

const assistant: Dashboard = {
  date: "2026-08-07",
  summary: [t("Bugün "), b("10 geciken teslim"), t(" ve "), b("3 müşteri yanıtı"), t(" öncelikli görünüyor.")],
  stats: [
    { key: "active_orders", label: "Aktif sipariş", value: 27, target: { kind: "orders", tab: "active" } },
    { key: "pending_actions", label: "Bekleyen işlem", value: 7, target: { kind: "orders", tab: "action" } },
    { key: "open_tasks", label: "Yapılacak görev", value: 13, target: { kind: "tasks" } },
  ],
  agenda: [
    agenda("overdue", { time: "09:30", sub: "10 sipariş", tone: "red", label: "Teslim kontrolü", title: "Teslim süresi geçen siparişleri inceleyin", copy: "En eski gecikme · SA260720001 · 24 Temmuz", actionLabel: "Siparişleri aç", target: { kind: "orders", tab: "action" }, primary: true }),
    agenda("replies", { time: "11:00", sub: "3 mesaj", tone: "amber", label: "Müşteri yanıtı", title: "Yanıt bekleyen yazışmaları kontrol edin", copy: "En eski mesaj · SA260803014 · 6 Ağustos 19:03", actionLabel: "Yazışmayı aç", target: order("SA260803014", "messages") }),
    agenda("extra", { time: "14:30", sub: "53 talep", tone: "blue", label: "Ek analiz", title: "Yeni ek analiz taleplerini sınıflandırın", copy: "Kapsam değerlendirmesi bekleyenler önce", actionLabel: "Talepleri aç", target: { kind: "orders", tab: "active" } }),
  ],
  workList: staffWatch(work("SA260803014", "Kerem Murat", "Yüksek lisans tezi veri analizi", "Müşteri yanıtı", "blue", "Son mesaj · 6 Ağustos 19:03", order("SA260803014", "messages"))),
  updates: [
    update("reply", "message", "Müşteri yeni yanıt gönderdi", "SA260803014", "Kerem Murat", "2026-08-07T09:48", order("SA260803014", "messages"), { read: false }),
    update("payment", "payment_notice", "Havale bildirimi geldi", "DS260731008", "Dekont kontrolü bekliyor", "2026-08-07T09:20", order("DS260731008", "payment"), { read: false, priceRelated: true }),
    update("delivery", "delivery_added", "Analizör teslimat dosyası ekledi", "SA260801009", "Regresyon analizi", "2026-08-06T16:30", order("SA260801009", "delivery")),
  ],
  taskPlan: { todo: 13, doing: 1, done: 63, urgentTodo: 0 },
};

const editor: Dashboard = {
  date: "2026-08-07",
  summary: [t("Bugün "), b("7 geciken teslim"), t(" ve "), b("49 ek analiz talebi"), t(" öncelikli görünüyor.")],
  stats: [
    { key: "active_orders", label: "Aktif sipariş", value: 27, target: { kind: "orders", tab: "active" } },
    { key: "pending_actions", label: "Bekleyen işlem", value: 7, target: { kind: "orders", tab: "action" } },
    { key: "open_tasks", label: "Yapılacak görev", value: 13, target: { kind: "tasks" } },
  ],
  agenda: [
    agenda("overdue", { time: "09:30", sub: "7 sipariş", tone: "red", label: "Teslim kontrolü", title: "Teslim süresi geçen siparişleri inceleyin", copy: "En eski gecikme · SA260720001 · 24 Temmuz", actionLabel: "Siparişleri aç", target: { kind: "orders", tab: "action" }, primary: true }),
    agenda("content", { time: "11:00", sub: "İçerik", tone: "amber", label: "İçerik yönetimi", title: "Eğitim içeriklerini kontrol edin", copy: "Güncellenmesi beklenen içerikler bulunuyor", actionLabel: "İçerikleri aç", target: { kind: "education_content" } }),
    agenda("extra", { time: "14:30", sub: "49 talep", tone: "blue", label: "Ek analiz", title: "Yeni ek analiz taleplerini sınıflandırın", copy: "Kapsam değerlendirmesi bekleyenler önce", actionLabel: "Talepleri aç", target: { kind: "orders", tab: "active" } }),
  ],
  workList: staffWatch(work("SA260801009", "Barış Ünal", "Regresyon analizi ve yorumlama", "Teslime hazır", "green", "Analizör raporu eklendi", order("SA260801009", "delivery"))),
  updates: [
    update("order", "order_created", "Yeni sipariş oluşturuldu", "SA260807003", "İstatistiksel veri analizi", "2026-08-07T09:55", order("SA260807003"), { read: false }),
    update("payment", "payment_notice", "Havale bildirimi geldi", "DS260731008", "Dekont kontrolü bekliyor", "2026-08-07T09:20", order("DS260731008", "payment"), { read: false, priceRelated: true }),
    update("delivery", "delivery_added", "Analizör teslimat dosyası ekledi", "SA260801009", "Regresyon analizi", "2026-08-06T16:30", order("SA260801009", "delivery")),
  ],
  taskPlan: { todo: 13, doing: 1, done: 2, urgentTodo: 0 },
};

const admin: Dashboard = {
  date: "2026-07-31",
  summary: [t("Bugün "), b("13 teslimi geçen sipariş"), t(" ve "), b("1 ücretlendirme"), t(" bekliyor.")],
  stats: [
    { key: "overdue_deliveries", label: "Teslim tarihi geçen", value: 13, target: { kind: "orders", tab: "active" } },
    { key: "pricing_pending", label: "Ücretlendirme bekleyen", value: 1, target: { kind: "orders", tab: "action" } },
    { key: "transfer_approvals", label: "Havale onayı", value: 0, target: { kind: "orders", tab: "action" } },
    { key: "awaiting_reply", label: "Cevap bekleyen", value: 0, target: { kind: "orders", tab: "active" } },
  ],
  updates: [
    update("order", "order_created", "Yeni sipariş oluşturuldu", "SA260731014", "İstatistiksel veri analizi", "2026-07-31T09:55", order("SA260731014"), { read: false }),
    update("payment", "payment_notice", "Ödeme bildirimi bekliyor", "DS260731008", "Dekont kontrolü gerekli", "2026-07-31T09:46", order("DS260731008", "payment"), { read: false }),
    update("user", "user_registered", "Yeni kullanıcı kaydı", null, "Müşteri hesabı", "2026-07-31T09:00", { kind: "users" }),
    update("calendar", "calendar_updated", "Takvim ataması güncellendi", "SA260803014", "Analizör görüşmesi", "2026-07-30T15:00", order("SA260803014", "appointments")),
  ],
  taskPlan: { todo: 4, doing: 2, done: 3, urgentTodo: 3 },
  orderBoard: [
    { id: "due", section: "overview", label: "Teslim edilecekler", hint: "Teslim tarihi yaklaşan", listTarget: { kind: "orders" }, items: [
      { code: "SA260731014", title: "Doktora tezi analizi", who: "Rabia Aktaş", when: "Bugün 16:00", urgent: true },
      { code: "DS260731008", title: "Araştırma planı danışmanlığı", who: "Naci Yılmaz", when: "Bugün 15:30", urgent: true },
      { code: "PA260731003", title: "Örneklem büyüklüğü hesabı", who: "Mehmet Meşe", when: "Bugün 14:00", urgent: true },
      { code: "SA260801004", title: "Makale veri analizi", who: "Fatih Akar", when: "1 Ağustos 11:00" },
      { code: "SA260803011", title: "Geçerlilik analizi", who: "Ertuğrul Gümüşsu", when: "3 Ağustos 10:00" },
    ] },
    { id: "late", section: "analyst", label: "Teslim tarihi geçen", hint: "Süresi dolmuş sipariş", listTarget: { kind: "orders" }, items: [
      { code: "SA260720001", title: "Anket analizi", who: "Esra Öztürk", when: "24 Temmuz", urgent: true },
      { code: "SA260718002", title: "Ek analiz teslim", who: "Rabia Aktaş", when: "28 Temmuz", urgent: true },
      { code: "SA260715003", title: "İlave istatistik raporu", who: "Aliihsan Şükür", when: "29 Temmuz", urgent: true },
      { code: "DS260710006", title: "Tez danışmanlığı", who: "Naci Yılmaz", when: "30 Temmuz", urgent: true },
    ] },
    { id: "price", section: "pricing", label: "Ücretlendirilecekler", hint: "Teklif bekleyen talep", listTarget: { kind: "orders" }, items: [
      { code: "TA260731002", title: "Yeni analiz talebi", who: "Tolga Uysal", when: "Bugün 09:40" },
    ] },
    { id: "transfer-order", section: "payment", label: "Havale onayı", hint: "Sipariş", listTarget: { kind: "orders" }, items: [] },
    { id: "transfer-edu", label: "Havale onayı", hint: "Eğitim", listTarget: { kind: "education_purchases" }, items: [] },
    { id: "extra-free", section: "pricing", label: "Ek analiz", hint: "Ücretsiz", listTarget: { kind: "orders" }, items: [
      { code: "SA260728001", title: "IDP ek tablo", who: "Rabia Aktaş", when: "Doruk Coşkun" },
      { code: "SA260722003", title: "Ek grafik", who: "Naci Yılmaz", when: "Melis Duman" },
    ] },
    { id: "extra-paid", section: "pricing", label: "Ek analiz", hint: "Ücretli", listTarget: { kind: "orders" }, items: [
      { code: "SA260301001", title: "Ek analiz ücreti", who: "Naci Yılmaz", when: "9.600 TL · Tolga Uysal" },
      { code: "SA260801001", title: "Ek model", who: "Naci Yılmaz", when: "Sinan Bilgin" },
    ] },
    { id: "reply", section: "messages", label: "Cevap bekleyen", hint: "Yazışması açık sipariş", listTarget: { kind: "orders" }, items: [] },
  ],
};

const dashboards: Record<AccountRole, Dashboard> = { musteri: customer, analizor: analyst, asistan: assistant, editor, admin };

export const demoDashboardFor = (viewer: AccountRole) => dashboards[viewer];
