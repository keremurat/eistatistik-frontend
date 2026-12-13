# Kullanıcılar — `src/lib/api/users.ts`

Kapsam: personel (yönetici, editör, asistan) kullanıcı listesini ve detayını görür; yönetici düzenler ve siler.
Para alanları (`orders[].price`, `stats.payments`, cari hareketler) yalnızca fiyat görmeye yetkili rollere
(`price_visibility`, varsayılan yönetici) gönderilir (README › Fiyat görünürlüğü). Ekranlar:
`/admin|editor/kullanici-yonetimi`, `/admin|editor/kullanici-yonetimi/:id`, `/asistan/yonetim/kullanicilar/:id`,
eski `/admin/kullanici?arama=` yönlendirmesi.

## Kullanıcı — `UserSummary`

```json
{
  "id": 10157,
  "name": "BORA YALÇIN",
  "email": "musteri04@example.com",
  "phone": "5555339575",
  "account_type": "individual",
  "status": "active",
  "role": "customer",
  "registered_on": "2025-03-12",
  "university": "İstanbul Üniversitesi",
  "faculty": "İktisat Fakültesi",
  "department": "İktisat",
  "city": "İstanbul",
  "district": "Kadıköy",
  "address": "Moda Cad. No:12"
}
```

- `account_type`: `individual | corporate` · `status`: `active | passive` (pasif kullanıcı giriş yapamaz).
- `role`: rol yönetimindeki anahtar — `customer | analyzer | asistan | editor | admin` (`docs/api/roles.md`).
- Akademik ve adres alanları boş olabilir (anahtar gönderilmez ya da `null`).

## Detay — `UserDetail` (`UserSummary` + `stats`)

```json
{
  "...": "UserSummary alanları",
  "stats": {
    "order_count": 2,
    "education_request_count": 1,
    "activity_count": 3,
    "payments": {
      "min": { "amount": "850.00", "currency": "TRY" },
      "max": { "amount": "1200.00", "currency": "TRY" },
      "total": { "amount": "2050.00", "currency": "TRY" },
      "average": { "amount": "1025.00", "currency": "TRY" }
    }
  }
}
```

- `stats.payments` yalnızca fiyat görebilen role gönderilir; ödeme yoksa `null`. `average` = toplam ödeme / sipariş sayısı (yuvarlanmış).

## Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /users` | Sayfalı liste (`{ data, meta }`). Filtre: `role`, `q` (ad, e-posta, telefon, id), `page`, `per_page` | `kullanici.listele` |
| `GET /users/:id` | `UserDetail` | `kullanici.goruntule` |
| `PATCH /users/:id` | Gövde (hepsi isteğe bağlı): `name, email, phone, role, status, university, faculty, department, city, district, address`. Cevap `UserDetail`. 422 `fields` (ör. `email: ["kullanılıyor"]`) | `kullanici.duzenle` / `kullanici.guncelle` (rol değişimi ayrıca `diger.rol`) |
| `DELETE /users/:id` | 204. Kendi hesabını silmeye 422 | `kullanici.sil` |
| `GET /users/:id/orders` | `[{ code, service, ordered_on, status, price? }]` — `status`: `in_progress \| delivered \| pending \| cancelled` | `kullanici.goruntule` + `siparis.listele` |
| `GET /users/:id/education_requests` | `[{ course, requested_on, status }]` — `status`: `in_progress \| completed \| pending` | `kullanici.goruntule` + `egitim.listele` |
| `GET /users/:id/activities` | En yeni önce `[{ occurred_at, action, ip }]` | `kullanici.goruntule` |
| `GET /users/:id/ledger` | Cari hareketler `[{ date, description, amount, kind }]` — `kind`: `payment \| refund \| debt`. Fiyat görünürlüğü kapalı rolde **403** | `kullanici.rapor` + `price_visibility` |

Notlar
- Sekme uçları dizi döner; çok kayıtlı kullanıcılar için `page`/`per_page` desteklenmesi önerilir (frontend şimdilik ilk sayfayı gösterir).
- Liste ekranı aramayı istemci tarafında yapar ve `per_page=500` ister; kullanıcı sayısı artınca `q` ile sunucu araması kullanılmalıdır.
- `admin/abonelikler/[id]` hâlâ `kullanici-yonetimi/data.ts` içindeki eski `KULLANICILAR` demo listesini okur (abonelik alanının sahibi `GET /users?q=` ile değiştirmeli).
