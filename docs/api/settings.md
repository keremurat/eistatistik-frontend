# Hesap ayarları — `src/lib/api/settings.ts`

Kapsam: oturumdaki kullanıcı **yalnızca kendi** kaydını okur/günceller (`/me/...`); kimlik oturumdan çözülür, gövdede
kullanıcı kimliği gönderilmez. Ekranlar: müşteri `/ayarlar` (hesap, akademik bilgiler, fatura, güvenlik) ve rol ayarları
`/admin|editor|analizor|asistan/ayarlar` (`RoleSettingsContent`: hesap bilgileri, güvenlik). Yetki: oturum yeterli.

## Profil — `MyProfile`

```json
{
  "id": 9001,
  "name": "Kerem Murat",
  "email": "kerem@example.com",
  "phone": "",
  "role": "musteri",
  "academic_level": "Yüksek lisans",
  "university_id": 412,
  "faculty_id": 9031,
  "department": "İstatistik",
  "updated_at": "2026-07-24T09:00:00+03:00"
}
```

- `role`: oturum rolü (`musteri | analizor | asistan | editor | admin`, `GET /auth/me` ile aynı).
- `academic_level`: `Lisans | Yüksek lisans | Doktora | Akademik yayın | null` — yalnızca müşteri.
- `university_id` / `faculty_id`: üniversite kataloğundaki kimlikler (`src/app/lib/universityCatalog.ts`); `department` serbest metin.
  Katalog yüklenemezse frontend yalnızca `department` gönderir.
- `updated_at` her başarılı güncellemede değişir (frontend formu bununla yeniler).

## Fatura bilgisi — `BillingProfile` (müşteri)

```json
{
  "type": "individual",
  "national_id": "12345678901",
  "company_name": "",
  "tax_office": "",
  "tax_number": "",
  "city": "Samsun",
  "district": "Atakum",
  "address": "…"
}
```

- `type=individual` → `national_id` 11 hane zorunlu. `type=corporate` → `company_name` ve `tax_number` zorunlu.

## Bildirim tercihleri — `NotificationPreferences`

```json
{
  "orders":    { "email": true,  "sms": false, "in_app": true },
  "messages":  { "email": true,  "sms": false, "in_app": true },
  "meetings":  { "email": true,  "sms": true,  "in_app": true },
  "education": { "email": true,  "sms": false, "in_app": true },
  "campaigns": { "email": false, "sms": false, "in_app": true }
}
```

## Uç noktalar

| Uç nokta | Açıklama |
|---|---|
| `GET /me/profile` | `MyProfile` |
| `PATCH /me/profile` | Gövde (isteğe bağlı): `name, email, phone, academic_level, university_id, faculty_id, department`. Cevap `MyProfile`. 422 `fields` (ör. `email: ["kullanılıyor"]`). E-posta değişimi doğrulama gerektiriyorsa backend yeni adrese doğrulama gönderir ve `email` eski değerde kalır. |
| `PATCH /me/password` | `{ current_password, password, password_confirmation }` → 204. Yanlış mevcut parola: 422 `fields.current_password`; politika ihlali: 422 `fields.password`. Başarıda diğer oturumlar sonlandırılabilir. |
| `GET /me/billing_profile` | `BillingProfile` (yalnız müşteri; diğer roller 403) |
| `PATCH /me/billing_profile` | Kısmi `BillingProfile`; cevap tam kayıt. 422 `fields` |
| `GET /me/notification_preferences` | `NotificationPreferences` |
| `PATCH /me/notification_preferences` | Yalnızca değişen konu/kanallar; cevap tam kayıt |

Notlar
- Bildirim tercihleri için ayar ekranında henüz bölüm yok; fonksiyonlar (`getMyNotificationPreferences`,
  `updateMyNotificationPreferences`) hazırdır.
- İstemci doğrulamaları (e-posta biçimi, parola ≥ 6, TC 11 hane) yalnızca kullanıcı deneyimi içindir; asıl kural backend'dedir.
