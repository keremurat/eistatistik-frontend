# Site içeriği — `src/lib/api/siteContent.ts`

Landing hizmetleri ve SEO sayfaları (`/admin/hizmetler`), anasayfa ayarları (`/admin/anasayfa-ayarlari`), sipariş formu
rehber adımları (`/admin/rehber-adimlari`). Yönetim yetkisi: `diger.dashboard` (yönetici). Herkese açık okuma uçları
landing ve sipariş formu içindir (oturum gerekmez / müşteri oturumu).

## Landing hizmeti — `LandingService`

```json
{
  "id": 1,
  "position": 1,
  "title": "İstatistiksel Veri Analizi ve Akademik Danışmanlık",
  "slug": "istatistiksel-veri-analizi",
  "summary": "Tez, makale ve projeler için …",
  "body": "Bilimsel araştırmaların başarısı …",
  "icon": "bar-chart-2",
  "video_url": "https://www.youtube.com/embed/…",
  "seo_description": "Yüksek lisans, doktora …",
  "active": true
}
```

- `slug`: `/hizmetler/<slug>`. Oluştururken gönderilir (frontend başlıktan üretir); sunucu benzersizleştirir. **Güncellemede değişmez** (`PATCH` gövdesinde yok sayılır).
- `icon`: Lucide ikon adı (metin). `video_url`: YouTube watch/shorts/embed adresi.
- Liste `position` artan sıradadır.

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /landing-services` | Liste. Filtre: `active`, `q`, `page`, `per_page` | `diger.dashboard` |
| `GET /landing-services/:id` | Tek kayıt | `diger.dashboard` |
| `POST /landing-services` | Oluştur (tüm alanlar, `slug` dahil) → `201` | `diger.dashboard` |
| `PATCH /landing-services/:id` | Güncelle (`slug` hariç) | `diger.dashboard` |
| `DELETE /landing-services/:id` | Sil → `204` | `diger.dashboard` |
| `GET /public/landing-services` | Landing: yalnız `active=true`, `position` sırası | herkese açık |
| `GET /public/landing-services/:slug` | Hizmet detay/SEO sayfası | herkese açık |

## Anasayfa ayarları — `HomeSettings` (tekil kaynak)

```json
{
  "hero": { "badge": "…", "title": "…", "description": "…", "primary_text": "…", "primary_url": "/giris", "secondary_text": "…", "secondary_url": "#platform" },
  "intro_video_url": "https://www.youtube.com/watch?v=…",
  "process": { "title": "…", "intro": "…", "steps": [{ "id": "step-1", "icon": "file-plus", "title": "Talep et", "description": "…", "video_url": "" }] },
  "educations": [{ "id": "education-1", "title": "…", "format": "online", "duration": "3 Gün", "price": "", "level": "Başlangıç", "cover_url": "", "description": "…" }],
  "corporate": { "title": "…", "description": "…", "benefits": "satır\nsatır", "button_text": "Teklif alın", "email": "info@eistatistik.com" },
  "contact": { "email": "…", "phone": "…", "address": "…", "instagram": "…", "linkedin": "", "x": "…", "facebook": "", "google_review": "" },
  "visibility": { "services": true, "blog": true, "faq": true, "reviews": true },
  "faqs": [{ "id": "faq-1", "question": "…", "answer": "…" }],
  "videos": ["https://www.youtube.com/watch?v=…"],
  "reviews": [{ "id": "review-1", "name": "Zeynep K.", "role": "…", "institution": "…", "quote": "…", "rating": "5", "avatar_url": "" }]
}
```

- Alt öğelerin `id` değerleri istemcinin ürettiği metinlerdir (sıra/anahtar için); sunucu olduğu gibi saklar.
- `format`: `online | yuz-yuze | hibrit`. `rating`: `"1"`–`"5"`.
- `educations[].price` serbest metin etikettir (landing kartı), sipariş tutarı değildir; fiyat görünürlüğü kuralına tabi değildir.
- Görsel alanları (`cover_url`, `avatar_url`) **URL string**'dir; bu ekranda dosya yükleme yoktur.
- Hizmet kartları burada değil sipariş türlerinde yönetilir (`docs/api/service-types.md`).

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /home-settings` | Ayarlar (kayıt yoksa varsayılanlar) | `diger.dashboard` |
| `PUT /home-settings` | Tamamını değiştir → `{ data }` | `diger.dashboard` |
| `GET /public/home-settings` | Landing için aynı belge | herkese açık |

## Rehber adımı — `GuideStep`

```json
{
  "id": 3,
  "title": "Dosyalarınızı ekleyin",
  "content": "**Ham veri** ve anket formunu yükleyin…",
  "service_codes": "SA,PA",
  "target": "#request-upload",
  "type": "tour",
  "direction": "bottom",
  "position": 1,
  "active": true,
  "images": [{ "name": "adim-1.png", "url": "https://cdn.eistatistik.com/guide/3/adim-1.png" }]
}
```

- `type`: `tour | modal`; `direction`: `bottom | top | left | right`; `position` ≥ 1.
- `service_codes`: virgülle ayrılmış hizmet kodları; boş = tüm hizmetler. `target`: tur adımının bağlandığı CSS seçicisi.
- `images`: en fazla 8 görsel. Dosyalar seçildiği anda `POST /guide-steps/uploads` (multipart `files[]`, PNG/JPEG/WEBP)
  ile yüklenir; dönen `{ name, url }` listesi kayıtla gönderilir.

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /guide-steps` | Liste, `position` sırası. Filtre: `active`, `q`, `page`, `per_page` | `diger.dashboard` |
| `GET /guide-steps/:id` | Tek adım | `diger.dashboard` |
| `POST /guide-steps` | Oluştur → `201` | `diger.dashboard` |
| `PATCH /guide-steps/:id` | Güncelle | `diger.dashboard` |
| `DELETE /guide-steps/:id` | Sil → `204` | `diger.dashboard` |
| `POST /guide-steps/uploads` | Görsel yükleme → `{ data: [dosya] }` | `diger.dashboard` |
| `GET /public/guide-steps?service_code=SA` | Sipariş formu: aktif adımlar | müşteri oturumu |

Doğrulama (422): `title`, `content` zorunlu; `position` ≥ 1; `images` ≤ 8.
