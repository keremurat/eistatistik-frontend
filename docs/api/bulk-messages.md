# Toplu mesaj — `src/lib/api/bulkMessages.ts`

Kapsam: yönetici ekranı `/admin/toplu-mesaj`. Sipariş türü, durumu ve tarih aralığıyla hedef siparişler süzülür; mesaj bu
siparişlerin müşterilerine (ya da seçilen tek siparişin müşterisine) yazışma + isteğe bağlı e-posta olarak gönderilmek üzere
**kuyruğa** alınır. Yetki: `kullanici.whatsapp` (Toplu Mesaj).

## Filtre seçenekleri — `GET /bulk_messages/options`

```json
{
  "order_types":    [{ "value": "spss", "label": "SPSS Analizi" }],
  "order_statuses": [{ "value": "teslim", "label": "Teslim Edildi" }]
}
```

`order_types` sipariş türleri yönetimiyle aynı kaynaktır. "Tümü" seçeneğini frontend ekler (gönderilmez).

## Hedef kitle — `GET /bulk_messages/audience`

Sorgu: `order_type`, `order_status`, `from`, `to` (gün, `2026-12-14`; sipariş oluşturma tarihi, iki uç dahil). Boş filtre = hepsi.

```json
{
  "data": {
    "orders": [{ "code": "DS120325001", "customer_name": "Bora Yalçın", "order_type": "spss", "status": "teslim" }],
    "total": 8
  }
}
```

`orders` en fazla 200 kayıt döner (seçim listesi için); `total` filtreye uyan tüm siparişlerin sayısıdır.

## Gönderim — `POST /bulk_messages`

```json
{
  "order_type": "spss",
  "order_status": "teslim",
  "from": "2026-12-01",
  "to": "2026-12-14",
  "order_code": null,
  "notify_by_email": true,
  "message": "Merhaba, …"
}
```

- `order_code` verilirse yalnızca o siparişin müşterisine gider; yoksa filtreye uyan bütün siparişlerin müşterilerine
  (müşteri başına tek mesaj).
- Cevap **202**: `{ "data": { "id": 51, "status": "queued", "recipient_count": 8, "queued_at": "…" } }`.
- 422: `fields.message` (boş), alıcı yoksa `code: "empty_audience"`.
- Gönderim arka plan işiyle yapılır; durum takibi gerekirse `GET /bulk_messages/:id` (`queued | sending | sent | failed`) önerilir.
