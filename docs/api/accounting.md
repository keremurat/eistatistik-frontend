# Proje muhasebesi — `src/lib/api/accounting.ts`

Kapsam: yönetici ekranı `/admin/proje-muhasebesi` (cari kayıt oluşturma). Para verisi içerdiği için yalnız yönetici
erişir: yetki `diger.dashboard` + `price_visibility` açık rol (editör menüsünde yoktur). Kapalı rollere 403.

## Kayıt — `AccountingEntry`

```json
{
  "id": 12,
  "project_name": "Tez analizi — Hacettepe",
  "direction": "incoming",
  "unit": "İstatistik birimi",
  "amount": { "amount": "4800.00", "currency": "TRY" },
  "user": { "id": 9002, "name": "NACİ YILMAZ" },
  "order_code": "SA260723002",
  "created_at": "2026-08-03T10:12:00+03:00"
}
```

- `direction`: `incoming` (Gelen) · `outgoing` (Giden). `order_code` isteğe bağlı (`null`).

## Uç noktalar

| Uç nokta | Açıklama |
|---|---|
| `GET /accounting_entries/users` | Kayıt açılabilecek kullanıcılar `[{ id, name }]` (personel) |
| `GET /accounting_entries` | Sayfalı liste, en yeni önce. Filtre: `direction`, `q` (proje adı, sipariş kodu), `page`, `per_page` |
| `POST /accounting_entries` | `{ project_name, direction, unit, amount: { amount, currency }, user_id, order_code }` → 201 `AccountingEntry`. 422 `fields` (`project_name`, `direction`, `amount` ≥ 0, `user_id`; `order_code` verilmişse var olmalı) |

Not: ekranda yalnızca kayıt oluşturma vardır; liste uç noktası raporlama ekranı için hazırdır.
