# Siparişler — `src/lib/api/orders.ts`

Kapsam: müşteri kendi siparişlerini, analizör kendisine atananları, personel (asistan/editör/yönetici) yetkisine göre
hepsini görür. Fiyat alanları (`price`, `fee`, `amount`, ödeme uç noktaları) yalnızca fiyat görmeye yetkili rollere
gönderilir (README › Fiyat görünürlüğü); yetkisiz role ödeme uç noktaları 403 döner, diğer cevaplarda alan hiç yer almaz.
Bütün uç noktalar `/api/v1` altındadır; tarih/para/hata biçimleri README'deki ortak kurallara uyar.

## Sipariş özeti — `OrderSummary`

```json
{
  "id": 26737,
  "code": "SA260723002",
  "title": "Yüksek lisans tezi veri analizi",
  "service_type": "statistical-analysis",
  "status_group": "active",
  "status_key": "yapiliyor",
  "status_label": "Ek analiz görüşmesi",
  "status_detail": "Bugün · 14:30",
  "next_action": "Görüşmeye katıl",
  "delivery_option": "2 iş günü",
  "remaining_label": "6 gün",
  "created_at": "2026-07-23T10:00:00+03:00",
  "updated_at": "2026-07-24T14:30:00+03:00",
  "customer": { "id": 12, "name": "Kerem Murat" },
  "analyst": { "id": 7, "name": "Naci Yılmaz" },
  "price": { "amount": "5000.00", "currency": "TRY", "paid": false },
  "messages_closed": false,
  "closed_at": null,
  "archived_at": null,
  "analyst_status": "active",
  "progress": 58,
  "due_label": "5 Ağustos"
}
```

| Alan | Açıklama |
|---|---|
| `service_type` | `statistical-analysis \| power-analysis \| mentoring \| graphical-abstract \| proforma-invoice \| academic-mobile-app` |
| `status_group` | `action` (müşteriden işlem bekleniyor) · `active` · `completed` · `cancelled` — ekran sekmeleri bununla süzer |
| `status_key` | Personel için ayrıntılı durum: `siparis-verildi \| yapiliyor \| yapildi \| ek-ucret \| ek-yapiliyor \| teslim \| iptal` |
| `status_label`, `status_detail` | Ekranda gösterilen durum ve alt satırı (rol bazında sunucu üretir) |
| `remaining_label` | Personel listesi "Kalan" kolonu ("6 gün", "Süre bitti.", "—") |
| `analyst` | Atanmamışsa `null` |
| `price` | Yalnız fiyat görmeye yetkili rollere |
| `messages_closed` | Personel: müşteri yazışması kapatıldı mı |
| `closed_at`, `archived_at` | Arşiv listesi: teslim/iptal günü ve arşivlenme günü (`YYYY-AA-GG`) |
| `analyst_status`, `progress`, `due_label` | Analizör iş listesi: `new \| active \| waiting \| delivery \| completed`, 0–100 ilerleme, teslim etiketi |

İsteğe bağlı alanlar yalnızca ilgili ekran/rol için gönderilir; frontend yoksa "—" gösterir.

## Sipariş detayı — `OrderDetail` (`GET /orders/:code`)

`OrderSummary` alanlarına ek olarak:

```json
{
  "delivery_method": "Power analizi için tek bir teslimat şekli bulunmaktadır",
  "delivery_duration": "4 iş günü analiz süresi ve 5. iş günü sonu teslimat",
  "delivery_due_on": "2026-08-06",
  "unread_message_count": 2,
  "timeline": [
    { "label": "Sipariş Verildi", "state": "done", "at": "2026-07-31T09:02:00+03:00" },
    { "label": "Yapılıyor", "state": "current", "at": "2026-08-01T10:05:00+03:00" },
    { "label": "Teslim Edildi", "state": "pending", "note": "Planlanan · 6 Ağu" }
  ],
  "linked_orders": [ { "id": 26737, "code": "PA260731006", "title": "…", "status_group": "active", "status_label": "Yapılıyor", "created_at": "…", "price": { … } } ]
}
```

`timeline[].state`: `done | current | pending`; `done`/`current` adımda `at`, `pending` adımda `note` ("Bekleniyor", "Planlanan · 6 Ağu").

## Uç noktalar

İzin anahtarları `src/app/admin/rol-yonetimi/data.ts` (`ALL_PERMS`). "Müşteri: kendi" müşterinin yalnızca kendi siparişinde
yetkili olduğu, "Analizör: atanan" analizörün yalnız kendine atanan siparişte yetkili olduğu anlamına gelir.

### Liste ve özet

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /orders` | Müşteri listesi. Filtre: `status_group`, `q`, `sort=newest\|oldest` | `siparis.listele` (müşteri: kendi) |
| `GET /orders` (personel) | Filtre: `status_group`, `analyst_id` (`none` = atanmamış), `q` (kod · müşteri · analizör), `page`, `per_page`. Varsayılan sıra `updated_at` azalan. `meta.counts = { all, action, active, completed, cancelled }` — `status_group` ve `q` dışındaki filtrelerle hesaplanır (sekme sayaçları) | `siparis.listele` |
| `GET /orders?assigned_to=me` | Analizörün işleri (`analyst_status`, `progress`, `due_label` dolu) | `siparis.listele` (analizör: atanan) |
| `GET /orders?archived=true` | Arşivlenmiş siparişler (`closed_at`, `archived_at`, `price`) | `siparis.listele` |
| `GET /orders/:code` | Detay (`OrderDetail`) | `siparis.goruntule` (müşteri: kendi, analizör: atanan) |
| `GET /orders/:code/related` | Aynı müşterinin diğer siparişleri (en fazla 8) → `OrderSummary[]` | `siparis.goruntule` |
| `GET /orders/:code/activities` | Aktivite günlüğü → `OrderActivity[]` (aşağıda) | `siparis.goruntule` |

### Sipariş işlemleri

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `POST /orders` | Yeni analiz talebi, `multipart/form-data`: `service_type`, `title`, `mobile_platform?`, `reporting`, `delivery`, `description`, `files[]` (dosya başına ≤25 MB). Cevap `201` + `OrderSummary` (`code`) | `siparis.olustur` |
| `POST /orders/:code/cancel` | İptal eder; veriler korunur → `OrderSummary` | `siparis.iptal` |
| `DELETE /orders/:code` | Kalıcı siler (arşivdeki dahil) → `204` | `siparis.sil` |
| `POST /orders/:code/archive` | Arşive taşır → `OrderSummary` | `siparis.sil` |
| `DELETE /orders/:code/archive` | Arşivden çıkarır → `204` | `siparis.sil` |
| `POST /orders/:code/messages/close` | Müşteri yazışmasını kapatır → `204` | `siparis.tum_yazisma` |
| `GET /orders/:code/settings` | Özel ayarlar → `OrderSettings` (aşağıda) | yalnız yönetici (`diger.rol`) |
| `PATCH /orders/:code/settings` | Özel ayarları kaydeder (`work_type`, `status`, `delivery_type`, `delivery_duration`, `delivery_date`, `certificate`, `linked_order_code`) → `OrderSettings` | yalnız yönetici |
| `POST /orders/:code/extra_analyses` | Teslim edilmiş siparişe ek analiz talebi, multipart `description`, `files[]` → yeni (alt) `OrderSummary` | `siparis.olustur` (müşteri: kendi) |

### Dosyalar

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /orders/:code/files?category=` | `category`: `request` (talepte yüklenen) · `work` (sipariş kalemleri) · `delivery` (teslimat dosyası) · `analyst_report` · `analyst_file` · `receipt` → `OrderFile[]` | `siparis.goruntule` |
| `POST /orders/:code/files` | Multipart `category` + `files[]` (≤25 MB; sonuç dosyaları ≤50 MB) → `OrderFile[]` | `siparis.goruntule` (müşteri yalnız `work`) |

```json
{ "id": 1, "name": "orneklem_verileri.xlsx", "size": 1887437, "content_type": "application/vnd.ms-excel", "url": "https://…",
  "uploaded_at": "2026-07-31T09:30:00+03:00", "uploaded_by": { "id": 12, "name": "ECE GÜNER", "role": "customer" }, "category": "work" }
```

`uploaded_by.role`: `customer | analyst | staff` — ekran müşteri/uzman ayrımını buradan yapar.

### Fiyat ve ödeme (yalnız fiyat görmeye yetkili roller)

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /orders/:code/payment` | Ödeme özeti → `OrderPayment` | `siparis.goruntule` + `price_visibility` |
| `PATCH /orders/:code/price` | Güncel ücret: `{ "amount": "7700.00", "currency": "TRY" }` → `OrderPayment`; müşteri bilgilendirilir | `siparis.eft` veya yönetici + `price_visibility` |
| `POST /orders/:code/discount` | Müşteri indirim kodu uygular: `{ "code": "EISTATISTIK10" }` → `OrderPayment`; geçersiz kodda `422 invalid_discount_code` | müşteri: kendi |
| `POST /orders/:code/payment/transfer` | Havale bildirimi, multipart `receipt` (PDF/JPG/PNG ≤10 MB) → `OrderPayment` (`status: awaiting_confirmation`) | müşteri: kendi |
| `POST /orders/:code/payment/card` | Akbank 3D Secure oturumu → `{ "redirect_url": "https://…" }` | müşteri: kendi (`siparis.kredi`) |
| `POST /orders/:code/payment/confirm` | Havaleyi manuel onaylar → `OrderPayment` (`status: paid`) | `siparis.eft` |
| `POST /orders/:code/discount_codes` | Siparişe özel indirim kodu: `{ code, type: "percentage"\|"amount", value, expires_on }` → `201` | `kupon.siparis_tanimla` |

```json
{
  "status": "awaiting_payment",
  "title": "Güç analizi danışmanlığı",
  "reference": "DS260723008",
  "subtotal": { "amount": "5000.00", "currency": "TRY" },
  "discount": { "amount": "0.00", "currency": "TRY" },
  "total": { "amount": "5000.00", "currency": "TRY" },
  "discount_code": null,
  "bank_account": { "holder": "Naci MURAT", "bank": "Akbank (0046) — …", "account_no": "0014316", "iban": "TR64 …" },
  "receipt": null,
  "payer": { "id": 12, "name": "Kerem Murat" }
}
```

`status`: `awaiting_payment | awaiting_confirmation | paid`. İndirim doğrulaması ve tutar hesabı yalnız sunucuda yapılır.

### Yazışma

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /orders/:code/messages` | Akış, **en yeni üstte** → `OrderMessage[]` | `siparis.goruntule` (personel: `siparis.tum_yazisma`) |
| `POST /orders/:code/messages` | `{ "body": "…" }` → `OrderMessage`; yazışma kapalıysa `409` | aynı |

```json
[
  { "id": 4, "kind": "message", "created_at": "…", "author": { "id": 12, "name": "ECE GÜNER", "role": "customer" }, "body": "…" },
  { "id": 3, "kind": "message", "created_at": "…", "author": { "id": 7, "name": "Yasin Yıldırım", "role": "analyst", "initials": "YY" }, "body": "…" },
  { "id": 5, "kind": "note", "created_at": "…", "body": "orneklem_verileri.xlsx dosyası eklendi" },
  { "id": 2, "kind": "event", "created_at": "…", "event": { "type": "offer", "title": "Ücret teklifi hazırlandı",
    "amount": { "amount": "7700.00", "currency": "TRY" }, "details": [ { "label": "Durum", "value": "Ödeme bekleniyor" } ] } }
]
```

`kind`: `message` (kişi) · `note` (sistem notu) · `event` (sistem hareketi; `event.type`: `offer`, `order_created`, …).
`event.amount` yalnız fiyat görmeye yetkili rollere; `offer` hareketi yetkisiz personel rollerine hiç gönderilmez.

### Teslimat

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /orders/:code/deliveries` | → `OrderDelivery[]`: `{ id, message, video_urls[], files: OrderFile[], delivered_at, delivered_by }` | `siparis.goruntule` |
| `POST /orders/:code/deliveries` | Multipart `message`, `video_urls[]`, `files[]` → `OrderDelivery`; müşteri bilgilendirilir | `siparis.teslim` (analizör: atanan) |

### Görüşmeler (randevu)

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /orders/:code/appointments` | → `[{ id, starts_at, duration_minutes, channel: "google_meet"\|"zoom"\|"phone", title, status: "planned"\|"completed"\|"cancelled", host: { id, name } }]` | `siparis.goruntule` (müşteri salt okunur) |
| `POST /orders/:code/appointments` | `{ starts_at, duration_minutes, channel, title }` → oluşan kayıt | personel (`menu.gorusme` + `siparis.goruntule`) |

### Analizör atama

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /orders/assignable_analysts` | Atanabilir analizörler → `[{ id, name }]` (personel listesi filtresi de kullanır) | `siparis.analizor` veya `siparis.listele` |
| `GET /orders/:code/analyst_assignments` | Atama geçmişi, en yeni üstte → `[{ id, analyst: { id, name }, fee?, assigned_at, starts_on, ends_on }]` | `siparis.analizor` |
| `POST /orders/:code/analyst_assignments` | `{ analyst_id, fee?: Money, starts_on, ends_on }` → oluşan kayıt; siparişin `analyst` alanı güncellenir. `fee` yalnız fiyat görmeye yetkili rollerden kabul edilir/döner | `siparis.analizor` |

### Görevler ve görüşme notları

| Uç nokta | Açıklama | Yetki |
|---|---|---|
| `GET /orders/assignable_staff` | Görev atanabilecek personel → `[{ id, name }]` | `kart.olustur` |
| `GET /orders/:code/tasks` | → `[{ id, title?, assignee: { id, name }, board?, description, response?, due_on, created_at }]` | `siparis.goruntule` (personel) |
| `POST /orders/:code/tasks` | `{ title?, assignee: { id, name }, board?, description, response?, due_on }` → oluşan görev. Başlıklı görevler ("Görev Ata") görev panosuna da düşer | `kart.olustur` |
| `DELETE /orders/:code/tasks/:id` | → `204` | `kart.sil` |
| `GET /orders/:code/notes` | Görüşme notları, en yeni üstte → `[{ id, body, author: { id, name }, created_at }]` | personel |
| `POST /orders/:code/notes` | `{ body }` → oluşan not | personel |

### Özel ayarlar — `OrderSettings`

```json
{
  "work_type": null, "status": "Teslim Edildi", "delivery_type": "Tablolar ve akademik yorum", "delivery_duration": "12 saat",
  "delivery_date": "2026-07-23", "certificate": { "enabled": false, "title": "…", "name": "…", "date": "2026-07-23" },
  "linked_order_code": null, "invoice": { "status": "none" },
  "linkable_orders": [ { "code": "PA260731006", "title": "Yetişkinlerde Oral Hijyen Davranışları" } ]
}
```

`status` değerleri: Ücret Belirlendi · Ödeme Yapıldı · Yapılıyor · Yapıldı · Teslim Edildi · Ek Analiz İstendi · Transfer Onayı
Bekliyor · Transfer Reddedildi · İptal Edildi. `invoice.status`: `none | issued`. Proforma fatura bu ayarlarda yer almaz.

### Aktivite günlüğü — `OrderActivity`

```json
{ "version": 3, "occurred_at": "2026-01-15T10:44:00+03:00", "actor": { "name": "Yasin Yıldırım", "role": "analyst" },
  "code": null, "title": null, "status": "{working}", "initial_price": null, "final_price": { "amount": "1200.00", "currency": "TRY" },
  "paid": null, "paid_at": null, "delivered_at": null, "delivery_type": null,
  "customer_id": null, "analyst_id": null, "parent_id": null, "coupon_id": null, "coupon_at": null }
```

Her satır siparişin bir sürümündeki **değişen** alanları taşır, değişmeyenler `null`. `actor.role`: `customer | analyst | staff | system`.
`initial_price`, `final_price`, `paid`, `paid_at` yalnız fiyat görmeye yetkili rollere gönderilir.

## Frontend eşlemesi

| Ekran | Fonksiyonlar |
|---|---|
| `/siparislerim`, `/siparislerim/[code]` | `listOrders`, `getOrder`, `listOrderFiles`, `uploadOrderFiles`, `getOrderPayment`, `applyOrderDiscount`, `notifyOrderTransfer`, `startOrderCardPayment`, `listOrderMessages`, `sendOrderMessage`, `listOrderDeliveries`, `listOrderAppointments` |
| `/admin\|editor\|asistan/siparisler` | `listStaffOrders`, `listAssignableAnalysts`, `cancelOrder`, `deleteOrder`, `archiveOrder`, `closeOrderMessages`, `listOrderActivities`, `listRelatedOrders` |
| Personel/analizör detay (`OrderDetailContent`) | `getOrderDetail`, `listOrderFiles`, `uploadOrderFiles`, `updateOrderPrice`, `getOrderPayment`, `confirmOrderPayment`, `createOrderDiscountCode`, `listOrderMessages`, `sendOrderMessage`, `createOrderDelivery`, `listAnalystAssignments`, `createAnalystAssignment`, `listOrderTasks`, `createOrderTask`, `deleteOrderTask`, `listOrderNotes`, `createOrderNote`, `listOrderAppointments`, `createOrderAppointment`, `getOrderSettings`, `updateOrderSettings`, `listTaskAssignees` |
| `/analizor/islerim` | `listAnalystWorks`, `getOrderDetail(code, "analyst")` |
| `/admin/arsiv` | `listArchivedOrders`, `unarchiveOrder`, `deleteOrder`, `listOrderActivities`, `listRelatedOrders` |
| `/yeni-analiz-talebi`, `/admin\|editor/yeni-analiz-talebi` | `createOrder` |

Demo modda veriler `src/lib/api/demo/orders.ts` içindedir. Personel listesi ve arşiv `demoCollection` ile tarayıcıda
kalıcıdır (iptal/sil/arşivle/arşivden çıkar); diğer işlemler ekran durumunu günceller. `getOrderDetail`'in `audience`
parametresi yalnız demo veri kümesini seçer, gerçek modda kapsam oturumdan çözülür.
