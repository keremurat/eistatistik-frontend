# Eğitimler — `src/lib/api/education.ts`, `coursePurchases.ts`, `courseAdmin.ts`

Üç bölüm:

1. **Müşteri / analizör**: katalog, kurs detayı, kayıtlarım, ders ilerlemesi, kayıt yazışması, indirim kodu (`education.ts`).
2. **Personel** (asistan / editör / yönetici): satın alınan eğitimler, detay bölümleri, işlemler, yeni kayıt kataloğu,
   eğitim istekleri, arşiv (`coursePurchases.ts`).
3. **İçerik yönetimi**: eğitimler (dönemler), modüller, dersler, mentörlük ayarı (`courseAdmin.ts`).

Demo verisi: `src/lib/api/demo/education.ts` ve `src/lib/api/demo/educationContent.ts`.

**Fiyat görünürlüğü** (README): `price`, `payment`, `discount`, `total` alanları yalnızca `price_visibility` bayrağı o rol
için açıksa gönderilir (varsayılan yönetici + müşteri). Kapalı rollere alan **hiç** gönderilmez; bu rollerden gelen
`price` girdisi yok sayılır. **Kapsam**: müşteri yalnız kendi kayıtlarını (`/me/...`), personel izinlerine göre hepsini görür.

İzin anahtarları (`src/app/admin/rol-yonetimi/data.ts`):

| İzin | Anlam |
|---|---|
| `menu.egitim` | Eğitim menüsü / müşteri "Eğitimlerim" |
| `egitim.listele` | Kayıt ve içerik listeleri |
| `egitim.goruntule` | Kayıt / içerik detayı |
| `egitim.olustur` | Yeni kayıt, yeni eğitim/modül/ders |
| `egitim.guncelle` | Güncelleme, ödeme onayı, ürün atama, istek durumu, arşivden çıkarma |
| `egitim.sil` | Silme, iptal, iade |
| `egitim.yonetim` | Mentörlük ayarı ve içerik yönetimi ekranları |
| `egitim.icerik` | Ders içeriklerine erişim (video, doküman, ilerleme) |

Ortak tipler: `money = { "amount": "9000.00", "currency": "TRY" }`. Gösterim etiketleri (`*_label`) sunucuda Türkçe
üretilir (sipariş sözleşmesindeki `status_label` gibi).

---

## 1. Müşteri / analizör

### Katalog kursu — `CatalogCourse`

```json
{
  "id": 1, "slug": "5li-bir-arada", "title": "5’i Bir Arada",
  "description": "Temel veri analizinden meta analize uzanan kapsamlı eğitim paketi.",
  "format": "self_paced", "level": "Başlangıç–İleri", "tone": "blue",
  "access_label": "12 ay", "module_label": "5 modül", "duration_label": "41 saat",
  "viewer_state": "payment",
  "price": { "amount": "9000.00", "currency": "TRY" }
}
```

- `format`: `self_paced | live`. `tone`: kapak rengi `blue | navy | sand | green | purple | orange`.
- `viewer_state`: oturumdaki kullanıcıya göre `available` (satın alınabilir) · `payment` (kaydı var, ödeme bekliyor) · `owned`.

### Kurs detayı — `CourseDetail` (`CatalogCourse` + aşağıdakiler)

```json
{
  "cover": { "value": "5", "caption": "eğitim bir arada" },
  "lesson_count": 45, "video_hours": 41, "module_count": 5, "certificate": "Katılım sertifikası",
  "overview": { "headline": "…", "body": "…", "audience": ["Lisansüstü tez hazırlayan araştırmacılar"] },
  "modules": [{ "position": 1, "title": "Temel düzey veri analizi", "lesson_count": 8, "hours": 7 }],
  "enrollment": { "code": "TR260723010", "status": "payment_pending", "status_label": "Ödeme bekleniyor", "access_note": "Ödeme onayından sonra başlar" }
}
```

`enrollment` oturumdaki kullanıcının bu kurstaki kaydıdır (yoksa `null`). `status`: `payment_pending | active | cancelled`.
İçerik ve fatura sekmeleri `active` olmadıkça kilitlidir.

### Kayıt — `Enrollment`

```json
{
  "code": "TR260612004", "position": 1,
  "course": { "slug": "spss-uygulamali-veri-analizi", "title": "SPSS ile uygulamalı veri analizi", "kind_label": "Kendi hızında",
              "tone": "blue", "cover_lines": ["VERİ", "ANALİZİ"], "summary": "12 modül · 18 saat · 12 ay erişim" },
  "progress": { "percent": 64, "completed_lessons": 8, "total_lessons": 12 },
  "progress_label": "8 / 12 ders tamamlandı", "action_label": "Devam et",
  "next_lesson": { "id": 9, "title": "Çoklu regresyon ve model kontrolü" },
  "last_studied_at": "2026-07-24T10:24:00+03:00"
}
```

"Kaldığınız yerden" kartı `next_lesson` dolu olan ilk kayıttır; liste `last_studied_at` azalan sırada gelmelidir.

### Yazışma öğesi — `ThreadItem` (müşteri ve personel yazışmalarında aynı)

```json
[
  { "id": 2, "kind": "message", "author": { "name": "Naci Yılmaz", "initials": "NY", "side": "staff" }, "body": "…", "sent_at": "2026-07-24T09:21:00+03:00" },
  { "id": 1, "kind": "event", "title": "Eğitim kaydı oluşturuldu", "occurred_at": "2026-07-23T23:09:00+03:00",
    "details": [{ "label": "Eğitim", "value": "5’i Bir Arada" }, { "label": "Durum", "value": "Ödeme bekleniyor" }] }
]
```

`side`: `customer | staff`. Liste gösterim sırasıyla gelir; ekran gün başlıklarına kendisi böler.

### Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /courses` | Katalog. Filtre: `format`, `q` | herkes (oturum) · `menu.egitim` |
| `GET /courses/:slug` | Kurs detayı (+ kullanıcının kaydı) | `menu.egitim` |
| `GET /me/enrollments` | Kayıtlarım | `menu.egitim` (kendi) |
| `PATCH /me/enrollments/:code/lessons/:lesson_id/progress` | `{ progress: { completed, position_seconds } }` → `progress` | `egitim.icerik` (kendi, aktif kayıt) |
| `GET /me/enrollments/:code/messages` | Kayıt yazışması (`ThreadItem[]`) | kendi kaydı |
| `POST /me/enrollments/:code/messages` | `{ message: { body } }` → `ThreadItem` (message) | kendi kaydı |
| `POST /me/enrollments/:code/discount_quote` | `{ discount_code }` → `{ code, discount, total }`; geçersizse 422 `invalid_discount_code` | kendi kaydı |

Ödeme bildirimi (havale dekontu) ve kredi kartı yönlendirmesi ödeme sözleşmesinin konusudur (siparişlerle ortak ödeme
altyapısı); eğitim kaydı için aynı uç noktalar `enrollment` kodu ile kullanılmalıdır.

---

## 2. Personel: satın alınan eğitimler

### Kayıt — `CoursePurchase`

```json
{
  "code": "TR260731004",
  "student": { "id": 101, "name": "Bora Rona", "email": "beyza.can@example.com" },
  "course": { "id": 23, "title": "Modül 6. Meta Analizi Eğitimi", "format_label": "Kendi hızında eğitim" },
  "registered_at": "2026-07-31T12:36:00+03:00",
  "draft": false,
  "status": "pending",
  "access_label": "12 ay",
  "price": { "amount": "4000.00", "currency": "TRY" }
}
```

- `status`: `pending` (ödeme bekliyor) · `active` (erişim açık) · `cancelled`.
- `draft: true` + `student: null`: personelin "Yeni eğitim kaydı" kataloğundan açtığı, henüz kursiyere atanmamış kayıt.

### Kayıt detayı — `CoursePurchaseDetail` (`CoursePurchase` + bölümler, tek cevapta)

```json
{
  "certificate_note": "Eğitim tamamlandığında verilecek",
  "modules": [{ "position": 1, "title": "Meta analize giriş ve araştırma sorusu", "lesson_count": 5 }],
  "payment": { "method": null, "discount": { "amount": "0.00", "currency": "TRY" }, "discount_note": "Tanımlı indirim kodu yok" },
  "contents": [{ "id": 2, "title": "Temel kavramlar ve veri hazırlığı", "kind": "video", "count": 3, "duration_minutes": 47 }],
  "invoice": null,
  "tasks": [{ "id": 1, "title": "Ödeme hatırlatması gönder", "assignee": "eistatistik Analizör", "due_at": "2026-08-01T18:00:00+03:00", "done": true }],
  "activity": [{ "id": 2, "title": "Ücret tanımlandı", "occurred_at": "2026-07-31T12:41:00+03:00" }],
  "products": [{ "id": 4, "title": "Ek mentörlük saati", "kind": "mentorship_hours" }]
}
```

- `payment.method`: `null | transfer | card`. `payment` yalnızca fiyat görebilen rollere gelir.
- `contents[].kind`: `document | video`. `invoice`: `null | { id, number, url }`.
- `products[].kind`: `document | mentorship_hours | module`.

### Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /course_purchases` | Liste. Filtre: `status`, `course_title`, `q` (kod, kursiyer, e-posta, eğitim), `page`, `per_page` | `egitim.listele` |
| `GET /course_purchases/:code` | Detay + bütün bölümler | `egitim.goruntule` |
| `GET /course_purchases/:code/messages` | Yazışma (`ThreadItem[]`) | `egitim.goruntule` |
| `POST /course_purchases/:code/messages` | `{ message: { body } }` → `ThreadItem` | `egitim.guncelle` |
| `POST /course_purchases/:code/cancel` | `{ reason? }` — erişimi kapatır | `egitim.sil` |
| `DELETE /course_purchases/:code` | Kaydı siler (204) | `egitim.sil` |
| `POST /course_purchases/:code/archive` | Arşive taşır (204) | `egitim.guncelle` |
| `POST /course_purchases/:code/unarchive` | Arşivden çıkarır; erişimi otomatik açmaz (204) | `egitim.guncelle` |
| `POST` / `DELETE /course_purchases/:code/flag` | Personel işareti koy / kaldır (204) | `egitim.listele` |
| `POST /course_purchases/:code/payment/approve` | Havale/EFT onayı → erişim açılır, fatura süreci başlar; cevap detay | `egitim.guncelle` + fiyat görünürlüğü |
| `POST /course_purchases/:code/refund` | `{ refund: { amount, reason? } }` → detay | `egitim.sil` + fiyat görünürlüğü |
| `POST /course_purchases/:code/products` | `{ product: { kind, ref_id?, quantity? } }` → detay | `egitim.guncelle` |
| `GET /course_purchases/catalog` | Yeni kayıt kataloğu: `CatalogCourse` + `draft_purchase_code` (kursun açık taslak kaydı; yoksa sunucu oluşturur) | `egitim.olustur` |
| `GET /course_purchases/archive` | Arşiv. Filtre: `status`, `course_title`, `q` | `egitim.listele` |

**Arşiv kaydı — `ArchivedPurchase`**: `{ code, student, course, registered_at, access_starts_on: "2016-01-01",
access_ends_on: "2022-01-14", status: "cancelled" | "completed" | "expired", price? }`.

### Eğitim istekleri

**`CourseRequest`**: `{ id, user: { id, name, email }, owned_courses: ["Modül 1"], body, created_at, status: "new" | "reviewing" | "completed", review_note? }`.

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /course_requests` | Liste. Filtre: `status`, `q` | `egitim.listele` |
| `PATCH /course_requests/:id` | `{ course_request: { status, review_note } }` → kayıt | `egitim.guncelle` |

---

## 3. İçerik yönetimi

### Eğitim (dönem) — `AdminCourse`

```json
{
  "id": 23, "title": "Modül 6. Meta Analizi Eğitimi MAYIS 2026", "description": "Meta Analizi Eğitimi",
  "delivery_mode": "online", "quota": 30, "enrolled_count": 3, "flexible_quota": false, "status": "passive",
  "starts_on": "2026-05-16", "ends_on": "2026-05-17",
  "price": { "amount": "8500.00", "currency": "TRY" },
  "site_url": "https://eistatistik.com/meta-analizi-egitimi/", "live_url": "", "image_url": "",
  "module_tags": ["MODÜL 6"], "access_months": 12, "certificate": false
}
```

İstek gövdesi `{ course: { … } }` (`id`, `enrolled_count` hariç). Görsel yükleme: `multipart/form-data`, `files[]`
(README); cevaptaki `url` `image_url` olarak kaydedilir.

**Kayıtlı müşteri — `CourseEnrollee`**: `{ id, name, purchase_code, registered_at, phone, email, status_label }`.

### Modül — `AdminModule`

`{ id, name, site_url, description, documents_url, lesson_names: string[] | null }` — `lesson_names` modüle bağlı derslerin
adları; `null` ise dersler `lesson.module_name == module.name` eşleşmesiyle bulunur (sunucu her zaman dolu döndürebilir).
İstek gövdesi `{ module: { … } }`.

### Ders — `AdminLesson`

`{ id, title, description, module_name, video_urls: ["https://www.youtube.com/watch?v=…"], files: [{ name, size }] }`.
İstek gövdesi `{ lesson: { … } }`. Doküman yükleme: `multipart/form-data`, `files[]`, dosya başına en fazla 10 MB.

### Mentörlük ayarı — `MentorshipSettings`

`{ meeting_url: "https://meet.google.com/…", interval_minutes: 6, starts_at: "2026-08-12T12:00:00+03:00" }`.

### Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /admin/courses` | Liste. Filtre: `q`, `delivery_mode`, `status` | `egitim.listele` |
| `GET /admin/courses/:id` | Detay | `egitim.goruntule` |
| `POST /admin/courses` | Oluştur | `egitim.olustur` |
| `PATCH /admin/courses/:id` | Güncelle | `egitim.guncelle` |
| `DELETE /admin/courses/:id` | Sil (204) | `egitim.sil` |
| `GET /admin/courses/:id/enrollments` | Kayıtlı müşteriler (Excel dışa aktarımı) | `egitim.goruntule` |
| `GET /admin/modules/tags` | Eğitim formundaki modül etiketi önerileri (`string[]`) | `egitim.listele` |
| `GET /admin/modules` · `GET /admin/modules/:id` | Liste (`q`) / detay | `egitim.listele` / `egitim.goruntule` |
| `POST /admin/modules` · `PATCH /admin/modules/:id` · `DELETE /admin/modules/:id` | CRUD | `egitim.olustur` / `egitim.guncelle` / `egitim.sil` |
| `GET /admin/lessons` · `GET /admin/lessons/:id` | Liste (`q`, `module_name`) / detay | `egitim.listele` / `egitim.goruntule` |
| `POST /admin/lessons` · `PATCH /admin/lessons/:id` · `DELETE /admin/lessons/:id` | CRUD | `egitim.olustur` / `egitim.guncelle` / `egitim.sil` |
| `GET /admin/lessons/module_options` | Ders formundaki modül seçenekleri (`string[]`) | `egitim.listele` |
| `GET /admin/mentorship_settings` | Ayarı getir | `egitim.yonetim` |
| `PUT /admin/mentorship_settings` | `{ mentorship_settings: { … } }` → ayar | `egitim.yonetim` |

Doğrulama hataları 422 + `fields` (ör. `title: ["boş olamaz"]`, `meeting_url`, `interval_minutes`, `starts_at`).
