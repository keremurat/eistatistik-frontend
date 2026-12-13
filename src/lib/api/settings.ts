// Hesap ayarları (docs/api/settings.md). Oturumdaki kullanıcı yalnızca kendi profilini, fatura bilgisini, parolasını
// ve bildirim tercihlerini okur/günceller (`/me/...`); başka kullanıcının kaydına bu uçlardan erişilmez.

import { apiGet, apiSend, demo, isDemoMode } from "./client";
import type { AccountRole } from "./auth";
import { demoCurrentUser } from "../demo";
import { demoBillingProfiles, demoNotificationPreferences, demoProfiles, demoProfileSeed, DEMO_PROFILE_IDS } from "./demo/settings";

export type AcademicLevel = "Lisans" | "Yüksek lisans" | "Doktora" | "Akademik yayın";

export type MyProfile = {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: AccountRole;
  /** Yalnızca müşteri hesaplarında doldurulur. */
  academicLevel: AcademicLevel | null;
  universityId: number | null;
  facultyId: number | null;
  department: string;
  updatedAt: string;
};

export type ProfileUpdate = Partial<Pick<MyProfile, "name" | "email" | "phone" | "academicLevel" | "universityId" | "facultyId" | "department">>;

export type BillingProfile = {
  type: "individual" | "corporate";
  nationalId: string;
  companyName: string;
  taxOffice: string;
  taxNumber: string;
  city: string;
  district: string;
  address: string;
};

export type PasswordChange = { currentPassword: string; password: string; passwordConfirmation: string };

export type NotificationChannel = "email" | "sms" | "in_app";
export type NotificationTopic = "orders" | "messages" | "meetings" | "education" | "campaigns";
export type NotificationPreferences = Record<NotificationTopic, Record<NotificationChannel, boolean>>;

/* ── Demo yardımcıları ─────────────────────────────────────────────────────── */

function demoRole(): AccountRole {
  const session = demoCurrentUser()?.role as AccountRole | undefined;
  if (session && session in DEMO_PROFILE_IDS) return session;
  if (typeof window === "undefined") return "musteri";
  const stored = localStorage.getItem("eistatistik_role");
  return stored && stored in DEMO_PROFILE_IDS ? stored as AccountRole : "musteri";
}

const demoProfileId = () => DEMO_PROFILE_IDS[demoRole()];

/* ── Uç noktalar ───────────────────────────────────────────────────────────── */

/** `GET /me/profile`. */
export function getMyProfile(): Promise<MyProfile> {
  if (isDemoMode) return demo(demoProfiles.find(demoProfileId()) ?? demoProfileSeed(demoRole()));
  return apiGet<MyProfile>("/me/profile");
}

/** Demo modda ilk boyama için rolün tohum profili. */
export const demoMyProfile = (role: AccountRole = "musteri") => demoProfileSeed(role);

/** `PATCH /me/profile` — 422 `fields` (ör. `email: ["kullanılıyor"]`). */
export function updateMyProfile(patch: ProfileUpdate): Promise<MyProfile> {
  if (isDemoMode) {
    const id = demoProfileId();
    const updatedAt = new Date().toISOString();
    if (!demoProfiles.find(id)) demoProfiles.create(demoProfileSeed(demoRole()));
    return demo(demoProfiles.update(id, { ...patch, updatedAt })!);
  }
  return apiSend<MyProfile>("PATCH", "/me/profile", patch);
}

/** `PATCH /me/password` — 204. Mevcut parola yanlışsa 422 `fields.current_password`. */
export function changeMyPassword(change: PasswordChange): Promise<void> {
  if (isDemoMode) return demo(undefined);
  return apiSend<void>("PATCH", "/me/password", change);
}

/** `GET /me/billing_profile` — müşteri fatura bilgileri. */
export function getMyBillingProfile(): Promise<BillingProfile> {
  if (isDemoMode) return demo(demoBillingProfiles.find(demoProfileId())?.profile ?? demoBillingProfiles.all()[0].profile);
  return apiGet<BillingProfile>("/me/billing_profile");
}

export const demoMyBillingProfile = () => demoBillingProfiles.seed;

/** `PATCH /me/billing_profile`. */
export function updateMyBillingProfile(patch: Partial<BillingProfile>): Promise<BillingProfile> {
  if (isDemoMode) {
    const id = demoProfileId();
    const current = demoBillingProfiles.find(id)?.profile ?? demoBillingProfiles.seed;
    const profile = { ...current, ...patch };
    demoBillingProfiles.save(id, profile);
    return demo(profile);
  }
  return apiSend<BillingProfile>("PATCH", "/me/billing_profile", patch);
}

/** `GET /me/notification_preferences`. */
export function getMyNotificationPreferences(): Promise<NotificationPreferences> {
  if (isDemoMode) return demo(demoNotificationPreferences);
  return apiGet<NotificationPreferences>("/me/notification_preferences");
}

/** `PATCH /me/notification_preferences` — yalnız değişen konu/kanallar gönderilir. */
export function updateMyNotificationPreferences(patch: Partial<NotificationPreferences>): Promise<NotificationPreferences> {
  if (isDemoMode) return demo({ ...demoNotificationPreferences, ...patch });
  return apiSend<NotificationPreferences>("PATCH", "/me/notification_preferences", patch);
}
