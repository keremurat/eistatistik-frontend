# Favoriler — `src/lib/api/favorites.ts`

Müşteri dışındaki rollerin favori siparişleri (`FavoritesMenu`, sipariş listesi yıldızı, sipariş detayı "Favorilere Ekle").
Kayıtlar kullanıcıya özeldir. `favorites` bayrağı rol için kapalıysa bütün uç noktalar 403 döner.

## Favori — `FavoriteRecord`

```json
{ "id": 31, "order_code": "SA260803014", "title": "Yüksek lisans tezi veri analizi", "subtitle": "Kerem Murat", "created_at": "2026-08-03T10:12:00+03:00" }
```

- `title`: siparişin adı; `subtitle`: bağlam (müşteri adı). İkisini de backend siparişten üretir.
- Bağlantı rolün sipariş detayıdır (`hrefFor({ kind: "order", code }, rol)`).

## Uç noktalar

| Uç nokta | İstek | Cevap |
|---|---|---|
| `GET /favorites` | — | `{ data: [FavoriteRecord] }` (eklenme sırasıyla) |
| `POST /favorites` | `{ order_code }` | `201 { data: FavoriteRecord }`; zaten favoriyse mevcut kayıt (200). Sipariş görülemiyorsa 404 |
| `DELETE /favorites/:order_code` | — | `204` |
