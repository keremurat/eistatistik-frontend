import { MenuIcon, type MenuIconName } from "./MenuIcon";

// Üst bar bağlantı ikonları: kabuğun tek ikon setine (`MenuIcon`, design.md §2.1) eşlenir; ayrı bir çizim ailesi yoktur.
type CustomerNavIconName = "overview" | "orders" | "education" | "services" | "manage" | "calendar" | "tasks" | "meetings" | "dashboard";

const mapped: Record<CustomerNavIconName, MenuIconName> = {
  overview: "home",
  orders: "orders",
  education: "education",
  services: "layers",
  manage: "manage",
  calendar: "calendar",
  tasks: "tasks",
  meetings: "video",
  dashboard: "dashboard",
};

export function CustomerNavIcon({ name, size = 18 }: { name: CustomerNavIconName; size?: number }) {
  return <MenuIcon name={mapped[name]} size={size} />;
}
