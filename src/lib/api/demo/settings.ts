// Demo hesap ayarları (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/settings.md).
import { demoCollection } from "../client";
import type { AccountRole } from "../auth";
import type { BillingProfile, MyProfile, NotificationPreferences } from "../settings";

/** Demo hesap kimlikleri (`src/lib/demo.ts` `DEMO_ACCOUNTS`). */
export const DEMO_PROFILE_IDS: Record<AccountRole, number> = { musteri: 9001, analizor: 9002, asistan: 9003, editor: 9004, admin: 9005 };

const UPDATED_AT = "2026-07-24T09:00:00+03:00";
const base = { phone: "", academicLevel: null, universityId: null, facultyId: null, department: "", updatedAt: UPDATED_AT } as const;

const SEED: MyProfile[] = [
  { ...base, id: 9001, role: "musteri", name: "Kerem Murat", email: "kerem@example.com" },
  { ...base, id: 9002, role: "analizor", name: "Naci Yılmaz", email: "analizor@eistatistik.com" },
  { ...base, id: 9003, role: "asistan", name: "eistatistik Asistan", email: "asistan@eistatistik.com" },
  { ...base, id: 9004, role: "editor", name: "eistatistik Editör", email: "editor@eistatistik.com" },
  { ...base, id: 9005, role: "admin", name: "Kerem Murat", email: "admin@eistatistik.com" },
];

/** `GET /me/profile` — rol başına demo profil; değişiklikler tarayıcıda saklanır. */
export const demoProfiles = demoCollection<MyProfile>("profiles", SEED);
export const demoProfileSeed = (role: AccountRole) => SEED.find(profile => profile.role === role) ?? SEED[0];

const BILLING_SEED: BillingProfile = { type: "individual", nationalId: "", companyName: "", taxOffice: "", taxNumber: "", city: "", district: "", address: "" };
const billing = demoCollection<{ id: number; profile: BillingProfile }>("billing_profiles", [{ id: 9001, profile: BILLING_SEED }]);

/** `GET /me/billing_profile`. */
export const demoBillingProfiles = {
  seed: BILLING_SEED,
  all: billing.all,
  find: billing.find,
  save: (id: number, profile: BillingProfile) => { if (billing.find(id)) billing.update(id, { profile }); else billing.create({ id, profile }); },
};

const on = { email: true, sms: false, in_app: true };
/** `GET /me/notification_preferences`. */
export const demoNotificationPreferences: NotificationPreferences = {
  orders: on, messages: on, meetings: { email: true, sms: true, in_app: true }, education: on, campaigns: { email: false, sms: false, in_app: true },
};
