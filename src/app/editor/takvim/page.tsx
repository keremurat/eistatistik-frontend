import { AdminShell } from "../../admin/AdminShell";
import { CalendarContent } from "../../admin/takvim/page";

export default function EditorCalendarPage() {
  return <AdminShell>
    <div className="st-page">
      <header className="orders-hero"><div><div className="orders-title"><h1>Takvim</h1></div><p>Sipariş teslimleri, ek analizler ve müşteri görüşmeleri tek takvimde.</p></div></header>
      <CalendarContent basePath="/editor/siparisler" showOwner />
    </div>
  </AdminShell>;
}
