"use client";

import { AssistantHeader } from "./AssistantHeader";
import { TimeGreeting } from "../components/TimeGreeting";
import { DashAgenda, DashHead, DashStats, DashUpdates, DashWorkList, TaskPlanCard, type DashAgendaItem, type DashStat, type DashUpdate, type DashWorkItem } from "../components/home/DashboardParts";

const orders = "/asistan/siparisler";
const order = (code: string, section?: string) => `${orders}/${code}${section ? `?section=${section}` : ""}`;

const stats: DashStat[] = [
  { value: "27", label: "Aktif sipariş", href: `${orders}?tab=active`, icon: "orders" },
  { value: "7", label: "Bekleyen işlem", href: `${orders}?tab=action`, icon: "clock", tone: "amber" },
  { value: "13", label: "Yapılacak görev", href: "/asistan/yonetim/gorev-listesi", icon: "tasks", tone: "green" },
];

const agenda: DashAgendaItem[] = [
  { time: "09:30", sub: "10 sipariş", tone: "red", type: "Teslim kontrolü", title: "Teslim süresi geçen siparişleri inceleyin", copy: "En eski gecikme · SA260720001 · 24 Temmuz", action: "Siparişleri aç", href: `${orders}?tab=action`, primary: true },
  { time: "11:00", sub: "3 mesaj", tone: "amber", type: "Müşteri yanıtı", title: "Yanıt bekleyen yazışmaları kontrol edin", copy: "En eski mesaj · SA260803014 · 6 Ağustos 19:03", action: "Yazışmayı aç", href: order("SA260803014", "messages") },
  { time: "14:30", sub: "53 talep", tone: "blue", type: "Ek analiz", title: "Yeni ek analiz taleplerini sınıflandırın", copy: "Kapsam değerlendirmesi bekleyenler önce", action: "Talepleri aç", href: `${orders}?tab=active` },
];

const watchlist: DashWorkItem[] = [
  { code: "SA260720001 · Esra Öztürk", name: "Anket analizi", status: "Teslim tarihi geçti", tone: "red", next: "24 Temmuz · analizöre hatırlatın", href: order("SA260720001", "analyst") },
  { price: true, code: "TA260731002 · Tolga Uysal", name: "Yeni analiz talebi", status: "Ücretlendirme bekliyor", tone: "amber", next: "Teklif hazırlanmadı", href: order("TA260731002", "pricing") },
  { code: "SA260803014 · Kerem Murat", name: "Yüksek lisans tezi veri analizi", status: "Müşteri yanıtı", tone: "blue", next: "Son mesaj · 6 Ağustos 19:03", href: order("SA260803014", "messages") },
];

const updates: DashUpdate[] = [
  { id: "reply", icon: "message", title: "Müşteri yeni yanıt gönderdi", code: "SA260803014", context: "Kerem Murat", when: "12 dakika önce", href: order("SA260803014", "messages"), unread: true },
  { id: "payment", price: true, icon: "card", title: "Havale bildirimi geldi", code: "DS260731008", context: "Dekont kontrolü bekliyor", when: "40 dakika önce", href: order("DS260731008", "payment"), unread: true },
  { id: "delivery", icon: "upload", title: "Analizör teslimat dosyası ekledi", code: "SA260801009", context: "Regresyon analizi", when: "Dün", href: order("SA260801009", "delivery") },
];

export default function AssistantHomePage() {
  return (
    <div className="app-shell customer-shell">
      <a className="skip-link" href="#assistant-main">İçeriğe geç</a>
      <AssistantHeader />

      <main id="assistant-main" className="dashboard cd-page">
        <DashHead date="Cuma, 7 Ağustos 2026" title={<TimeGreeting name="Asistan" />} summary={<>Bugün <strong>10 geciken teslim</strong> ve <strong>3 müşteri yanıtı</strong> öncelikli görünüyor.</>} action={{ label: "Siparişler", href: orders, icon: "orders" }} />

        <DashStats label="Asistan operasyon özeti" items={stats} />

        <section className="cd-grid">
          <DashAgenda id="assistant-today-title" badge="7 Ağu" items={agenda} />
          <TaskPlanCard id="assistant-plan-title" href="/asistan/yonetim/gorev-listesi" counts={{ todo: 13, doing: 1, done: 63 }} note="Bugün için 14 açık görev bulunuyor." />
        </section>

        <DashWorkList id="assistant-watch-title" title="Takip edilmesi gerekenler" link={{ label: "Tüm siparişler", href: orders }} items={watchlist} />

        <DashUpdates id="assistant-updates-title" items={updates} />
      </main>
    </div>
  );
}
