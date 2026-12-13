# Analizör aktarımı — `src/lib/api/analystTransfers.ts`

Kapsam: yönetici ekranı `/admin/analizor-degistir`. Bir analizörün **aktif** siparişlerinin tamamı başka bir analizöre
aktarılır. İşlem geri alınamaz. Yetki: `siparis.analizor` (Analizör Atama); editör ve asistan menüsünde yoktur.

## Analizör listesi — `GET /analysts?include=active_order_count`

```json
{ "data": [{ "id": 9002, "name": "Naci Yılmaz", "title": "Kıdemli analizör", "active_order_count": 18 }] }
```

- `active_order_count`: teslim edilmemiş ve iptal edilmemiş siparişler.
- Bu liste sipariş detayındaki analizör atama seçicisiyle aynı kaynaktır (rolü `analyzer` olan aktif kullanıcılar).

## Aktarım — `POST /analyst_transfers`

```json
{ "from_analyst_id": 9002, "to_analyst_id": 307 }
```

Cevap 201:

```json
{ "data": { "from_analyst_id": 9002, "to_analyst_id": 307, "transferred_count": 18, "transferred_at": "2026-08-03T10:12:00+03:00" } }
```

- Aktarım tek işlemde (transaction) yapılır; her sipariş için aktivite günlüğüne "Analizör değiştirildi" kaydı ve
  yeni analizöre bildirim üretilir.
- 422: `from_analyst_id == to_analyst_id` (`fields.to_analyst_id`), kaynakta aktif sipariş yok (`code: "nothing_to_transfer"`).
- 404: analizörlerden biri yok ya da analizör rolünde değil.
