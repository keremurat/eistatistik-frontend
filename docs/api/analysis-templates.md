# Analiz şablonları — `src/lib/api/analysisTemplates.ts`

Yönetim: `/admin/analiz-sablonlari` (liste, ekle, `[id]` / `duzenle?id=` düzenle). Görünüm: `/admin/sablon-gorunumu`
(yayındaki şablonların analizörün göreceği kart görünümü). Yönetim yetkisi: `diger.dashboard`.

## Şablon — `AnalysisTemplate`

```json
{
  "id": 1,
  "position": 1,
  "title": "SPSS Çıktı Raporlama Şablonu",
  "description": "Analiz çıktılarının akademik raporda nasıl sunulacağını gösteren örnek şablon.",
  "video_url": "https://www.youtube.com/watch?v=xrNzkArvkdc",
  "file": { "name": "SPSS-Rapor-Sablonu.docx", "url": "https://cdn.eistatistik.com/templates/1/spss-rapor.docx" },
  "published": true
}
```

- `file`: PDF/Word vb. belge, isteğe bağlı. Dosya seçildiği anda `POST /analysis-templates/uploads` (multipart `files[]`)
  ile yüklenir; kayıtta `{ name, url }` saklanır. `null` = dosya yok.
- `video_url`: YouTube/Vimeo adresi, isteğe bağlı. `published=true` analizörlere gösterilir. Liste `position` artan.

## Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /analysis-templates` | Liste. Filtre: `published`, `q`, `page`, `per_page` | `diger.dashboard`; `published=true` ile analizör (`menu.siparis`) de okuyabilir |
| `GET /analysis-templates/:id` | Tek şablon | `diger.dashboard` |
| `POST /analysis-templates` | Oluştur: `position`, `title`, `description`, `video_url`, `file`, `published` → `201` | `diger.dashboard` |
| `PATCH /analysis-templates/:id` | Güncelle | `diger.dashboard` |
| `DELETE /analysis-templates/:id` | Sil → `204` | `diger.dashboard` |
| `POST /analysis-templates/uploads` | Dosya yükleme → `{ data: [dosya] }` | `diger.dashboard` |

Analizöre `published=false` kayıtlar hiç gönderilmez. Doğrulama (422): `title` zorunlu, `position` ≥ 1.
