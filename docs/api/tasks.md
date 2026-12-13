# Görev işleri — `src/lib/api/tasks.ts`

Kapsam: personel görev panosu. Görev listesi (`/admin|editor/gorev-isleri/gorev-listesi`), kart panosu
(`…/gorev-listesi-kart`, asistan `/asistan/yonetim/gorev-listesi`) ve arşiv (`…/arsiv`) **aynı kaynağı** okur.
Sipariş detayındaki "Görev ata" da buraya kart ekler (`order_code` ile).

## Pano — `TaskBoard`

```json
{ "key": "yapilacaklar", "title": "Yapılacaklar", "position": 1, "description": null }
```

- `key` sunucunun ürettiği kalıcı anahtardır; varsayılan panolar `yapilacaklar`, `yapiliyor`, `yapildi`
  (kolon noktası renkleri bu anahtarlara bağlıdır).

## Görev — `Task`

```json
{
  "id": 2,
  "title": "BİLGİLENDİRME",
  "board_key": "yapilacaklar",
  "label": "urgent",
  "due_at": "2026-07-13T16:30:00+03:00",
  "order_code": "SA251007010",
  "customer": { "name": "PELİN UYSAL", "phone": "555 957 52 88" },
  "description": "Ek analiz ödemesini yapınca yazışması kapandı…",
  "assignee": { "id": 302, "name": "MEHMET MEŞE" },
  "checklist": [{ "id": 1, "text": "Müşteriyi ara", "done": false }],
  "archived_at": null,
  "created_at": "2026-07-13T16:30:00+03:00"
}
```

- `label`: `urgent` (Acil) · `call_request` (Arama Talebi) · `important` (Önemli) · `low` (Düşük Öncelikli) · `reminder` (Hatırlatma).
- `due_at`: ISO zaman ya da saat seçilmediyse yalnız gün (`2026-07-13`).
- `customer` sipariş varsa siparişin müşterisinden doldurulur; yoksa `null`.
- Liste cevabı pano içi sırayla döner (frontend dizideki sırayı kullanır; ayrı `position` alanı gerekmez).

## Atanabilir kişiler — `TaskAssignee`

`{ "id": 9002, "name": "NACİ YILMAZ", "role": "analyzer" }` — `role`: `admin | analyzer | asistan`
(rolü `gorevAtamasi` açık olanlar + yöneticiler; `docs/api/roles.md`).

## Uç noktalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /task_boards` | Panolar, `position` sırasıyla | `pano.listele` |
| `POST /task_boards` | `{ title, position, description? }` → `TaskBoard` (201) | `pano.olustur` |
| `PATCH /task_boards/:key` · `DELETE /task_boards/:key` | Ad/sıra değişimi, silme (içinde görev varsa 409) — ekranda henüz yok | `pano.duzenle` · `pano.sil` |
| `GET /tasks` | Filtre: `archived` (varsayılan `false`), `board_key`, `label`, `assignee_id`, `q` (başlık, açıklama, atanan, sipariş kodu, müşteri adı/telefonu) | `pano.listele` |
| `GET /tasks/assignees` | `TaskAssignee[]` | `pano.listele` |
| `POST /tasks` | `{ title, board_key, label, due_at, assignee_id, description, checklist: [{ text, done }], order_code? }` → `Task` (201); pano başına eklenir. 422 `fields.title` | `kart.olustur` |
| `PATCH /tasks/:id` | Aynı gövde (kısmi olabilir) → `Task`. `checklist` tam liste olarak gönderilir (`id`'li öğeler güncellenir, eksikler silinir) | `kart.duzenle` |
| `DELETE /tasks/:id` | 204, kalıcı silme (arşivden de) | `kart.sil` |
| `POST /tasks/:id/move` | Sürükle-bırak: `{ board_key, position }` (hedef panodaki 0 tabanlı sıra) → `Task`. Sunucu diğer kartların sırasını kaydırır | `kart.duzenle` |
| `POST /tasks/bulk` | `{ ids: [..], action: "move", board_key }` veya `{ ids: [..], action: "archive" }` → 204 | `kart.duzenle` |
| `POST /tasks/:id/archive` | `archived_at` doldurulur → `Task` | `kart.duzenle` |
| `POST /tasks/:id/restore` | Arşivden eski panosuna (`board_key`) döner → `Task` | `kart.duzenle` |

Notlar
- Frontend iyimser günceller (kart hemen taşınır/silinir); hata olursa toast gösterip listeyi yeniden ister.
- Yorum/aktivite alanı ekranlarda yok; eklenecekse `GET/POST /tasks/:id/comments` önerilir.
- Sipariş detayı (siparişler alanı) şu an demo kaydı (`orderActionData.saveOrderTask`) yazıyor; gerçek modda `POST /tasks`
  (`order_code` ile) çağırmalıdır. Demo modda bu kayıtlar görev koleksiyonuna bir kez aktarılır.
