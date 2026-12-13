# Rol anasayfası — `src/lib/api/dashboard.ts`

Ekranlar: müşteri `/dashboard`, analizör `/analizor`, asistan `/asistan`, editör `/editor`, yönetici `/admin`.
Tek uç nokta, oturumdaki role göre doldurulmuş tek şekil döner; rolde olmayan bölümler gönderilmez.

## Hedef — `Target` (bütün kaynaklarda ortak)

Backend URL göndermez; bir satırın tıklanınca açacağı yeri tarif eder. Frontend `src/lib/api/targets.ts` › `hrefFor(target, rol)`
ile rolün adresine çevirir (müşteri `/siparislerim/:code`, analizör `/analizor/islerim/:code`, personel `/<rol>/siparisler/:code`).

| `kind` | Alanlar | Örnek |
|---|---|---|
| `order` | `code`, `section?` | `{ "kind": "order", "code": "SA260721001", "section": "messages" }` |
| `orders` | `tab?` (liste sekmesi) | `{ "kind": "orders", "tab": "active" }` |
| `meetings` | `tab?` (`today \| upcoming \| completed`) | `{ "kind": "meetings", "tab": "upcoming" }` |
| `calendar` · `tasks` · `users` · `education_content` · `education_purchases` · `home` | — | `{ "kind": "tasks" }` |
| `appointment` | `id` | `{ "kind": "appointment", "id": "RDV-2401" }` |

`section` değerleri sipariş detayının bölümleridir (müşteri `files|payment|messages|deliveries|appointments`; personel
`overview|items|pricing|payment|messages|analyst|delivery|appointments`); `tab` değerleri rolün sipariş listesi sekmeleridir.

## `GET /dashboard`

```json
{
  "data": {
    "date": "2026-07-24",
    "summary": [{ "text": "Bugün " }, { "text": "14:30’da bir görüşmeniz", "strong": true }, { "text": " var." }],
    "stats": [{ "key": "active_orders", "label": "Aktif analiz", "value": 2, "target": { "kind": "orders", "tab": "active" } }],
    "agenda": [{
      "id": "meeting", "time": "14:30", "sub": "45 dk.", "tone": "blue", "label": "Görüşme",
      "title": "Ek analiz değerlendirmesi", "copy": "Yüksek lisans tezi veri analizi · SA260723002",
      "meta": ["Google Meet", "Naci Yılmaz"], "action_label": "Görüşmeye katıl", "primary": true,
      "price_related": false, "target": { "kind": "meetings", "tab": "today" }
    }],
    "work_list": [{
      "order_code": "SA260803014", "customer_name": "Kerem Murat", "title": "Yüksek lisans tezi veri analizi",
      "status_label": "Rapor hazırlanıyor", "tone": "amber", "next": "Teslim · Bugün 17:00", "progress": 82,
      "price_related": false, "target": { "kind": "order", "code": "SA260803014" }
    }],
    "updates": [{
      "id": "file", "kind": "file_added", "title": "Raporunuza yeni dosya eklendi", "order_code": "SA260721001",
      "context": "Regresyon analizi", "occurred_at": "2026-07-24T09:18:00+03:00", "read": false,
      "price_related": false, "target": { "kind": "order", "code": "SA260721001", "section": "deliveries" }
    }],
    "task_plan": { "todo": 13, "doing": 1, "done": 63, "urgent_todo": 0 },
    "upcoming_meetings": [{ "id": 11, "title": "Analiz öncesi değerlendirme", "starts_at": "2026-08-03T14:30:00+03:00", "order_code": "SA260803014", "customer": { "id": 12, "name": "Kerem Murat" } }],
    "learning": { "title": "SPSS ile uygulamalı veri analizi", "next_lesson": "Çoklu regresyon ve model kontrolü", "completed_lessons": 8, "total_lessons": 12, "progress": 64 },
    "order_board": [{
      "id": "due", "label": "Teslim edilecekler", "hint": "Teslim tarihi yaklaşan", "section": "overview",
      "list_target": { "kind": "orders" },
      "items": [{ "code": "SA260731014", "title": "Doktora tezi analizi", "who": "Rabia Aktaş", "when": "Bugün 16:00", "urgent": true }]
    }]
  }
}
```

### Alanlar

- `date`: sunucunun bugünü (Türkiye saati). Başlıkta "Cuma, 24 Temmuz 2026", gündem rozetinde "24 Tem".
- `summary`: başlık altındaki tek cümle; `strong` parçalar kalın yazılır.
- `stats[].key` → ikon/renk frontend'de eşlenir: `active_orders`, `pending_actions`, `upcoming_meetings`, `open_tasks`,
  `overdue_deliveries`, `pricing_pending`, `transfer_approvals`, `awaiting_reply`. `value` gittiği listedeki sayıyla aynı olmalı.
- `tone` (anlamsal renk): `blue` bilgi · `amber` bekleyen · `green` olumlu · `red` gecikme · `neutral`.
- `agenda[].time` / `sub`: saat ya da kısa etiket ("Bugün", "Yeni") ve ikincil bilgi ("45 dk.", "10 sipariş").
- `updates[].kind`: bildirim türleriyle aynı küme (`notifications.md`); göreli zaman ("18 dakika önce", "Dün") `occurred_at`'ten frontend'de hesaplanır.
- `price_related: true` satırlar `price_visibility` bayrağı kapalı rollere **gönderilmez** (frontend ayrıca gizler).

### Rol başına bölümler

| Rol | stats | agenda | work_list | updates | task_plan | diğer |
|---|---|---|---|---|---|---|
| müşteri | 3 | ✓ | aktif analizler | ✓ | — | `learning` |
| analizör | 3 | ✓ | teslim planı | ✓ | — | `upcoming_meetings` (3) |
| asistan / editör | 3 | ✓ | takip edilmesi gerekenler | ✓ | ✓ | — |
| yönetici | 4 | — | — | ✓ | ✓ (`urgent_todo`) | `order_board` (sipariş istatistikleri) |
