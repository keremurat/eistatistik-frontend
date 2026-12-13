# Görüşmeler — `src/lib/api/meetings.ts`

Ekranlar: müşteri `/gorusmelerim`, analizör `/analizor/gorusmeler`, personel `/admin|editor|asistan/gorusmeler`
(ortak gövde `components/MeetingsBoard.tsx`). Yetki `menu.gorusme`; `nav.meetings` bayrağı rol için kapalıysa 403.

**Kapsam (backend uygular):** müşteri yalnız kendi siparişlerinin görüşmelerini, analizör kendisine atanan
görüşmeleri, personel (asistan/editör/yönetici) bütün görüşmeleri görür.

## Görüşme — `Meeting`

```json
{
  "id": 1,
  "title": "Ek analiz değerlendirmesi",
  "note": "Ek analiz kapsamı ve tez bulgularının yorumu görüşülecek.",
  "starts_at": "2026-07-24T14:30:00+03:00",
  "duration_minutes": 45,
  "status": "scheduled",
  "channel": "google_meet",
  "join_url": "https://meet.google.com/abc-defg-hij",
  "order_code": "SA260723002",
  "customer": { "id": 12, "name": "Kerem Murat" },
  "analyst": { "id": 7, "name": "Naci Yılmaz" }
}
```

- `status`: `scheduled | completed | cancelled`.
- Ekran sekmeleri (Bugün / Yaklaşan / Tamamlanan) `starts_at` gününe göre frontend'de hesaplanır.
- Satır bağlantısı siparişin `appointments` bölümüdür (`hrefFor({ kind: "order", code, section: "appointments" }, rol)`).
- "Sıradaki görüşme" kartı bugünden itibaren ilk görüşmedir (frontend hesaplar).

## Uç noktalar

| Uç nokta | Açıklama |
|---|---|
| `GET /meetings` | Liste, `starts_at` artan. Filtre: `from`, `to` (gün, `YYYY-MM-DD`, dahil), `status` |

Görüşme oluşturma/düzenleme sipariş detayındaki `Randevu` bölümündedir (sipariş sözleşmesi, `docs/api/orders.md`).
