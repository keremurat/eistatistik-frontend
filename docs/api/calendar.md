# Takvim — `src/lib/api/calendar.ts`

Ekranlar: analizör `/analizor/takvim`, personel `/admin|editor|asistan/takvim` (`CalendarContent`). Yetki `menu.takvim`;
`nav.calendar` bayrağı rol için kapalıysa 403.

**Kapsam:** analizör kendi programını (görüşme, teslim, iş), personel bütün ekibin analiz teslimlerini ve görüşmelerini görür.
Müşterinin takvimi yoktur.

## Kayıt — `CalendarEvent`

```json
{
  "id": 4,
  "type": "delivery",
  "starts_at": "2026-08-05T17:00:00+03:00",
  "title": "Regresyon raporu teslimi",
  "subtitle": "SA260801009 · Barış Ünal",
  "order_code": "SA260801009",
  "additional": false,
  "assignee": { "id": 7, "name": "Naci Yılmaz" },
  "target": { "kind": "order", "code": "SA260801009", "section": "delivery" }
}
```

- `type`: `meeting` (görüşme) · `delivery` (analiz / ek analiz teslimi) · `task` (analizörün iş adımı).
- `additional`: ek analiz teslimi ise `true` (personel takviminde "Ek analiz" etiketi).
- `subtitle`: analizör takviminde kayıt altındaki bağlam satırı; personel takvimi sipariş kodu + atanan kişiyi gösterir.
- `target`: tıklanınca açılacak yer (bkz. `dashboard.md` › Hedef). Analizörde iş → `items`, görüşme → `appointments`,
  teslim → `delivery`; personelde görüşme → `appointments`, teslim → `overview`.

## Uç noktalar

| Uç nokta | Açıklama |
|---|---|
| `GET /calendar/events?from=2026-07-27&to=2026-09-06` | Aralıktaki kayıtlar (gün, dahil). Zorunlu: `from`, `to`. İsteğe bağlı: `user_id` (atanan kişi; yalnız personel), `types=meeting,delivery,task` |
| `GET /calendar/assignees` | Personel takvimindeki kişi filtresi: `[{ id, name }]` |

Frontend ay görünümünün ızgarasını (pazartesiden başlayan tam haftalar) tek aralık olarak ister; hafta/gün görünümü
ve tür/kişi filtresi bu veriden süzülür.
