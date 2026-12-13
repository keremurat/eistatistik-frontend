// Kullanıcı yönetimi ekranlarının görünüm modeli. Veri `src/lib/api/users.ts` üzerinden gelir (docs/api/users.md);
// bu dosya yalnızca API kaydını ekranın Türkçe etiketlerine çevirir.

import {
  formatDateTime, formatDay,
  type LedgerEntry, type UserActivity, type UserEducationRequest, type UserOrder, type UserRole, type UserSummary, type UserUpdate,
} from "@/lib/api/users";
import { demoUserRecords } from "@/lib/api/demo/users";

export type KullaniciTur    = "Bireysel" | "Kurumsal";
export type KullaniciDurum  = "Aktif" | "Pasif";
export type KullaniciRol    = "Müşteri" | "Admin" | "Analist" | "Editör" | "Asistan";

export type Siparis = {
  kod: string;
  hizmet: string;
  tarih: string;
  tutar: number;
  durum: "yapiliyor" | "teslim" | "beklemede" | "iptal";
};

export type EgitimTalebi = {
  egitim: string;
  tarih: string;
  durum: "devam" | "tamamlandi" | "beklemede";
};

export type AktiviteKaydi = {
  tarih: string;
  islem: string;
  ip: string;
};

export type CariHareket = {
  tarih: string;
  aciklama: string;
  tutar: number;
  tur: "odeme" | "iade" | "borc";
};

export type Kullanici = {
  id: number;
  adSoyad: string;
  eposta: string;
  gsm: string;
  tur: KullaniciTur;
  durum: KullaniciDurum;
  rol: KullaniciRol;
  kayitTarihi: string;
  universite?: string;
  fakulte?: string;
  bolum?: string;
  il?: string;
  ilce?: string;
  adres?: string;
  siparisler: Siparis[];
  egitimTalepleri: EgitimTalebi[];
  aktivite: AktiviteKaydi[];
  cariHareketler: CariHareket[];
};

const ROLE_LABEL: Record<UserRole, KullaniciRol> = { customer: "Müşteri", admin: "Admin", analyzer: "Analist", editor: "Editör", asistan: "Asistan" };
const ROLE_KEY = Object.fromEntries(Object.entries(ROLE_LABEL).map(([key, label]) => [label, key])) as Record<KullaniciRol, UserRole>;
const ORDER_STATUS = { in_progress: "yapiliyor", delivered: "teslim", pending: "beklemede", cancelled: "iptal" } as const;
const COURSE_STATUS = { in_progress: "devam", completed: "tamamlandi", pending: "beklemede" } as const;
const LEDGER_KIND = { payment: "odeme", refund: "iade", debt: "borc" } as const;

export type UserTabs = { orders: UserOrder[]; educationRequests: UserEducationRequest[]; activities: UserActivity[]; ledger: LedgerEntry[] };

/** API kaydı (+ detay sekmeleri) → ekran modeli. */
export function toKullanici(user: UserSummary, tabs: Partial<UserTabs> = {}): Kullanici {
  return {
    id: user.id,
    adSoyad: user.name,
    eposta: user.email,
    gsm: user.phone,
    tur: user.accountType === "corporate" ? "Kurumsal" : "Bireysel",
    durum: user.status === "active" ? "Aktif" : "Pasif",
    rol: ROLE_LABEL[user.role],
    kayitTarihi: formatDay(user.registeredOn),
    universite: user.university,
    fakulte: user.faculty,
    bolum: user.department,
    il: user.city,
    ilce: user.district,
    adres: user.address,
    siparisler: (tabs.orders ?? []).map(order => ({ kod: order.code, hizmet: order.service, tarih: formatDay(order.orderedOn), tutar: Number(order.price?.amount ?? 0), durum: ORDER_STATUS[order.status] })),
    egitimTalepleri: (tabs.educationRequests ?? []).map(item => ({ egitim: item.course, tarih: formatDay(item.requestedOn), durum: COURSE_STATUS[item.status] })),
    aktivite: (tabs.activities ?? []).map(item => ({ tarih: formatDateTime(item.occurredAt), islem: item.action, ip: item.ip })),
    cariHareketler: (tabs.ledger ?? []).map(item => ({ tarih: formatDay(item.date), aciklama: item.description, tutar: Number(item.amount.amount), tur: LEDGER_KIND[item.kind] })),
  };
}

/** Ekran düzenleme formu → `PATCH /users/:id` gövdesi. */
export function toUserUpdate(user: Kullanici): UserUpdate {
  return {
    name: user.adSoyad, email: user.eposta, phone: user.gsm, role: ROLE_KEY[user.rol], status: user.durum === "Aktif" ? "active" : "passive",
    city: user.il, district: user.ilce, address: user.adres, university: user.universite, faculty: user.fakulte, department: user.bolum,
  };
}

/**
 * Eski içe aktarımlar için demo listesi (ör. `admin/abonelikler/[id]`). Yeni kod `listUsers()` kullanmalıdır.
 * @deprecated `src/lib/api/users.ts`
 */
export const KULLANICILAR: Kullanici[] = demoUserRecords.map(record => toKullanici(record.user, record));
