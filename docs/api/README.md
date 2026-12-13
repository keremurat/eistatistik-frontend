# eistatistik API sözleşmesi (Rails API-only)

Bu klasör frontend'in beklediği backend uç noktalarını tanımlar. Backend bu sözleşmeye göre yazılırsa frontend'i
bağlamak için yalnızca `NEXT_PUBLIC_DEMO_MODE=false` yapmak yeterlidir. Her kaynağın ayrıntısı kendi dosyasındadır
(aşağıdaki liste); bu dosya bütün uç noktalar için geçerli ortak kuralları anlatır.

## Ortak kurallar

| Konu | Kural |
|---|---|
| Kök adres | `/api/v1`. Frontend istekleri aynı kökten atar; Next.js `/api/*` isteklerini `API_BASE_URL`e yönlendirir. |
| Oturum | Çerez tabanlı oturum (`credentials: same-origin`). Giriş/çıkış: `docs/api/auth.md`. |
| CSRF | `GET /api/v1/auth/csrf` → `{ data: { csrf_token } }`. `POST/PATCH/PUT/DELETE` isteklerinde `X-CSRF-Token` başlığı. |
| Biçim | JSON, **snake_case** anahtarlar. Frontend gönderirken camelCase→snake_case, alırken snake_case→camelCase çevirir. |
| Cevap | Tek kayıt: `{ "data": { … } }`. Liste: `{ "data": [ … ], "meta": { "page": 1, "per_page": 20, "total": 46 } }`. |
| Boş cevap | `204 No Content` (ör. silme). |
| Hata | `{ "error": { "code": "not_found", "message": "Sipariş bulunamadı", "fields": { "title": ["boş olamaz"] } } }`. |
| Durum kodları | 401 oturum yok · 403 yetki yok · 404 yok · 422 doğrulama (`fields`) · 409 çakışma · 5xx sunucu. |
| Sayfalama | `?page=&per_page=`. Arama `?q=`. Filtreler kaynak dosyasında (ör. `?status_group=active`). |
| Tarih | ISO 8601, saat dilimiyle (`2026-07-24T14:30:00+03:00`). Sadece gün: `2026-07-24`. |
| Para | `{ "amount": "5000.00", "currency": "TRY" }` — tutar her zaman string ondalık. |
| Kimlik | Sayısal `id`; siparişlerde dışa açık kimlik `code` (`SA260723002`). |
| Dosya yükleme | `multipart/form-data`, alan adı `files[]`; cevapta dosya `{ id, name, size, content_type, url, uploaded_at, uploaded_by }`. |

## Yetki ve görünürlük (backend'in sorumluluğu)

- **Yetkiler** (`permissions`): kullanıcının rolü backend'de çözülür ve `GET /auth/me` cevabında `permissions` dizisi olarak
  gelir. Frontend menü ve sayfaları buna göre gizler; **asıl kontrol backend'dedir**: yetkisiz isteğe 403 döner.
  İzin anahtarları: `src/app/admin/rol-yonetimi/data.ts` (`ALL_PERMS`) ve `docs/api/roles.md`.
- **Fiyat görünürlüğü**: `price`, `amount`, ödeme alanları yalnızca `price_visibility` bayrağı o rol için açıksa
  gönderilir (varsayılan: yönetici + müşteri). Kapalı rollere bu alanlar **hiç** gönderilmez (gizlemek yetmez).
- **Özellik bayrakları ve menüler**: `docs/api/features.md`. Bayrağı kapalı bir sayfanın verisi de 403 döner.
- **Kapsam**: müşteri yalnız kendi kayıtlarını, analizör kendisine atananları görür; personel (asistan/editör/yönetici)
  yetkisine göre hepsini.

## Frontend tarafı (bilgi)

- Ortak istemci: `src/lib/api/client.ts` (`apiGet`, `apiSend`, `apiPage`, hata `ApiRequestError`).
- Her kaynak: `src/lib/api/<kaynak>.ts` — tipler + fonksiyonlar (`listOrders`, `getOrder`…). Demo modda aynı fonksiyonlar
  `src/lib/api/demo/<kaynak>.ts` içindeki veriyi döndürür; ekranlar demo/gerçek ayrımını bilmez.
- Ekran kancası: `useResource(() => listOrders(), [], { demoInitial })`; yükleniyor/hata için `ResourceStatus`.
- Yeni uç nokta eklenirken: önce burada kaynağın dosyasına yazılır, sonra `src/lib/api/<kaynak>.ts`'e fonksiyon eklenir.

## Kaynaklar

| Dosya | Kapsam |
|---|---|
| `auth.md` | Giriş, kayıt, doğrulama, çıkış, oturumdaki kullanıcı, CSRF |
| `roles.md` | Roller ve izinler |
| `orders.md` | Siparişler: liste, detay, kalemler/dosyalar, yazışma, ödeme, teslimat, analizör, notlar, aktivite, arşiv, yeni talep |
| `dashboard.md` | Rol anasayfası özeti; ortak `Target` (yönlendirme hedefi) biçimi |
| `notifications.md` | Bildirimler, okundu işaretleme |
| `favorites.md` | Favori siparişler |
| `features.md` | Özellik bayrakları ve menü bayrakları (rol bazında) |
| `meetings.md` | Görüşmeler (müşteri, analizör, personel) |
| `calendar.md` | Takvim olayları ve kişi filtresi |
| `appointments.md` | Randevular (yönetim) |
| `analytics.md` | Yönetici analitik paneli |
| `users.md` | Kullanıcılar: liste, detay, ekleme/düzenleme, durum |
| `settings.md` | Oturumdaki kullanıcının profil, fatura ve parola ayarları |
| `tasks.md` | Görev panoları, görevler, arşiv (siparişe bağlı görevler dahil) |
| `message-templates.md` | Mesaj şablonları |
| `bulk-messages.md` | Toplu mesaj gönderimi |
| `analyst-transfer.md` | Siparişlerin bir analizörden diğerine aktarımı |
| `accounting.md` | Proje muhasebesi |
| `announcements.md` | Duyurular (yönetim + aktif duyurular) |
| `newsletters.md` | Bültenler, bülten içerikleri, önizleme |
| `site-content.md` | Landing hizmetleri, anasayfa ayarları, rehber adımları (yönetim + herkese açık uçlar) |
| `analysis-templates.md` | Analiz şablonları |
| `service-types.md` | Sipariş / hizmet türleri |
| `favorite-categories.md` | Favori kategorileri |
| `discount-codes.md` | İndirim kodları |
| `subscriptions.md` | Abonelikler ve plan ayarları |
| `education.md` | Eğitim kataloğu, kayıtlar, satın alınan eğitimler, eğitim istekleri, eğitim/modül/ders yönetimi, mentörlük ayarı |
