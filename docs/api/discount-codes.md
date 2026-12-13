# İndirim kodları — `src/lib/api/discountCodes.ts`

Yönetim: `/admin/indirim-kodlari`, `/editor/indirim-kodlari` (liste, ekle, `[id]` düzenle). Sipariş detayındaki
"İndirim Kodu Tanımla" ile oluşturulan kodlar da bu kaynaktadır (`order_code` dolu).

## İndirim kodu — `DiscountCode`

```json
{
  "id": 3,
  "code": "5552007345",
  "description": "SA260715002 nolu sipariş üzerinden oluşturuldu",
  "order_code": "SA260715002",
  "discount_type": "amount",
  "value": "4000.00",
  "usage_limit": 1,
  "used_count": 1,
  "starts_on": "2026-07-17",
  "ends_on": "2027-07-17"
}
```

- `discount_type`: `percentage` (yüzde) | `amount` (TL). `value` string ondalık; yüzdede 0–100.
- `code`: boş gönderilirse sunucu benzersiz 10 haneli kod üretir. Büyük/küçük harf duyarsız benzersiz.
- `order_code`: kod bir siparişten tanımlandıysa sipariş numarası (ekranda "Siparişlere git" bağlantısı), aksi halde `null`.
- `used_count` sunucu tutar (salt okunur). `starts_on`/`ends_on` sadece gün.
- `value` bir kupon tanımıdır, sipariş tutarı değildir; kupon yetkisi olan rollere gönderilir.
  Doğrulama (kodun bir siparişe uygulanması) her zaman sunucudadır.

## Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /discount-codes` | Liste, en yeni önce. Filtre: `q` (kod + açıklama), `order_code`, `active` (geçerlilik + limit), `page`, `per_page` | `kupon.listele` |
| `GET /discount-codes/:id` | Tek kod | `kupon.goruntule` |
| `POST /discount-codes` | Oluştur: `code`, `description`, `discount_type`, `value`, `usage_limit`, `starts_on`, `ends_on` → `201` | `kupon.olustur` |
| `PATCH /discount-codes/:id` | Güncelle (aynı alanlar; `code` boşsa mevcut kod korunur) | `kupon.guncelle` |
| `DELETE /discount-codes/:id` | Sil → `204` | `kupon.sil` |
| `POST /orders/:code/discount-codes` | Siparişe özel kod tanımla (sipariş sözleşmesi, `docs/api/orders.md`) | `kupon.siparis_tanimla` |

Doğrulama (422): `description` zorunlu; `discount_type` geçerli; `value` ≥ 0; `usage_limit` ≥ 1 tam sayı;
`starts_on` ≤ `ends_on`; `code` benzersiz (`409`).
