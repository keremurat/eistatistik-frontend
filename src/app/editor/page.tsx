"use client";

import { AdminShell } from "../admin/AdminShell";
import { TimeGreeting } from "../components/TimeGreeting";
import { DashAgenda, DashHead, DashStats, DashUpdates, DashWorkList, TaskPlanCard, type DashAgendaItem, type DashStat, type DashUpdate, type DashWorkItem } from "../components/home/DashboardParts";

const orders = "/editor/siparisler";
const order = (code: string, section?: string) => `${orders}/${code}${section ? `?section=${section}` : ""}`;
const tasks = "/editor/gorev-isleri/gorev-listesi-kart";

const stats: DashStat[] = [
  { value: "27", label: "Aktif sipariş", href: `${orders}?tab=active`, icon: "orders" },
  { value: "7", label: "Bekleyen işlem", href: `${orders}?tab=action`, icon: "clock", tone: "amber" },
  { value: "13", label: "Yapılacak görev", href: tasks, icon: "tasks", tone: "green" },
];

const agenda: DashAgendaItem[] = [
  { time: "09:30", sub: "7 sipariş", tone: "red", type: "Teslim kontrolü", title: "Teslim süresi geçen siparişleri inceleyin", copy: "En eski gecikme · SA260720001 · 24 Temmuz", action: "Siparişleri aç", href: `${orders}?tab=action`, primary: true },
  { time: "11:00", sub: "İçerik", tone: "amber", type: "İçerik yönetimi", title: "Eğitim içeriklerini kontrol edin", copy: "Güncellenmesi beklenen içerikler bulunuyor", action: "İçerikleri aç", href: "/editor/egitim-talepleri/egitim-listesi" },
  { time: "14:30", sub: "49 talep", tone: "blue", type: "Ek analiz", title: "Yeni ek analiz taleplerini sınıflandırın", copy: "Kapsam değerlendirmesi bekleyenler önce", action: "Talepleri aç", href: `${orders}?tab=active` },
];

const watchlist: DashWorkItem[] = [
  { code: "SA260720001 · Esra Öztürk", name: "Anket analizi", status: "Teslim tarihi geçti", tone: "red", next: "24 Temmuz · analizöre hatırlatın", href: order("SA260720001", "analyst") },
  { price: true, code: "TA260731002 · Tolga Uysal", name: "Yeni analiz talebi", status: "Ücretlendirme bekliyor", tone: "amber", next: "Teklif hazırlanmadı", href: order("TA260731002", "pricing") },
  { code: "SA260801009 · Barış Ünal", name: "Regresyon analizi ve yorumlama", status: "Teslime hazır", tone: "green", next: "Analizör raporu eklendi", href: order("SA260801009", "delivery") },
];

const updates: DashUpdate[] = [
  { id: "order", icon: "orders", title: "Yeni sipariş oluşturuldu", code: "SA260807003", context: "İstatistiksel veri analizi", when: "5 dakika önce", href: order("SA260807003"), unread: true },
  { id: "payment", price: true, icon: "card", title: "Havale bildirimi geldi", code: "DS260731008", context: "Dekont kontrolü bekliyor", when: "40 dakika önce", href: order("DS260731008", "payment"), unread: true },
  { id: "delivery", icon: "upload", title: "Analizör teslimat dosyası ekledi", code: "SA260801009", context: "Regresyon analizi", when: "Dün", href: order("SA260801009", "delivery") },
];

export default function EditorPage() {
  return (
    <AdminShell>
      <div className="cd-page cd-staff">
        <DashHead date="Cuma, 7 Ağustos 2026" title={<TimeGreeting name="Editör" />} summary={<>Bugün <strong>7 geciken teslim</strong> ve <strong>49 ek analiz talebi</strong> öncelikli görünüyor.</>} action={{ label: "Siparişler", href: orders, icon: "orders" }} />

        <DashStats label="Editör çalışma özeti" items={stats} />

        <section className="cd-grid">
          <DashAgenda id="editor-today-title" badge="7 Ağu" items={agenda} />
          <TaskPlanCard id="editor-plan-title" href={tasks} counts={{ todo: 13, doing: 1, done: 2 }} note="Bugün için 14 açık görev bulunuyor." />
        </section>

        <DashWorkList id="editor-watch-title" title="Takip edilmesi gerekenler" link={{ label: "Tüm siparişler", href: orders }} items={watchlist} />

        <DashUpdates id="editor-updates-title" items={updates} />
      </div>
    </AdminShell>
  );
}
