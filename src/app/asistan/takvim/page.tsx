import { AssistantHeader } from "../AssistantHeader";
import { CalendarContent } from "../../admin/takvim/page";

export default function AssistantCalendarPage() {
  return <div className="app-shell customer-shell">
    <AssistantHeader />
    <main className="admin-dash assistant-calendar-main">
      <CalendarContent role="asistan" />
    </main>
  </div>;
}
