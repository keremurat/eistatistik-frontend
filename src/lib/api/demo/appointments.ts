// Demo randevu verisi (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/appointments.md).
import { demoCollection } from "../client";
import type { Appointment, AppointmentParticipants } from "../appointments";

export const demoAppointmentParticipants: AppointmentParticipants = {
  customers: [
    { id: 12, name: "Kerem Murat" },
    { id: 31, name: "Gaye Coşkun" },
    { id: 32, name: "E Yönetim" },
    { id: 33, name: "Nehir Ekinci" },
    { id: 34, name: "Umut Ünal" },
  ],
  assignees: [
    { id: 7, name: "Naci Yılmaz" },
    { id: 41, name: "Rabia Aktaş" },
    { id: 42, name: "Fatih Akar" },
    { id: 43, name: "Aliihsan Şükür" },
    { id: 44, name: "eistatistik Genel Analizör" },
  ],
};

const [kerem, gaye, , nehir, umut] = demoAppointmentParticipants.customers;
const [naci, rabia, fatih, aliihsan] = demoAppointmentParticipants.assignees;
const MEET = "https://meet.google.com/";

export const demoAppointmentSeed: Appointment[] = [
  { id: "RDV-2401", title: "Tez veri analizi kapsam görüşmesi", customer: kerem, assignee: naci, startsAt: "2026-07-28T14:30:00+03:00", endsAt: "2026-07-28T15:00:00+03:00", description: "Analiz kapsamı ve teslimat planı görüşüldü.", status: "completed", meetUrl: MEET },
  { id: "RDV-2402", title: "Power analizi ön değerlendirme", customer: gaye, assignee: rabia, startsAt: "2026-07-24T11:00:00+03:00", endsAt: "2026-07-24T11:30:00+03:00", description: "Örneklem ve etki büyüklüğü bilgileri değerlendirildi.", status: "completed", meetUrl: MEET },
  { id: "RDV-2403", title: "Online mentörlük görüşmesi", customer: nehir, assignee: fatih, startsAt: "2026-07-18T16:00:00+03:00", endsAt: "2026-07-18T17:00:00+03:00", description: "Araştırma yöntemi ve raporlama planı ele alındı.", status: "completed", meetUrl: MEET },
  { id: "RDV-2404", title: "Graphical Abstract içerik toplantısı", customer: umut, assignee: aliihsan, startsAt: "2026-07-11T10:00:00+03:00", endsAt: "2026-07-11T10:45:00+03:00", description: "Görsel anlatı ve teslim dosyaları değerlendirildi.", status: "completed", meetUrl: MEET },
];

/** Tarayıcıda kalıcı demo deposu (`eistatistik_demo_appointments`). */
export const demoAppointmentStore = demoCollection<Appointment>("appointments", demoAppointmentSeed);
