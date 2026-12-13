# Mesaj şablonları — `src/lib/api/messageTemplates.ts`

Kapsam: yönetim ekranı `/admin/mesaj-sablonlari` (liste, ekle, düzenle/sil) ve sipariş/eğitim yazışmalarındaki
"Mesaj şablonları" seçicisi (`MessageTemplatePicker`, hazır yanıtlar).

## Şablon — `MessageTemplate`

```json
{
  "id": "49",
  "title": "Ek Analize Yönlendirme",
  "body": "Sayın {musteri_adi},\n\nSiparişinizde ek analiz gereksinimi…",
  "updated_at": "2026-07-24T09:00:00+03:00"
}
```

- `id` string döner (sayısal kimlik de string olarak gönderilir; ekran sayısal kimlikte `#49` rozetini gösterir).
- `body` içindeki `{degisken}` yer tutucuları gönderim anında sunucuda doldurulur: `{musteri_adi}`, `{siparis_kodu}`,
  `{tarih}` (ekranın değişken listesi) ve şablonlarda geçen diğerleri (`{tutar}`, `{ek_ucret}`, `{link}`…).
  Bilinmeyen değişken olduğu gibi kalır.

## Hazır yanıt — `QuickReply`

```json
{ "id": "order-1", "title": "Dosya kontrolü", "category": "DOSYALAR", "content": "Merhaba, çalışmanıza ait dosyaları…" }
```

## Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /message_templates` | Tüm şablonlar, en yeni önce | `diger.mesaj` |
| `GET /message_templates/:id` | Tek şablon | `diger.mesaj` |
| `POST /message_templates` | `{ title, body }` → 201. 422 `fields.title` / `fields.body` | `diger.mesaj` |
| `PATCH /message_templates/:id` | `{ title, body }` → şablon | `diger.mesaj` |
| `DELETE /message_templates/:id` | 204 | `diger.mesaj` |
| `GET /message_templates/quick_replies?scope=order\|education` | Yazışma seçicisinin hazır yanıtları | `siparis.goruntule` (order) · `egitim.goruntule` (education) |

Not: hazır yanıtlar ileride yönetim şablonlarından türetilecekse (`scope` + `category` alanlarıyla) aynı uç aynı biçimi
döndürmeye devam etmelidir.
