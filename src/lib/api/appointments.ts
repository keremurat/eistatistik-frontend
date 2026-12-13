// Randevular (docs/api/appointments.md): yönetim ekranı `/admin/randevular` için CRUD. Yetki `diger.takvim`.
// Demo modda kayıtlar tarayıcıda (`demoCollection`) tutulur.

import { apiGet, apiSend, demo, demoNotFound, isDemoMode } from "./client";
import type { Person } from "./meetings";
import { demoAppointmentParticipants, demoAppointmentSeed, demoAppointmentStore } from "./demo/appointments";

export type AppointmentStatus = "planned" | "completed" | "cancelled";

export type Appointment = {
  id: string;
  title: string;
  customer: Person;
  assignee: Person;
  startsAt: string;
  endsAt: string;
  description: string;
  status: AppointmentStatus;
  meetUrl?: string | null;
};

export type AppointmentInput = {
  title: string;
  customerId: number;
  assigneeId: number;
  startsAt: string;
  endsAt: string;
  description: string;
  status?: AppointmentStatus;
};

export type AppointmentParticipants = { customers: Person[]; assignees: Person[] };

export function listAppointments(): Promise<Appointment[]> {
  if (isDemoMode) return demo(demoAppointmentStore.all());
  return apiGet<Appointment[]>("/appointments");
}

/** Demo ilk boyama: tohum veri (sunucu çıktısıyla aynı; tarayıcıdaki kayıtlar ardından `listAppointments` ile gelir). */
export const demoAppointments = () => demoAppointmentSeed;

export function getAppointment(id: string): Promise<Appointment> {
  if (isDemoMode) {
    const record = demoAppointmentStore.find(id);
    return record ? demo(record) : Promise.reject(demoNotFound("Randevu"));
  }
  return apiGet<Appointment>(`/appointments/${encodeURIComponent(id)}`);
}

export const demoAppointment = (id: string) => demoAppointmentSeed.find(item => item.id === id);

const people = (input: AppointmentInput) => {
  const customer = demoAppointmentParticipants.customers.find(item => item.id === input.customerId);
  const assignee = demoAppointmentParticipants.assignees.find(item => item.id === input.assigneeId);
  if (!customer || !assignee) throw demoNotFound(customer ? "Atanan kişi" : "Müşteri");
  return { customer, assignee };
};

export function createAppointment(input: AppointmentInput): Promise<Appointment> {
  if (isDemoMode) {
    return Promise.resolve().then(() => demoAppointmentStore.create({
      id: `RDV-${Date.now()}`, title: input.title, ...people(input), startsAt: input.startsAt, endsAt: input.endsAt,
      description: input.description, status: input.status ?? "planned", meetUrl: "https://meet.google.com/",
    }));
  }
  return apiSend<Appointment>("POST", "/appointments", input);
}

export function updateAppointment(id: string, input: AppointmentInput): Promise<Appointment> {
  if (isDemoMode) {
    return Promise.resolve().then(() => {
      const updated = demoAppointmentStore.update(id, { title: input.title, ...people(input), startsAt: input.startsAt, endsAt: input.endsAt, description: input.description, status: input.status });
      if (!updated) throw demoNotFound("Randevu");
      return updated;
    });
  }
  return apiSend<Appointment>("PATCH", `/appointments/${encodeURIComponent(id)}`, input);
}

/** Randevuyu iptal eder (kayıt silinmez, durumu `cancelled` olur). */
export function cancelAppointment(id: string): Promise<Appointment> {
  if (isDemoMode) {
    const updated = demoAppointmentStore.update(id, { status: "cancelled" });
    return updated ? demo(updated) : Promise.reject(demoNotFound("Randevu"));
  }
  return apiSend<Appointment>("POST", `/appointments/${encodeURIComponent(id)}/cancel`);
}

/** Form seçenekleri: müşteriler ve atanabilecek ekip üyeleri. */
export function listAppointmentParticipants(): Promise<AppointmentParticipants> {
  if (isDemoMode) return demo(demoAppointmentParticipants);
  return apiGet<AppointmentParticipants>("/appointments/participants");
}

export const demoParticipants = () => demoAppointmentParticipants;
