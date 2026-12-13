# Bildirimler — `src/lib/api/notifications.ts`

Üst bardaki zil (`components/NotificationMenu.tsx`), her rolde. `tools.notifications` bayrağı kapalıysa menü çizilmez
ve uç nokta 403 döner.

## Bildirim — `NotificationItem`

```json
{
  "id": "4821",
  "kind": "file_added",
  "title": "Raporunuza yeni dosya eklendi",
  "context": "Regresyon analizi",
  "order_code": "SA260721001",
  "created_at": "2026-07-24T09:18:00+03:00",
  "read": false,
  "price_related": false,
  "target": { "kind": "order", "code": "SA260721001", "section": "deliveries" }
}
```

- `kind`: `order_created | order_assigned | file_added | file_uploaded | delivery_added | message | meeting_scheduled |
  meeting_upcoming | calendar_updated | price_offer | payment_notice | user_registered | deadline_reminder |
  overdue_orders | task_plan`. İkon türe göre frontend'de seçilir.
- Satır alt metni: `order_code` çipi + `context` + ` · ` + göreli zaman (`created_at`'ten). Hatırlatma türlerinde
  (`meeting_scheduled`, `meeting_upcoming`, `deadline_reminder`, `overdue_orders`, `task_plan`) bağlam zamanı zaten
  taşıdığı için göreli zaman eklenmez.
- `target`: tıklanınca açılacak yer (`dashboard.md` › Hedef). Bağlantı URL olarak gönderilmez.
- `price_related: true` (teklif, ödeme, havale) bildirimler `price_visibility` bayrağı kapalı rollere **hiç gönderilmez**.

## Uç noktalar

| Uç nokta | Açıklama |
|---|---|
| `GET /notifications` | Son bildirimler, yeniden eskiye (menü ilk 20'yi gösterir; `page`, `per_page` desteklenir) |
| `PATCH /notifications/:id/read` | Tek bildirimi okundu işaretler → `204` |
| `POST /notifications/read_all` | Hepsini okundu işaretler → `204` |
