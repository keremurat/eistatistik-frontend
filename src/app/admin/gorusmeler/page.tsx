"use client";

import { use } from "react";
import { AdminShell } from "../AdminShell";
import { MeetingsBoard, meetingTabs, type BoardMeeting } from "../../components/MeetingsBoard";
import { pickParam, type PageSearchParams } from "../../../lib/queryState";

// Personel görüşmeler ekranı (yönetici / editör / asistan): bütün müşteri–analizör görüşmeleri; ortak MeetingsBoard.
const TODAY = "2026-08-03";

function staffMeetings(basePath: string): BoardMeeting[] {
  const order = (code: string) => `${basePath}/${code}?section=appointments`;
  return [
    { id: 1, date: "2026-08-03", time: "11:00", duration: "30 dk.", title: "Analiz öncesi değerlendirme", person: "Ece Güner · Analizör: Yasin Yıldırım", order: "PA260731006", note: "Örneklem ve hipotezler gözden geçirilecek.", href: order("PA260731006") },
    { id: 2, date: "2026-08-03", time: "14:30", duration: "45 dk.", title: "Ek analiz değerlendirmesi", person: "Kerem Murat · Analizör: Naci Yılmaz", order: "SA260723002", note: "Ek analiz kapsamı ve tez bulgularının yorumu.", href: order("SA260723002") },
    { id: 3, date: "2026-08-05", time: "10:50", duration: "30 dk.", title: "Power analizi kapsam görüşmesi", person: "Sina Saygılı · Analizör: Esra Öztürk", order: "PA260727004", note: "Etki büyüklüğü ve örneklem hesabı konuşulacak.", href: order("PA260727004") },
    { id: 4, date: "2026-08-07", time: "11:00", duration: "30 dk.", title: "Ek analiz değerlendirmesi", person: "Barış Ünal · Analizör: Naci Yılmaz", order: "EA260729004", note: "Ek analiz kapsamı ve teslim planı netleştirilecek.", href: order("EA260729004") },
    { id: 5, date: "2026-08-12", time: "12:11", duration: "45 dk.", title: "Yöntem ve kapsam görüşmesi", person: "Ada Duman · Analizör: Esra Öztürk", order: "PA260724006", note: "Regresyon modeli ve raporlama kapsamı.", href: order("PA260724006") },
    { id: 6, date: "2026-08-18", time: "14:00", duration: "30 dk.", title: "Sonuç sunumu", person: "Sena Lale · Analizör: Esra Öztürk", order: "PA260811002", note: "Power analizi sonuçları müşteriye sunulacak.", href: order("PA260811002") },
    { id: 7, date: "2026-07-31", time: "13:00", duration: "40 dk.", title: "Analiz sonuçları görüşmesi", person: "Hande Saygın · Analizör: Naci Yılmaz", order: "SA260728002", note: "Görüşme tamamlandı; notlar siparişe eklendi.", href: order("SA260728002") },
  ];
}

export function StaffMeetingsContent({ basePath, tab }: { basePath: string; tab: string | string[] | undefined }) {
  const meetings = staffMeetings(basePath);
  return <div className="orders-page analyst-meetings-page staff-meetings-page">
    <header className="orders-hero analyst-meetings-hero">
      <div><div className="orders-title"><h1>Görüşmeler</h1><span className="orders-count">{meetings.length} görüşme</span></div></div>
    </header>
    <MeetingsBoard meetings={meetings} today={TODAY} tab={pickParam(tab, meetingTabs, "all")} personLabel="Müşteri" searchPlaceholder="Görüşme, müşteri, analizör veya sipariş kodu ara…" />
  </div>;
}

export default function AdminMeetingsPage({ searchParams }: { searchParams: PageSearchParams }) {
  return <AdminShell><StaffMeetingsContent basePath="/admin/siparisler" tab={use(searchParams).tab} /></AdminShell>;
}
