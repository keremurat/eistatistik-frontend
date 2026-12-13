# Randevular — `src/lib/api/appointments.ts`

Yönetim ekranı `/admin/randevular` (liste), `/ekle` (oluştur), `/:id` (düzenle / iptal). Yetki `diger.takvim`;
`manage.randevular` bayrağı kapalıysa 403.

## Randevu — `Appointment`

```json
{
  "id": "RDV-2401",
  "title": "Tez veri analizi kapsam görüşmesi",
  "customer": { "id": 12, "name": "Kerem Murat" },
  "assignee": { "id": 7, "name": "Naci Yılmaz" },
  "starts_at": "2026-07-28T14:30:00+03:00",
  "ends_at": "2026-07-28T15:00:00+03:00",
  "description": "Analiz kapsamı ve teslimat planı görüşüldü.",
  "status": "completed",
  "meet_url": "https://meet.google.com/abc-defg-hij"
}
```

- `status`: `planned | completed | cancelled`. Liste sekmeleri: Yaklaşan = `planned` ve `ends_at` gelecekte; Geçmiş = diğerleri.
- `meet_url` backend'de üretilir (Google Meet).

## Uç noktalar

| Uç nokta | İstek | Cevap |
|---|---|---|
| `GET /appointments` | — | `{ data: [Appointment] }` |
| `GET /appointments/:id` | — | `{ data: Appointment }` · yoksa 404 |
| `POST /appointments` | `{ title, customer_id, assignee_id, starts_at, ends_at, description, status? }` | `201 { data: Appointment }` |
| `PATCH /appointments/:id` | aynı alanlar (+ `status`) | `{ data: Appointment }` |
| `POST /appointments/:id/cancel` | — | `{ data: Appointment }` (`status: cancelled`; kayıt silinmez) |
| `GET /appointments/participants` | — | `{ data: { customers: [{ id, name }], assignees: [{ id, name }] } }` |

Doğrulama (422 `fields`): `title`, `customer_id`, `assignee_id`, `starts_at`, `ends_at` zorunlu; `ends_at > starts_at`.
