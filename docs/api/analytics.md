# Yönetici analitik paneli — `src/lib/api/analytics.ts`

Ekran `/admin/dashboard` (`AdminAnalyticsSection`). Yetki `menu.dashboard`; `profile.dashboard` bayrağı. Gelir ve tutar
alanları yalnız `price_visibility` açık rollere gönderilir (yönetici kilitli açık).

## `GET /analytics`

Filtre: `period=all|month|year|custom` (custom için `from`, `to` gün), `analyst_id`, `service_type`
(`statistical-analysis | power-analysis | proforma-invoice | mentoring | validity-reliability | statistical-consulting | graphical-abstract`).
Bütün değerler aynı kapsamdan hesaplanır (KPI, grafikler, son siparişler).

```json
{
  "data": {
    "revenue": { "amount": "1420800.00", "currency": "TRY" },
    "orders_total": 14008,
    "active_orders": 82,
    "pricing_pending": 4,
    "attention": { "overdue": 13, "due_soon": 44, "pricing_pending": 4, "on_time_rate": "83.4" },
    "monthly": [{ "month": "2025-09", "orders": 186, "revenue": { "amount": "1310000.00", "currency": "TRY" } }],
    "analyst_performance": [{ "analyst": { "id": 10, "name": "eistatistik Genel Analizör" }, "total": 2549, "delivered": 2507 }],
    "recent_orders": [{
      "code": "SA260723011", "title": "Doktora tezi analizi", "customer_name": "Kerem Murat",
      "service_type": "statistical-analysis", "service_label": "İstatistiksel veri analizi",
      "status_group": "active", "status_label": "Ücretlendirildi",
      "price": { "amount": "5000.00", "currency": "TRY" }, "created_at": "2026-07-23T10:00:00+03:00"
    }]
  }
}
```

- `revenue`: seçili dönemde ödemesi tamamlanan tutar. `monthly`: son 12 ay (`YYYY-MM`), sipariş adedi ve gelir.
- `attention.on_time_rate`: yüzde, string ondalık.
- `recent_orders[].price`: tutarsız siparişte (ör. proforma) `null`. `status_group` sipariş sözleşmesindeki gruptur.
- `analyst_performance`: toplam / teslim edilen sipariş; `analyst_id` verilirse yalnız o kişi.

## `GET /analytics/filters`

```json
{ "data": { "analysts": [{ "id": 1, "name": "Esra Öztürk" }], "services": [{ "key": "statistical-analysis", "label": "İstatistiksel veri analizi" }] } }
```
