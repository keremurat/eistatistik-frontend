# Siparişler — `src/lib/api/orders.ts`

Kapsam: müşteri kendi siparişlerini, analizör kendisine atananları, personel (asistan/editör/yönetici) yetkisine göre
hepsini görür. `price` alanı yalnızca fiyat görmeye yetkili rollere gönderilir (README › Fiyat görünürlüğü).

## Sipariş özeti — `OrderSummary`

```json
{
  "code": "SA260723002",
  "title": "Yüksek lisans tezi veri analizi",
  "service_type": "statistical-analysis",
  "status_group": "active",
  "status_label": "Ek analiz görüşmesi",
  "status_detail": "Bugün · 14:30",
  "next_action": "Görüşmeye katıl",
  "delivery_option": "2 iş günü",
  "created_at": "2026-07-23T10:00:00+03:00",
  "updated_at": "2026-07-24T14:30:00+03:00",
  "customer": { "id": 12, "name": "Kerem Murat" },
  "analyst": { "id": 7, "name": "Naci Yılmaz" },
  "price": { "amount": "5000.00", "currency": "TRY", "paid": false }
}
```

- `service_type`: `statistical-analysis | power-analysis | mentoring | graphical-abstract | proforma-invoice | academic-mobile-app`
- `status_group`: `action` (müşteriden işlem bekleniyor) · `active` · `completed` · `cancelled` — ekran sekmeleri bununla süzer.

## Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /orders` | Liste. Filtre: `status_group`, `q`, `sort=newest\|oldest`, `page`, `per_page` | `siparis.listele` (müşteri: kendi) |
| `GET /orders/:code` | Tek sipariş özeti | `siparis.goruntule` |

Detay bölümlerinin uç noktaları (kalemler/dosyalar, yazışma, ödeme, teslimat, analizör, notlar, aktivite, arşiv, yeni
talep) aşağıda eklenir.
