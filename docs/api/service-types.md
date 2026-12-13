# Sipariş (hizmet) türleri — `src/lib/api/serviceTypes.ts`

Yönetim: `/admin/siparis-turleri` (liste, ekle, `[id]` düzenle). Yetki: `siparis.dashboard`. Sipariş formu ve landing
hizmet kartları bu kaynağı okur (herkese açık katalog ucu aşağıda).

## Sipariş türü — `ServiceType`

```json
{
  "id": 1,
  "code": "SA",
  "title": "İstatistiksel Veri Analizi",
  "description": "",
  "order": 1,
  "status": "active",
  "initial_fee": { "amount": "0.00", "currency": "TRY" },
  "help_video": "https://www.youtube.com/watch?v=…",
  "delivery_times": [{ "label": "12 saat", "value": "1.5" }, { "label": "2 iş günü", "value": "1.0" }],
  "delivery_types": [{ "label": "Standart", "value": "1.0" }],
  "logo_url": "https://cdn.eistatistik.com/services/sa.png",
  "automatic_pricing": false
}
```

- `code`: benzersiz, büyük harf, ≤ 8 karakter (409/422 çakışmada `fields.code`). `order` ≥ 1, küçük önce.
- `status`: `active | passive`.
- `delivery_times` / `delivery_types`: etiket + değer satırları; `value` fiyat katsayısıdır (string ondalık).
- `logo_url`: **URL string** (yükleme yok; adres elle girilir).
- **Fiyat alanları:** `initial_fee` yalnızca `price_visibility` bayrağı açık rollere gönderilir; kapalı rollerde alan hiç
  yoktur. `delivery_*[].value` katsayıları ve `automatic_pricing` yalnızca yönetim ucunda (`siparis.dashboard`) döner,
  herkese açık katalogda gönderilmez.

## Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /service-types` | Liste, `order` sırası. Filtre: `status`, `q`, `page`, `per_page` | `siparis.dashboard` |
| `GET /service-types/:id` | Tek tür | `siparis.dashboard` |
| `POST /service-types` | Oluştur (tüm alanlar) → `201` | `siparis.dashboard` |
| `PATCH /service-types/:id` | Güncelle | `siparis.dashboard` |
| `DELETE /service-types/:id` | Sil → `204`; siparişi olan tür silinemez → `409` | `siparis.dashboard` |
| `GET /public/service-types` | Sipariş formu/landing kataloğu: yalnız `active`, alanlar `id, code, title, description, help_video, logo_url, delivery_times[].label, delivery_types[].label` | herkese açık |

Doğrulama (422): `code`, `title` zorunlu; `order` ≥ 1; `initial_fee.amount` ≥ 0.
