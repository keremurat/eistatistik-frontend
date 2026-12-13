# Duyurular — `src/lib/api/announcements.ts`

Yönetim ekranları: `/admin/duyurular`, `/editor/duyurular`, `/asistan/yonetim/duyurular` (liste, ekle, `[id]` düzenle).
Yetki: `diger.duyuru` (varsayılan: yönetici, editör, asistan). Menü: `menu.duyuru`.

## Duyuru — `Announcement`

```json
{
  "id": 42,
  "title": "15 TEMMUZ RESMİ TATİL DUYURUSU",
  "body": "**SİPARİŞLERİN TESLİMİ**\n\nDeğerli Hocalarımız, …",
  "created_at": "2026-04-21T08:29:00+03:00",
  "publish_at": "2026-07-13T09:00:00+03:00",
  "status": "active",
  "show_as_modal": true,
  "image_url": "https://cdn.eistatistik.com/announcements/42/bg.jpg"
}
```

- `body`: Markdown (kalın, italik, başlık, alıntı, liste, bağlantı, görsel). Sunucu metni olduğu gibi saklar; gösterimde sanitize edilir.
- `status`: `active | passive`. Yalnız `active` ve `publish_at <= şimdi` olanlar müşterilere gösterilir.
- `show_as_modal`: girişte modal olarak açılsın mı.
- `image_url`: kart arka plan görseli — **URL string**. Dosya önce yükleme ucuna gönderilir (aşağıda), dönen `url` bu alana yazılır. `null` = görsel yok.
- `created_at` sunucu tarafından atanır, gönderilmez.

## Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /announcements` | Liste, en yeni önce (`id` azalan). Filtre: `status`, `q` (başlık + gövde), `page`, `per_page` (frontend `per_page=100` ister) | `diger.duyuru` |
| `GET /announcements/:id` | Tek duyuru | `diger.duyuru` |
| `POST /announcements` | Oluştur. Gövde: `title`, `body`, `publish_at`, `status`, `show_as_modal`, `image_url` → `201 { data }` | `diger.duyuru` |
| `PATCH /announcements/:id` | Güncelle (aynı alanlar) → `{ data }` | `diger.duyuru` |
| `DELETE /announcements/:id` | Sil → `204` | `diger.duyuru` |
| `POST /announcements/uploads` | Görsel yükleme, `multipart/form-data` `files[]` (PNG/JPEG/WEBP, ≤5 MB) → `{ data: [dosya] }` (README dosya nesnesi) | `diger.duyuru` |
| `GET /announcements/active` | Oturumdaki kullanıcıya gösterilecek aktif duyurular (müşteri modalı/landing) | oturum |

Doğrulama (422 `fields`): `title` boş olamaz, `body` boş olamaz, `publish_at` geçerli ISO tarih.
Yüklenip hiçbir kayda bağlanmayan dosyaları backend periyodik olarak temizler.
