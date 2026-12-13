import { AssistantHeader } from "../AssistantHeader";
import { CalendarContent } from "../../admin/takvim/page";

export default function AssistantCalendarPage() {
  return <div className="app-shell customer-shell">
    <AssistantHeader />
    <main className="admin-dash assistant-calendar-main">
      <div className="st-page">
        <header className="orders-hero"><div><div className="orders-title"><h1>Takvim</h1></div><p>Sipariş teslimleri, ek analizler ve müşteri görüşmeleri tek takvimde.</p></div></header>
        <CalendarContent basePath="/asistan/siparisler" showOwner onePage />
      </div>
    </main>
  </div>;
}
