# Bültenler, bülten içerikleri, önizleme — `src/lib/api/newsletters.ts`

Yönetim ekranları: `/admin/bultenler` (liste, ekle, `duzenle?id=`, `[id]` detay + içerikler), `/admin/icerikler` ve
`/admin/bultenler/icerik/*` (içerik liste/ekle/düzenle), `/admin/bulten-onizleme` (yayındaki bültenler + müşteri görünümü).
Yetki: `diger.dashboard` (yönetici). Müşteriye açık okuma uçları en altta.

## Bülten — `Newsletter`

```json
{
  "id": 1,
  "title": "Makale Okur Yazarlığı",
  "description": "Harika bir bültenle karşınızdayız",
  "publish_at": "2026-07-23T22:31:00+03:00",
  "published": true,
  "cover_url": "https://cdn.eistatistik.com/newsletters/1/cover.jpg",
  "content_count": 1
}
```

- `cover_url`: kapak görseli — **URL string**; dosya `POST /newsletters/uploads` ile yüklenir, dönen `url` yazılır. `null` = kapak yok.
- `content_count`: sunucu hesaplar (salt okunur).
- `published=false` taslaktır.

## Bülten içeriği — `NewsletterContent`

```json
{
  "id": 1,
  "newsletter_id": 1,
  "newsletter": { "id": 1, "title": "Makale Okur Yazarlığı" },
  "title": "Tablo Okuma",
  "description": "Tablo Nasıl Okunur onu anlatacağım",
  "kind": "video",
  "publish_at": "2026-07-23T22:22:00+03:00",
  "youtube_url": "https://www.youtube.com/watch?v=xrNzkArvkdc",
  "file": { "name": "Power Analysis.docx", "url": "https://cdn.eistatistik.com/…/power-analysis.docx" },
  "width": "normal",
  "published": true
}
```

- `kind`: `video | file | text`. `width`: `normal | full` (önizleme ızgarasında tam genişlik).
- `newsletter_id` boş olabilir (`null`, "Bülten seçilmedi"). `newsletter` özeti sunucu ekler, gönderilmez.
- `file`: belge — `POST /newsletter-contents/uploads` ile yüklenir; kayıtta `{ name, url }` saklanır. `youtube_url` doluysa önizlemede dosya yerine video gösterilir.
- `publish_at` boş olabilir.

## Önizleme — `NewsletterPreview`

`{ "newsletter": Newsletter, "contents": NewsletterContent[] }` — yalnız `published=true` içerikler.

## Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /newsletters` | Liste. Filtre: `published`, `q`, `page`, `per_page` | `diger.dashboard` |
| `GET /newsletters/:id` | Tek bülten | `diger.dashboard` |
| `POST /newsletters` | Oluştur: `title`, `description`, `publish_at`, `published`, `cover_url` → `201` | `diger.dashboard` |
| `PATCH /newsletters/:id` | Güncelle | `diger.dashboard` |
| `DELETE /newsletters/:id` | Sil → `204` (bağlı içeriklerin `newsletter_id` alanı `null` olur) | `diger.dashboard` |
| `POST /newsletters/uploads` | Kapak görseli, multipart `files[]` → `{ data: [dosya] }` | `diger.dashboard` |
| `GET /newsletters/:id/preview` | Bülten + yayındaki içerikleri (müşteri görünümü) | `diger.dashboard` |
| `GET /newsletter-contents` | Liste. Filtre: `newsletter_id`, `published`, `q`, `page`, `per_page` | `diger.dashboard` |
| `GET /newsletter-contents/:id` | Tek içerik | `diger.dashboard` |
| `POST /newsletter-contents` | Oluştur: `newsletter_id`, `title`, `description`, `kind`, `publish_at`, `youtube_url`, `file`, `width`, `published` | `diger.dashboard` |
| `PATCH /newsletter-contents/:id` | Güncelle | `diger.dashboard` |
| `DELETE /newsletter-contents/:id` | Sil → `204` | `diger.dashboard` |
| `POST /newsletter-contents/uploads` | İçerik dosyası, multipart `files[]` → `{ data: [dosya] }` | `diger.dashboard` |

Müşteri tarafı (ileride): `GET /newsletters?published=true` ve `GET /newsletters/:id/preview` aynı cevapla, bülten
erişimi olan müşteriye açılır; taslaklar ve yayında olmayan içerikler hiç gönderilmez.

Doğrulama (422): bülten ve içerikte `title` zorunlu; `kind` geçerli değer; `youtube_url` doluysa YouTube adresi.
