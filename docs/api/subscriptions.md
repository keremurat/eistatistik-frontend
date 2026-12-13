# Abonelikler ve abonelik planı — `src/lib/api/subscriptions.ts`

Ekranlar: `/admin/abonelikler` (liste, `[id]` detay — salt okunur), `/admin/plan-ayarlari` (plan düzenleme).
Yetki: `diger.dashboard` (yönetici).

## Abonelik — `Subscription`

```json
{
  "id": 1,
  "customer": { "id": 10157, "name": "Kerem Murat" },
  "status": "active",
  "starts_on": "2026-01-12",
  "ends_on": "2027-01-12",
  "fee": { "amount": "2400.00", "currency": "TRY" },
  "payment_status": "paid"
}
```

- `status`: `active | passive | cancelled` (ekranda Aktif / Pasif / İptal).
- `payment_status`: `paid | pending | failed` (Ödendi / Bekliyor / Başarısız).
- `customer.id`: kullanıcı detayına bağlantı (`/admin/kullanici-yonetimi/:id`); hesap yoksa `null`.
- **Para:** `fee` yalnızca `price_visibility` açık rollere gönderilir; kapalı rollerde alan hiç yoktur (ekran "—" gösterir).

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /subscriptions` | Liste. Filtre: `status`, `payment_status`, `q` (müşteri adı), `page`, `per_page` | `diger.dashboard` |
| `GET /subscriptions/:id` | Tek abonelik | `diger.dashboard` |

Abonelik kayıtları ödeme akışıyla (satın alma/yenileme) oluşur; bu ekranlardan oluşturulmaz/silinmez.

## Plan — `SubscriptionPlan` (tekil kaynak)

```json
{
  "name": "Abonelik Planı",
  "description": "",
  "monthly_fee": { "amount": "2400.00", "currency": "TRY" },
  "on_sale": false,
  "active_subscriber_count": 42
}
```

- `on_sale`: açıkken plan müşterilere satın alınabilir.
- `active_subscriber_count`: sunucu hesaplar (salt okunur). Ekrandaki aylık gelir = `active_subscriber_count × monthly_fee` (satış açıkken).
- **Para:** `monthly_fee` yalnızca fiyat görmeye yetkili rollere gönderilir.

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /subscription-plan` | Plan | `diger.dashboard` |
| `PATCH /subscription-plan` | Güncelle: `name`, `description`, `monthly_fee`, `on_sale` → `{ data }` | `diger.dashboard` |

Doğrulama (422): `name` zorunlu; `monthly_fee.amount` ≥ 0.
