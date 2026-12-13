# Özellik ve menü bayrakları — `src/lib/api/features.ts`, `src/lib/features.ts`

Yönetici `/admin/ozellikler` ekranından her bayrağı rol bazında açar/kapatır. Bayrak **yetki değildir**: "bu özellik/menü
bu rolde açık mı" sorusunun cevabıdır; yetki (`permissions`, `roles.md`) ayrıca geçerlidir.

Roller: `musteri`, `analizor`, `asistan`, `editor`, `admin`.

## Bayrak anahtarları

Tanımlar (etiket, uygun roller, kilitli roller, varsayılan) frontend'dedir; backend aynı listeyi ve varsayılanları tutar.

- **Özellikler** (`src/lib/features.ts` › `FEATURES`):
  - `favorites` — uygun: analizör, asistan, editör, yönetici · varsayılan: hepsi.
  - `price_visibility` — uygun: herkes · varsayılan: müşteri + yönetici · yönetici kilitli (hep açık).
- **Menü öğeleri** (`src/lib/menuFlags.ts` › `MENU_FLAGS`; uygun roller = `roles`, varsayılan = `roles`, kilitli = `locked`):
  `nav.home`, `nav.orders`, `nav.meetings`, `nav.education`, `nav.services`, `nav.calendar`, `nav.management`,
  `orders.list`, `orders.new`, `orders.archive`, `education.mine`, `education.catalog`, `education.purchased`,
  `education.buy`, `education.requests`, `education.archive`, `manage.siparis-turleri`, `manage.rehber-adimlari`,
  `manage.favori-kategorileri`, `manage.analizor-degistir`, `manage.proje-muhasebesi`, `manage.analiz-sablonlari`,
  `manage.sablon-gorunumu`, `manage.mesaj-sablonlari`, `manage.egitim-listesi`, `manage.modul-listesi`,
  `manage.ders-listesi`, `manage.mentorluk-ayari`, `manage.kullanicilar`, `manage.rol-yonetimi`, `manage.ozellikler`
  (yönetici kilitli), `manage.abonelikler`, `manage.plan-ayarlari`, `manage.indirim-kodlari`, `manage.duyurular`,
  `manage.toplu-mesaj`, `manage.bultenler`, `manage.icerikler`, `manage.bulten-onizleme`, `manage.gorev-panosu`,
  `manage.gorev-listesi`, `manage.gorev-arsivi`, `manage.randevular`, `manage.anasayfa-ayarlari`, `manage.hizmetler`,
  `profile.dashboard` (yönetici kilitli), `profile.settings`, `profile.orders`, `tools.notifications`,
  `tools.data-hide`, `tools.istabot`.

Kural: etkin roller = (kayıtlı roller ya da varsayılan) ∪ kilitli roller, uygun olmayan roller hariç.

## Uç noktalar

| Uç nokta | İstek | Cevap | Yetki |
|---|---|---|---|
| `GET /features` | — | `{ data: { "favorites": ["analizor", "asistan", "editor", "admin"], "price_visibility": ["musteri", "admin"], "nav.home": [...], … } }` — **bütün** anahtarlar, etkin rollerle | oturum açmış herkes |
| `PUT /features/:key` | `{ roles: ["musteri", "admin"] }` | `204` (ya da `{ data: { key, roles } }`). Kilitli roller her zaman eklenir, uygun olmayanlar atılır. Bilinmeyen anahtar 404 | `diger.rol` |
| `DELETE /features` | — | `204`; bütün yapılandırma varsayılana döner | `diger.rol` |

Frontend `GET /features` cevabını giriş sonrası bir kez yükleyip modül önbelleğinde tutar (`useFlags`, `useFeature`
senkron okur); rol değişince (giriş/çıkış) yeniden ister.

## Backend'in uygulaması gerekenler

- **Bayrağı kapalı sayfanın verisi de verilmez:** bir menü bayrağı rol için kapalıysa o ekranın uç noktaları 403 döner
  (ör. `nav.meetings` kapalı → `GET /meetings`; `nav.calendar` → `GET /calendar/events`; `manage.randevular` →
  `/appointments`; `favorites` → `/favorites`; `tools.notifications` → `/notifications`; `profile.dashboard` → `/analytics`).
  Adres–bayrak eşlemesi: `src/lib/menuFlags.ts` › `flagForPath()`.
- **`price_visibility` kapalı rollere** fiyat, tutar, ödeme alanları ve `price_related: true` satırlar (anasayfa,
  bildirimler) hiç gönderilmez (README › Fiyat görünürlüğü).
