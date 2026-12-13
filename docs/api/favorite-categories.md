# Favori kategorileri — `src/lib/api/favoriteCategories.ts`

Yönetim: `/admin/favori-kategorileri` (liste, ekle, `[id]` düzenle). Personelin favori siparişlerini grupladığı
kategoriler. Yetki: `siparis.dashboard`. (Favorilerin kendisi ayrı kaynaktır, bu dosyanın kapsamı dışındadır.)

## Kategori — `FavoriteCategory`

```json
{ "id": 3, "name": "Acil teslimler", "order": 1, "color": "#ad4f4f", "icon": "star", "favorite_count": 4 }
```

- `color`: sabit paletten biri (`#1775a9`, `#22877f`, `#287a55`, `#b66d2e`, `#ad4f4f`, `#7157cf`, `#c95784`, `#238ca8`, `#c96824`, `#54687a`).
- `icon`: `tag | bookmark | star | heart | folder | layers | briefcase | archive | award | chart | users | calendar`.
- `favorite_count`: sunucu hesaplar (salt okunur). Liste `order` artan.

## Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /favorite-categories` | Liste. `q`, `page`, `per_page` | `siparis.dashboard` |
| `GET /favorite-categories/:id` | Tek kategori | `siparis.dashboard` |
| `POST /favorite-categories` | Oluştur: `name`, `order`, `color`, `icon` → `201` | `siparis.dashboard` |
| `PATCH /favorite-categories/:id` | Güncelle | `siparis.dashboard` |
| `DELETE /favorite-categories/:id` | Sil → `204`; içindeki favoriler kategorisiz kalır | `siparis.dashboard` |

Doğrulama (422): `name` zorunlu ve benzersiz; `order` ≥ 1; `color` ve `icon` listedeki değerlerden.
