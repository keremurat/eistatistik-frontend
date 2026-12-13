# eistatistik — Tasarım Sistemi (Kaynak: mevcut kod)

Bu belge, uygulamada **halihazırda var olan** tasarım kalıplarını sabitler. Amaç: her yeni
sayfa/bileşen/CSS bu belgedeki token, düzen ve bileşen sözleşmelerine uysun; LLM'ler bu
belgenin dışına çıkıp yeni görsel dil, yeni class sistemi veya paralel bileşen icat etmesin.

> Kanonik uygulamalar (değişiklik yaparken bunları referans al):
> - Profil dropdown → [src/app/components/ProfileMenu.tsx](src/app/components/ProfileMenu.tsx)
> - Sipariş detay + Ödeme + Ödeme sözleşme modalı → [src/app/siparislerim/DS260723008/page.tsx](src/app/siparislerim/DS260723008/page.tsx)
> - Kayıt Ol sözleşme modalı → [src/app/page.tsx](src/app/page.tsx) (`LegalModal`)
> - Stil giriş noktası → [src/app/globals.css](src/app/globals.css)
> - Token'lar → [src/app/styles/tokens.css](src/app/styles/tokens.css)
> - Global temel ve breadcrumb → [src/app/styles/foundation.css](src/app/styles/foundation.css)
> - Ortak üst bar, profil ve bildirim kabuğu → [src/app/styles/app-shell.css](src/app/styles/app-shell.css)
> - Rol ayarları merkezi → [src/app/styles/role-settings.css](src/app/styles/role-settings.css)
> - Müşteri dashboard, sipariş ve analiz talebi akışları → [src/app/styles/workspace.css](src/app/styles/workspace.css)
> - Eğitim kütüphanesi, katalog ve satın alma akışları → [src/app/styles/education.css](src/app/styles/education.css)
> - Giriş, kayıt, sözleşme ve şifre sıfırlama → [src/app/styles/auth.css](src/app/styles/auth.css)
> - Analizör dashboard, işler, görüşmeler ve takvim → [src/app/styles/analyst.css](src/app/styles/analyst.css)
> - Yönetim, editör, asistan yönetimi ve ortak yönetim bileşenleri → [src/app/styles/admin.css](src/app/styles/admin.css)
> - Landing, blog ve hizmet pazarlama sayfaları → [src/app/styles/public-pages.css](src/app/styles/public-pages.css)

---

## Yönetici analitik paneli

- Yönetici ana ekranında mevcut `daily-brief` Günaydın kartı korunur. Önceki ciro, iş planları, teslimat, kullanıcı, ödeme ve eski son sipariş kartları kullanılmaz; `.admin-analytics` doğrudan Günaydın kartının devamında yer alır.
- Yönetici `daily-brief` kartının sağ aksiyon alanı `.admin-brief-actions` ile dikey iki bağlantı taşır: birincil `Sipariş Yönetimi`, ikincil `Yaklaşan görüşmeler`. İkincil bağlantı `/admin/takvim` rotasına gider ve koyu kart üzerinde şeffaf/çerçeveli görünerek birincil aksiyonla yarışmaz.
- Yönetici analitik grafiklerindeki gerçek veri öğeleri hover ve klavye focus durumunda `.chart-tooltip` bilgi kutusu gösterir. Sütunda dönem ve sipariş sayısı, alan grafiğinde dönem ve gelir, halka diliminde kategori ve adet, analizör çubuğunda kişi/seri ve sipariş sayısı okunur. Tooltip yalnızca etkileşim sırasında görünür ve filtrelenmiş güncel veriyi kullanır.
- Filtre sırası tarih aralığı, analizör ve sipariş türüdür. Seçimler tek veri kapsamıdır; bütün KPI, grafik ve son siparişler aynı kapsama göre güncellenir.
- Analitik kartlar mevcut 14-16 px radius, `--line`, `--navy`, `--blue` ve açık yüzey yaklaşımını sürdürür. Grafikler bağımlılıksız SVG bileşenleridir.
- Okuma sırası: filtreler, altı özet metrik, sipariş hacmi ve durum, gelir, hizmet ve teslimat, ekip performansı, son siparişler.
- Masaüstünde içerik ekran genişliğini kullanır; 1000 px altında ikili grafikler tek kolona, 760 px altında metrikler iki kolona ve filtreler dikey akışa geçer.

## Rehber adımları yönetimi

- `/admin/rehber-adimlari` yönetim listesidir; mevcut `orders-hero`, `detail-panel` ve `ur-table` kalıplarını kullanır. Boş durumda tablo başlıkları korunur ve panel içinde yönlendirici bir boş durum gösterilir.
- `/admin/rehber-adimlari/ekle` iki kolonlu yönetim formudur. Ana kolonda başlık, metin düzenleyici ve görsel yükleme; sağdaki yapışkan kolonda kaydetme, durum/sıra ve hedefleme ayarları bulunur.
- Metin araç çubuğu tarayıcıya ait zengin metin kontrolü üretmez; mevcut buton, input ve yüzey token'larıyla seçili metne biçim işaretleri ekler. Yazı tipi, boyut ve yön seçimleri `SystemDropdown` kullanır.
- Görseller sürükle-bırak veya dosya seçimiyle eklenir; seçilen görseller yükleme alanında dosya adı ve kaldırma aksiyonuyla listelenir.
- Rehber adımı kayıtları tarayıcı depolamasında saklanır. Form hataları uyarı penceresiyle değil, alanların yanında ve aksiyon panelinde satır içi gösterilir.
- 980 px altında form tek kolona iner; aksiyon ve hedefleme panelleri normal belge akışına katılır.

## 0. Bağlayıcı kurallar (ZORUNLU)

1. **Yeni görsel kalıp üretme.** UI/CSS gerektiren her işte önce buradaki bir kalıbı ara ve
   **aynı class'ları / bileşenleri yeniden kullan**. Uygun kalıp yoksa, en yakın mevcut kalıbı
   uyarla; sıfırdan yeni bir sistem kurma.
2. **Token'ların dışına renk/gölge/radius yazma.** Renkler `:root` değişkenlerinden
   (`var(--navy)` vb.) veya §1'deki tekrar eden değerlerden gelir. Rastgele hex kullanma.
3. **Bu dosyada tanımlı bileşenlerin yapısını (JSX iskeleti + class adları) koru.** Profil
   dropdown, sipariş detay düzeni, ödeme sekmesi ve sözleşme modalı §4–§7'deki iskeletlere
   birebir uymak zorundadır.
4. **Global uygulama iskeletini (`app-shell` → `topbar` → `main`) her
   sayfada aynı kur.** §3'e bak.
5. **İkonlar** yalnızca §2'deki inline-SVG `Icon` kalıbıyla çizilir. İkon kütüphanesi ekleme,
   `<img>` ile ikon getirme.
6. Yeni bir kalıp gerçekten gerekliyse: önce bu belgeye ekle, sonra kodla. Belge ile kod
   birbirini yansıtmalı.
7. **İptal butonları kırmızıdır.** Siparişi, randevuyu, eğitimi, aboneliği vb. iptal eden ya da silen her
   aksiyon her rolde kırmızı (`#c85a51`, hover `#a5372e`, açık zemin `#fff3f2`) görünür: tetikleyici buton
   çerçeveli (`.delivery-cancel-btn`, `.fav-delete`), son onay dolu (`.dm-confirm-danger`, `.fav-delete-confirm`),
   bağlam menüsü satırı `.ctx-item.ctx-danger`. Pencereyi kapatan "Vazgeç" butonları kırmızı değildir.

8. **Menü kaydı + özellik bayrakları:** sistemdeki her menü öğesi (üst bar bağlantıları, Sipariş/Eğitim açılır menü
   satırları, bütün yönetim sayfaları, profil menüsü öğeleri, üst bar araçları: bildirim, veri gizleme, İstabot) tek bir
   anahtarla `src/lib/menuFlags.ts` içinde tanımlıdır; `roles` öğenin o rolde ekranı olan rollerdir. Yeni bir menü öğesi
   eklenirken önce buraya kaydı eklenir, menüyü çizen bileşen `useFlags()(anahtar)` ile ve yetkisiyle birlikte kontrol
   eder. Özellik Bayrakları ekranı bu kayıttan otomatik çizilir (gruplu, aranabilir, rol başına anahtar, grup aç/kapat,
   varsayılana dön); `manage.ozellikler` ve `profile.dashboard` yönetici için kilitlidir.
   Bayrağı kapalı menünün sayfasına adresle de girilmez: `RouteAccess`, `flagForPath()` ile adresi bayrağa eşler ve
   "Bu bölüm hesabınız için kapalı." uyarısıyla rolün anasayfasına döndürür. Düzenleme sayfaları numarasız açılırsa
   (`QueryParamGuard`) listeye döner.
8. **Özellik bayrakları** (`src/lib/features.ts`, yönetim ekranı `/admin/ozellikler`, yetki `diger.rol`): bir özellik
   rol bazında açılıp kapatılabiliyorsa bileşen `useFeature(anahtar)` ile kontrol eder ve kapalıysa hiç çizilmez.
   Mevcut bayraklar: `favorites` (Favoriler; müşteri için kullanılmaz) ve `price_visibility` (Fiyat bilgisi;
   varsayılan yalnız müşteri + yönetici, yönetici kilitli açık). Bayrak yetki değildir; yalnızca arayüzü gizler.
   Şimdilik yapılandırma tarayıcıda tutulur; kalıcılık ve hassas verinin kapalı rollere gönderilmemesi backend işidir.
   `price_visibility` kapalı rolde gizlenenler: sipariş detayında `Güncel Ücret Belirle` ve `Ödeme` bölümleri, ücret
   satırı/kolonu, `İndirim Kodu Tanımla`, yazışmadaki "Ücret teklifi" hareketi, sipariş aktivite günlüğündeki ücret ve
   ödeme kolonları, kullanıcı detayındaki `Cari` sekmesi ve ödeme istatistikleri, anasayfa ve bildirimlerde
   `price: true` işaretli satırlar. Süreç adımı adları ("Ücret belirlendi") tutar içermediği için kalır.
---

## 1. Tasarım token'ları

### Renk değişkenleri (`:root`, globals.css)
| Değişken | Değer | Kullanım |
|---|---|---|
| `--navy` | `#132b46` | Birincil koyu; başlıklar, koyu butonlar, sidebar, aktif tab |
| `--navy-deep` | `#0d2137` | Daha koyu lacivert varyant |
| `--blue` | `#1775a9` | Vurgu / link / marka mavisi |
| `--blue-soft` | `#eaf4f8` | Mavi yumuşak zemin, focus halkası |
| `--ink` | `#17283a` | Gövde metin rengi (`body`) |
| `--muted` | `#6b7c8d` | İkincil metin |
| `--line` | `#dce5ea` | Kenarlık / ayraç |
| `--canvas` | `#f3f6f7` | Sayfa arka planı |
| `--surface` | `#fff` | Kart / panel zemini |
| `--amber` | `#b66d2e` | Uyarı / "onay bekliyor" vurgusu |

### Tekrar eden yardımcı renkler (token değilse bu değerleri kullan)
- Gri metin skalası (koyudan açığa): `#3f556a` → `#54687a` → `#617689` → `#758695` → `#8493a0`
- Başarı yeşili: `#287a55`, `#3c8a6b`, `#3a826c` · yumuşak zemin `#f2faf6`
- Hata / çıkış kırmızısı: `#ad4f4f`, `#c85a51` · yumuşak zemin `#fff3f2`
- Amber rozet zemini: `#b97738`

### Yarıçap (radius)
- Kart/panel/modal: **12–15px** (kartlar 14–15, paneller 13, dropdown 12)
- Buton / input / kutu: **7–9px**
- Küçük çip / ikon kutusu: **5–8px**
- Hap (pill) / nokta: `99px`

### Gölge
- Kart (durağan): `0 8px 25px rgba(19,43,70,.035)`
- Yükseltilmiş / sticky panel: `0 12px 30px rgba(19,43,70,.06)`
- Dropdown: `0 18px 45px rgba(19,43,70,.16)`
- Modal: `0 35px 90px rgba(7,21,36,.32)`

### Tipografi
- Font: **Inter** — `next/font/google`, `--font-inter` değişkeni ([layout.tsx](src/app/layout.tsx)).
- Kompakt ölçek (bilinçli): çoğu gövde **.6–.7rem**, küçük etiketler **.5–.56rem**.
- `.eyebrow` üst etiket: `.63rem`, `font-weight:800`, `letter-spacing:.13em`, BÜYÜK HARF,
  renk `#788b9b` (`.light` varyantı `#83b6d1`).
- Panel başlığı `h2`: `1rem`, `letter-spacing:-.02em`, `var(--navy)`.
- Hero `h1`: ~`2rem` civarı, `letter-spacing` negatif.
- Ağırlıklar: gövde 700, vurgu 800–850.

### Ölçü sabitleri
- `topbar` yüksekliği: **72px**. Sticky paneller/sidebar: **`top: 88px`**.
- Giriş sonrası rol ekranlarında içerik genişliği sabit bir `max-width` ile sınırlandırılmaz.
  `dashboard`, `orders-page`, `detail-page`, `request-page`, `education-page`, `admin-dash` ve
  asistan içerik kabukları `calc(100% - clamp(2rem, 3vw, 3.5rem))` kullanır. Böylece geniş
  ekranlardaki ölü yan alanlar çalışma alanına katılırken güvenli kenar boşluğu korunur. Landing
  sayfalarının kendi içerik genişliği sözleşmeleri bu kuralın dışındadır.
- Sayfa başlığının altına açıklama cümlesi ("Satıra girince … açılır", "… tek yerden takip edin") yazılmaz; başlık
  alanında yalnızca `h1`, sayı çipi ve gerekiyorsa bilgi satırı (ör. kullanıcı `#id · kayıt tarihi · rol`) bulunur.
- Giriş sonrası liste ve katalog ekranlarının ana sayfa başlığı yalnızca `h1` içerir. Başlığın
  üzerinde tekrar eden eyebrow ve altında açıklama paragrafı gösterilmez; sağdaki işlevsel
  aksiyonlar veya özet sayaçları korunabilir. Bu sadeleştirme yalnızca sayfa seviyesindeki
  hero/heading alanına uygulanır, panel ve kart başlıklarındaki bağlamsal etiketleri kaldırmaz.
  Eğitimlerim ve Eğitim Kataloğu ekranlarında bu başlık üst bara yakın, `.7rem` sayfa üst
  boşluğu ve kompakt `82px` başlık yüksekliğiyle hizalanır; eğitim detay akışları etkilenmez.
- Hizmet seçim ekranında başlık ile altı hizmet kartı ilk viewportu oluşturur. Yönlendirme
  paneli kaldırılmaz; ilk bakışta görünmez ve kullanıcı sayfayı aşağı kaydırdığında açığa çıkar.
- Graphical Abstract landing detayı eğitim sayfası kalıbını kullanmaz; diğer hizmet detayları
  gibi hero, güven şeridi, hizmet kapsamı, süreç, SSS ve CTA akışına sahiptir. Hero'nun sağında
  YouTube videosu doğrudan oynatılabilen masaüstü monitör çerçevesinde gösterilir.
- Kırılım noktaları globals.css'te tanımlı; yeni responsive kural eklerken mevcut
  `@media` bloklarının mantığını izle (kartlar 3→2→1 kolon, sidebar yatay kaydırmaya döner).

---

### 1.0 Uygulama paleti — `styles/tokens.css`

Giriş yapılmış ekranların CSS'i renkleri değişkenden alır; yakın tonlar (kanal başına ≤8 fark) bu değişkenlere
bağlanmıştır. Ana gruplar: lacivert `--navy`/`--navy-deep`, mavi `--blue`/`--blue-soft`/`--blue-line`, metin grileri
`--text-muted`/`--text-soft`/`--text-quiet`/`--slate`/`--slate-strong`, çizgiler `--line`/`--line-soft`/`--line-neutral`/
`--line-cool`, zeminler `--surface-soft`/`--surface-hover`/`--surface-input`/`--surface-gray`/`--ring`/`--surface-cool`,
durumlar `--green(-soft)`, `--amber(-soft)`, `--danger`/`--danger-strong`/`--danger-soft`/`--danger-line`. Kırmızı yalnız
bu dört değerdir. Yeni renk gerekiyorsa önce buraya değişken eklenir; CSS değişken tanımlarının kendisi (ör. `--navy:`)
değişkene bağlanmaz. Landing/giriş sayfaları kendi paletini kullanır.

### 1.1 Başlık ve birincil buton ölçeği — `styles/scale.css`

Giriş yapılmış ekranlarda aynı tür başlık ve birincil buton her rolde aynı boyuttadır (dosya en son yüklenir):
- **Sayfa başlığı** (`--title-page`, 1440px'te ~30.6px, 500): liste, katalog, takvim, görüşmeler, yönetim listeleri ve
  ekleme/düzenleme sayfaları. Form sayfaları geri bağlantısının altında `FormPageTitle` ile "Yeni …" / "… düzenle" başlığı taşır.
- **Detay kartı başlığı** (`--title-detail`, ~19.8px, 550): sipariş detayı (müşteri ve personel), ayarlar.
- **Anasayfa selamlaması** (`cd-head h1`) ayrı ve daha büyüktür; landing sayfaları bu ölçeğin dışındadır.
- **Birincil buton**: 42px yükseklik, 12px köşe, `.9rem/650` (`orders-create`, `fav-save`, `settings-save`, `btn-save`,
  `request-submit-button`). Sayfaya özel başlık/buton boyutu yazılmaz.

**Demo verisi:** analizör adları her ekranda aynıdır (Naci Yılmaz, Yasin Yıldırım); bir rolün ekranları aynı "bugün"ü
kullanır (müşteri 24 Temmuz, analizör/yönetici/editör 3 Ağustos, asistan anasayfası 7 Ağustos).

## 2. İkon sistemi (ZORUNLU kalıp)

Her sayfa kendi içinde tipli bir `Icon` bileşeni tanımlar. Kural:

```tsx
type IconName = "arrow" | "bell" | /* ... o sayfanın kullandıkları */;

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    /* ... */
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
    strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
```

- `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `strokeWidth="1.8"`,
  yuvarlak uç/köşe, `aria-hidden="true"`.
- İkon rengi daima `currentColor` (üst elementin `color`'undan gelir).
- Yeni ikon gerektiğinde **mevcut path setinden** kopyala; aynı path'i yeniden çizme.
- Favori aksiyonları her yerde üst bardaki favori menüsüyle aynı yıldız ikonunu kullanır;
  kalp veya yer imi ikonu kullanılmaz. Aktif durumda aynı yıldız dolu gösterilir.
- Renkli/PNG dosya ikonları (Excel, SPSS, PDF…) yalnızca dosya-tipi göstermek için
  `/icons/*.png` + `next/image` ile kullanılır (bkz. `FileTypeIcon` / `RequestFileIcon`).


### 2.1 Kabuk ikon seti — tek kaynak `components/MenuIcon.tsx`

Üst bar bağlantıları (`CustomerNavIcon` bu sete eşlenir), açılır menü satırları, profil menüsü, bildirim ve favori
menüleri, yönetici kenar menüsü, anasayfa parçaları (`DashIcon`) ve bütün yönetim sayfaları **yalnızca** `MenuIcon`
setini kullanır (24px çizgi ailesi). 256'lık dolgulu ikon ailesi uygulamada hiç kullanılmaz. Eğitim modülleri `archive`,
şablonlar `layout` ikonunu kullanır (`layers` yalnızca Hizmetler / Yeni analiz talebi içindir). Aynı kavram her yerde aynı ikondur:

| Kavram | İkon | Kavram | İkon |
|---|---|---|---|
| Anasayfa / Genel bakış | `home` | Siparişler (tüm yerlerde) | `orders` (pano) |
| Hizmetler / Yeni analiz talebi | `layers` | Eğitimler | `education` |
| Görüşmeler | `video` | Takvim / Randevu | `calendar` |
| İşlerim / Görevler | `tasks` | Yönetim | `manage` (dörtlü ızgara) |
| Dashboard | `dashboard` | Ayarlar | `settings` (dişli) |
| Plan/özellik ayarları | `sliders` | Kullanıcılar / Rol | `users` / `role` |
| Bildirim | `bell` | Favori | `star` / `starFilled` |
| Çıkış | `logout` | Profil | `user` |

Yeni bir menü öğesi eklenirken önce bu tablodaki kavram aranır; aynı kavrama ikinci bir çizim eklenmez.
---

## 3. Uygulama iskeleti (her sayfada aynı)

### 3.1 Ekran ölçeği — her ekranda her şey görünür

Giriş yapılmış uygulama ekranları (`.app-shell` içeren her sayfa) **1440×900** tasarım ölçüsüne göre çizilir.
Daha küçük masaüstü ekranlarda bölüm gizlemek ya da kırpmak yerine bütün arayüz orantılı küçülür:

- Ölçek `min(1, genişlik/1440, yükseklik/900)`, alt sınır **0.8**; 1024px altındaki ekranlarda ölçek 1'dir ve
  tablet/mobil kırılımları devreye girer. Örnek: 1366×768 → 0.853, 1280×720 → 0.8, 1920×1080 → 1.
- `src/app/layout.tsx` içindeki satır içi betik değeri ilk boyamadan önce `--ui-zoom` olarak yazar; `tokens.css`
  yalnızca `html:has(body .app-shell)` için `zoom` uygular. Landing ve giriş sayfaları ölçeklenmez.
- Yakınlaştırılmış kökte viewport birimleri de küçülür. Uygulama CSS'inde tam ekran ölçüleri `100dvh/100svh/100vh/100vw`
  yerine `var(--dvh-full)` / `--svh-full` / `--vh-full` / `--vw-full` ile yazılır.
- JS ile konumlanan açılır paneller ölçüyü `src/lib/uiZoom.ts` üzerinden alır: `getBoundingClientRect()` yerine
  `cssRect(el)`, `window.innerWidth/innerHeight` yerine `cssViewport()`. Kırılım (breakpoint) kontrolleri gerçek
  piksel kullanmaya devam eder.
- Ekrana kilitli (`height:calc(var(--svh-full) - …); overflow:hidden`) düzenler küçük ekranda içeriği kırpmamalıdır:
  sığmayan düzen kilidi açar ve sayfa kaydırılır (ör. talep formu 801–1280px aralığında form + "Eklenen dosyalar" +
  "Talep özeti" kilitsiz akar). Bir paneli küçük ekranda `display:none` ile gizlemek yasaktır.

**Mobil (≤800px), bütün roller:** üst barda yalnızca logo ve ikon araçları kalır (İstabot bağlantısı gizlenir); menü
ekranın altında sabit 62px şerittir (müşteri/analizör `main-nav`, personel `admin-nav` aynı görünüm); açılır menüler
alttan yukarı panel olarak açılır. Yönetici dashboard'unda kenar menüsü üst şeride dönüşür, gruplar `Menü` butonuyla
açılan panelde gösterilir. Ana alanın çocukları içerik genişliğine uzamaz (`min-width:0`); sekme şeritleri ve geniş
tablolar kendi içinde yatay kayar, sayfanın kendisi yatay kaymaz.


### Yönetim mega menüsü

- Yönetici üst barındaki `Sipariş Yönetimi`, `Eğitimler` ve `Yönetim` açılır menüleri tek görsel
  sözleşmeyi paylaşır: aynı panel yüzeyi, grup başlığı, sol aksan çizgisi, anlamlı satır ikonları,
  tipografi, satır yüksekliği ve `--blue-soft` hover durumu kullanılır. İçeriği kısa olan ilk iki
  menü tek sütunlu `.admin-section-menu`, yoğun `Yönetim` menüsü iki sütunlu
  `.admin-management-menu` olarak akar; sütun sayısı dışında görsel dil değişmez.
- Açılır menü tetikleyicilerinin oku metin karakteri (`⌄`, `▾`) değildir; her yerde `NavCaret` bileşeni
  (profil okuyla aynı 16px SVG) kullanılır ve tetikleyici `aria-expanded="true"` iken 180° döner.
- Yönetici üst barındaki `Yönetim` açılır alanı iç içe flyout kullanmaz. Her sayfa işlevine göre tek bir
  grupta durur (kaynak: `AdminShell.tsx` `managementGroups`; yöneticinin `adminMenus.manage` listesi boştur):
  - **Sipariş Ayarları:** Sipariş Türleri, Rehber Adımları (sipariş formu adımları), Favori Kategorileri,
    Sipariş Analizör Değiştir, Proje Muhasebesi
  - **Şablonlar:** Analiz Şablonları, Şablon Görünümü, Mesaj Şablonları
  - **Eğitim İçerikleri:** Eğitim / Modül / Ders Listesi, Mentörlük Ayarı ("Eğitimler" menüsündeki
    müşteri "Eğitim İstekleri" ile karışmasın diye "Eğitim Talepleri" adı kullanılmaz)
  - **Kullanıcılar ve Yetkiler:** Kullanıcılar, Rol Yönetimi
  - **Satış ve Abonelik:** Abonelikler, Plan Ayarları, İndirim Kodları
  - **İletişim:** Duyurular, Toplu Mesaj Gönder, Bültenler, Bülten İçerikleri, Bülten Önizleme
  - **Görevler ve Randevular:** Görev Listesi (Kart), Görev Listesi, Görev Arşivi, Randevular
  - **Site Ayarları:** Anasayfa Ayarları, Hizmetler (landing hizmetleri ve SEO sayfaları)
  Editör ve asistan menüleri aynı adları kullanır; tek öğeli alt menü açılmaz, öğe doğrudan bağlantıdır.
- Kategoriler `.admin-management-menu` içinde iki sütunlu (`column-count:2`) bir
  akışa dağıtılır; her kategori `break-inside:avoid` ile bütün kalır ve öğelerini **tek sütun** halinde
  listeler. İki sütun; panelin hem alçak kalıp iç scroll olmadan sığmasını hem de sağa gereksiz
  genişleyip ölü alan bırakmadan dengeli dolmasını sağlar. Kategori
  başlığı `h2`, soluna ince mavi aksan çubuğu (`h2::before`) alır. Öğe ikonları tekrarlı jenerik ikon
  değil, içeriğe uygun anlamlı ikonlardır; hover'da öğe `--blue-soft` zemin alır.
- Mevcut rotalar doğrudan bağlanır; henüz ekranı teslim edilmemiş öğeler menüde planlanan rota
  ile görünür. Menü mevcut `--line`, `--navy`, `--muted`, `--surface` tokenlarını ve yönetici
  üst barının hover/Escape/dışarı çıkınca kapanma davranışını korur.
- Yönetim panelinin kendi içinde dikey scroll oluşmaz. Yoğun içerik kompakt grup ve satır
  ölçüleriyle yerleştirilir. Açılma konumu, hareketi ve kapanma davranışı üst bardaki diğer
  `.admin-menu` dropdownlarıyla aynıdır; yalnızca panel genişliği ve kategorili iç düzeni
  farklıdır. Panel iki kategori sütunlu ve ≤600px genişliğindedir; eski genişliğin altında kalarak sağ
  kenardan taşmayı önler. 680px altında panel sabit konumlanır, tek sütuna iner ve yalnızca bu dar
  görünümde içerik viewport'u aşarsa dikey kaydırmaya izin verilir.

### Sipariş analizörü değiştirme

- `/admin/analizor-degistir` ekranı yönetici kabuğu içinde, ekran genişliğini kullanan iki kolonlu
  bir çalışma alanıdır. Sol ana kolonda kaynak ve hedef analizör panelleri sıralanır; sağdaki
  `.analyst-transfer-summary` seçim özeti masaüstünde `top:88px` konumunda sticky kalır.
- Kaynak ve hedef seçimleri yalnızca ortak `SystemDropdown` bileşenini kullanır. Kaynak seçilmeden
  hedef kontrolü pasiftir; hedef seçeneklerinden seçili kaynak çıkarılır ve kaynak değiştiğinde
  geçersiz hedef seçimi temizlenir.
- Her analizör adıyla birlikte aktif sipariş adedi gösterilir. Özet kartı kaynak, hedef, aktarılacak
  sipariş ve hedefin mevcut sipariş sayılarını aynı veri kapsamından okur.
- Aktarım geri alınamaz bir yönetim işlemidir. Birincil aksiyon, iki analizör seçilene ve kullanıcı
  açık onay kutusunu işaretleyene kadar pasif kalır. İşlem sonrası sayfa içinde başarı bildirimi
  gösterilir; tarayıcı `alert` kullanılmaz.
- Paneller `.detail-panel`, renkler tasarım tokenları, küçük durum/uyarı alanları mevcut bilgi kutusu
  yaklaşımını kullanır. 920px altında özet ana akışın altına iner ve sticky davranış bırakılır.

### Favori kategorileri yönetimi

- `/admin/favori-kategorileri` yönetim listesi, giriş sonrası sade sayfa başlığı + sağ birincil
  aksiyon + ortak `.detail-panel` / `.ur-table` düzenini kullanır. Veri olmadığında tablo başlığı
  korunur; gövdede ikon, kısa açıklama ve tek metin bağlantısından oluşan kompakt empty state yer alır.
- `/admin/favori-kategorileri/ekle` ekranı tek `.detail-panel` içinde canlı önizleme, kategori adı,
  sıra, semantik renk paleti ve inline-SVG ikon seçicisini taşır. Seçiciler yeni bir görsel dil
  üretmez; mevcut form alanı, focus halkası, küçük ikon kutusu ve `settings-actions` kalıplarını
  kullanır. Renk seçimi yalnızca kategori tanımlama verisidir ve mevcut yardımcı renk paletiyle
  sınırlandırılır.
- Yeni kategori formu masaüstünde yönetici üst barının altında kalan görünüm yüksekliğine bütünüyle
  sığar; sayfa ya da panel içinde dikey kaydırma üretmez. Başlık, önizleme, alanlar ve aksiyonlar aynı
  ekranda görünür. Dar ekranlarda kontrollerin erişilebilirliğini korumak için doğal sayfa akışı
  kullanılır.
- Kategori ikonları iki ekranın da kullandığı tek tipli inline-SVG bileşeninden çizilir. Liste ve
  form arasında ikon geometrisi değişmez. Demo akışında kayıtlar tarayıcı depolamasında saklanır;
  kaydetme sonrası listeye dönülür ve sıra değerine göre gösterilir.

### Sipariş / hizmet türleri yönetimi

- `/admin/siparis-turleri` ekranı ortak sade `orders-hero`, birincil ekleme aksiyonu ve
  `.detail-panel` içindeki `.ur-table` yapısını kullanır. Toolbar araması kategori adı, kod ve
  açıklamayı aynı anda süzer; sıra, kod, başlık, açıklama ve durum tek tabloda okunur.
- `/admin/siparis-turleri/ekle` ekranı ana form ile sticky müşteri önizlemesini iki kolonda
  düzenler. Temel bilgiler, içerik, teslimat ayarları ve görsel/fiyat ayarları ayrı
  `.detail-panel` bölümleridir; ancak tek form ve tek kaydetme eylemi olarak çalışır.
- Teslimat zamanı ve teslimat türü satırları etiket + değer çiftleridir. Satırlar aynı panel
  içinde eklenip kaldırılır; native dropdown kullanılmaz. Durum seçimi ortak `SystemDropdown`
  bileşenidir. Önizleme başlık, kod, açıklama ve logo URL değişikliklerini anlık yansıtır.
- Yeni türler demo akışında tarayıcı depolamasına kaydedilir, ardından liste ekranında mevcut
  sistem türleriyle birlikte sıra değerine göre gösterilir.
- Formun kaydetme/iptal işlem kartı masaüstünde sağdaki müşteri önizleme kolonu ile aynı genişlikte
  ve aynı sağ hizada, ekran tabanından güvenli bir boşluk bırakacak biçimde sabit durur. Kartın alt
  hareket sınırı son “Görsel ve fiyat ayarları” panelidir; sayfa sonunda bu panelin alt hizasını
  geçmez. Dar ekranlarda içeriği kapatmamak için normal akışa döner ve tam genişliğe açılır.

### Randevu yönetimi

- `/admin/randevular` yönetim ekranı ortak sade `orders-hero`, birincil ekleme aksiyonu ve
  `.detail-panel` yüzeyini kullanır. Yaklaşan ve geçmiş kayıtlar mevcut `order-tabs` davranışıyla
  ayrılır; sekme sayaçları aynı veri kümesinden hesaplanır.
- Randevu satırları tarih/saat, başlık, müşteri, atanan ekip üyesi ve durum bilgisini tek bakışta
  gösterir. Veri olmayan sekmede büyük boş bir tablo yerine mevcut kompakt empty-state yaklaşımı
  kullanılır.
- `/admin/randevular/ekle` tek formdur. Ana form ile sağdaki `.appointment-actions` işlem paneli
  iki kolonda düzenlenir; işlem paneli masaüstünde `top:88px` konumunda sticky kalır.
- Müşteri ve atanan seçimi yalnızca ortak `SystemDropdown`; başlangıç ve bitiş seçimleri ortak
  `DatePicker` + `TimePicker` bileşenlerini kullanır. Tarayıcıya ait native select, tarih veya saat
  arayüzü kullanılmaz.
- Başlangıç bitişten önce olmalıdır. Zorunlu alan ve tarih sırası hataları sayfa içinde gösterilir;
  tarayıcı `alert` kullanılmaz. Demo akışında kayıtlar tarayıcı depolamasında saklanır ve kayıt
  sonrası randevu listesine dönülür.
- 900px altında form tek kolona düşer; işlem paneli sticky davranışını bırakıp formun altında
  doğal akışa girer.

### Sistem dropdown sözleşmesi

- Form, filtre ve sıralama seçimlerinde tarayıcının native `<select>` arayüzü kullanılmaz.
- Ortak `SystemDropdown` bileşeni ve mevcut `.cs-wrap`, `.cs-trigger`, `.cs-panel`,
  `.cs-option` sınıfları kullanılır. Panel `document.body` altında portal olarak açılır; böylece
  tablo, kart ve overflow alanlarında kesilmez ve sayfa kaydırılırken tetikleyiciye bağlı kalır.
- Seçim değeri ve sayfanın filtre/form mantığı değişmez; bu kural yalnızca görsel ve etkileşim
  tutarlılığı sağlar.

### Portal panellerinin viewport sınırlaması (ZORUNLU)

- `document.body` altına portal ile açılan **tüm** açılır paneller — `SystemDropdown`/`SimpleSelect`/
  `SearchableSelect` dropdownları, `DatePicker` takvimi, `TimePicker` saat seçici, satır/eylem menüleri —
  daima **viewport içinde** konumlanır; ekranın sağ/sol/alt kenarından **taşmaz**.
- Yatayda: tetikleyici genişliğini alan paneller (dropdownlar) tetikleyicinin üstünde kaldığından zaten
  taşmaz. Tetikleyiciden **geniş** sabit panelli bileşenler (`DatePicker` 272px, `TimePicker` 180px) `left`
  değerini `min(max(pad, rect.left), window.innerWidth - panelWidth - pad)` ile kenardan içeride tutar.
- Dikeyde: altta yer yoksa panel yukarı açılır (`SystemDropdown` up/down, `DatePicker`/`TimePicker`
  above/below). Menüler sağ kenara `right` ile bağlanır.
- Yeni bir portal panel/açılır bileşen eklerken bu kenar-güvenliği (yatay clamp + dikey flip) zorunludur;
  panel hiçbir ekranda kırpılmamalı veya ekran dışına çıkmamalıdır.

```tsx
<div className="app-shell">
  <a className="skip-link" href="#main-content">İçeriğe geç</a>
  <header className="topbar">
    <Link className="brand" href="/dashboard" aria-label="eistatistik ana sayfa">
      <Image className="brand-logo" src="/Siyah e-istatistik.png" alt="eistatistik"
        width={300} height={69} priority />
    </Link>
    <nav className="main-nav" aria-label="Ana navigasyon">
      <Link href="/dashboard"><Icon name="home" size={17} />Genel bakış</Link>
      <Link href="/siparislerim"><Icon name="file" size={17} />Siparişlerim</Link>
      <Link href="/egitimler"><Icon name="book" size={17} />Eğitimlerim</Link>
      <Link href="/yeni-analiz-talebi"><Icon name="spark" size={17} />Hizmetler</Link>
    </nav>
    <div className="top-actions">
      <a className="istabot-link" href="https://www.istabot.com/" target="_blank"
        rel="noopener noreferrer" aria-label="İstabot web sitesini yeni sekmede aç">
        <Image src="/istabot-header.png" alt="İstabot" width={1226} height={404} />
      </a>
      <button className="icon-button" aria-label="Bildirimler">
        <Icon name="bell" /><span className="notification-dot">2</span>
      </button>
      <ProfileMenu />
    </div>
  </header>
  <main id="main-content" className="...">{/* sayfa içeriği */}</main>
</div>
```

Kurallar:
- Aktif menü öğesi `className="active"` alır.
- Topbar grid: `auto 1fr auto` (marka / nav / aksiyonlar), `position: sticky; top: 0`.
- Geniş landing header `1600px` üst sınır kullanır; `1681px+` görünümde orta kolon
  `minmax(0,1fr)` olur ve menü aralıkları sıkılaşır. Sağ aksiyon grubu küçülmez veya taşmaz.
- Landing header sayfa kaydırıldığında ölçü, logo genişliği veya aksiyon yüksekliği değiştirmez;
  ilk görünümdeki boyutlarını korur. Scroll konumu için ayrı bir `is-scrolled` varyantı kullanılmaz.
- Marka logosu koyu sayfalarda `Siyah e-istatistik.png`, koyu zeminlerde (auth) `Beyaz…`.
- Auth ekranında beyaz logo ve solundaki sade `auth-back-home` oku tek `auth-logo-shortcut`
  bağlantısıdır; grubun herhangi bir yerine tıklamak landing page'e (`/`) döner.
- Alt içerik sayfaları `back-link` ile bir üst listeye döner:
  `<Link className="back-link" href="..."><Icon name="back" size={16} />… dön</Link>`.
- **Geri-dön + başlık boşluğu standardı (ZORUNLU):** Ekleme/düzenleme/detay ekranlarında geri-dön
  bağlantısı ile ana `h1` başlığı aynı `.favorite-category-create-header` kabı içinde, üstte back-link
  altında h1 olacak şekilde durur. Aralarında yalnızca kabın grid `gap`'i (`.48rem`) bulunur; back-link'e
  ayrıca `margin-bottom` verilmez ve back-link ayrı bir `st-page` grid çocuğu olarak konmaz (bu, ~2rem'lik
  gereksiz boşluk üretir). Başlığın sağındaki birincil aksiyon (ör. `Düzenle`, `Ekle`) başlık satırının
  içinde `space-between` ile yer alır. Bu boşluk tüm ekranlarda tutarlıdır.
- `editor` rolü girişten sonra bağımsız `/editor` çalışma alanına yönlenir; yönetici rotasına
  düşmez. Editör kabuğu ortak `app-shell`, `topbar`, `BrandLogo`, `NotificationMenu` ve
  `ProfileMenu` bileşenlerini kullanır.
- Editör rotaları yeni ve paralel ekranlar üretmez; mevcut sipariş, eğitim, içerik, kullanıcı,
  duyuru, görev ve takvim ekranlarını `/editor/*` altında yeniden kullanır. `AdminShell`,
  `usePathname()` ile editör kipini belirler; editör menüsünde rol yönetimi, proje muhasebesi,
  toplu mesaj ve analizör değiştirme gibi yöneticiye özel bağlantılar gösterilmez.
- Rol anasayfalarında üst `daily-brief` kartından sonraki operasyon akışı mevcut asistan
  kalıbını (`assistant-workspace` → öncelik listesi + iş planları, ardından
  `assistant-queue-strip`) yeniden kullanır. Rol bazında yalnızca metin, sayaç ve hedef rotalar
  değişir; yeni kart ya da paralel CSS dili oluşturulmaz.
- Editör anasayfasında `editor-home-fold`, masaüstünde üst `daily-brief` ile ilk
  `assistant-workspace` bölümünü tek görünür alana sığdırır. Sıkılaştırma yalnızca dikey
  padding, satır yüksekliği ve aralıklar üzerinden yapılır; operasyon kartı kalan viewport
  yüksekliğine esnetilmez, içeriği kadar yüksek kalır.
- Tüm giriş yapılmış rol kabuklarında üst bar aynı genişlik yönetimini kullanır: orta kolon
  `minmax(0,1fr)`, sağ aksiyonlar `flex-shrink:0`, İstabot alanı 96px ve navigasyon iç
  padding'leri akışkan/kompakttır. `801–1500px` arasında uzun profil metni gizlenir; avatar,
  profil menüsü ve rolün tüm navigasyon bağlantıları korunur. Orta navigasyon sağ aksiyon
  kolonunun altına giremez.
- Yönetici/editör ortak takviminde `.cal-sidebar`, masaüstünde `position:sticky; top:88px`
  kullanır; takvim içeriği kaydırılırken renk göstergesi ve kullanıcı filtresi görünür kalır.
  `900px` altında grid tek kolona düşer ve kenar paneli doğal akışa döner.
- Giriş yapılmış sistem kabuklarında sağ altta yüzen genel bir `Destek` butonu gösterilmez.
  Destek iletişimi ayrı sayfa veya bağlamsal işlem üzerinden sağlanır.

---

## 4. Profil dropdown (üst bar) — `ProfileMenu`

Kaynak: [src/app/components/ProfileMenu.tsx](src/app/components/ProfileMenu.tsx). Üst bardaki
profil butonuna tıklanınca açılan menü **bu bileşendir**; her yerde `<ProfileMenu />` olarak
kullanılır, yeniden yazılmaz.

**Yapı:**
```tsx
<div className="profile-menu-wrap" ref={menuRef}>
  <button className={`profile-button ${open ? "open" : ""}`} aria-expanded={open}
    aria-haspopup="menu" aria-label="Profil menüsünü aç">
    <span className="avatar">KM</span>
    <span className="profile-copy"><strong>Kerem Murat</strong><small>Müşteri hesabı</small></span>
    <span className="profile-caret">⌄</span>
  </button>
  {open && (
    <div className="profile-dropdown" role="menu">
      <div className="profile-dropdown-head">
        <span className="avatar">KM</span>
        <span><strong>Kerem Murat</strong><small>kerem@example.com</small></span>
      </div>
      <nav aria-label="Profil işlemleri">
        <Link href="/dashboard#ayarlar" role="menuitem"><Icon name="settings" /><span>Ayarlar</span></Link>
        <Link href="/siparislerim" role="menuitem"><Icon name="orders" /><span>Siparişler</span></Link>
        <Link className="logout" href="/" role="menuitem"><Icon name="logout" /><span>Çıkış yap</span></Link>
      </nav>
    </div>
  )}
</div>
```

**Davranış sözleşmesi (değiştirilemez):**
- Dropdown `profile-menu-wrap` içine konumlanır: `position:absolute; top:calc(100% + 10px); right:0`, genişlik `248px`.
- Açılış animasyonu `profile-menu-in .18s ease-out`.
- Dışarı tıklama (`mousedown`) ve `Escape` menüyü kapatır; her menü öğesine tıklama da kapatır.
- Açıkken caret 180° döner (`.profile-button.open .profile-caret`).
- `aria-expanded`, `aria-haspopup="menu"`, `role="menu"`/`role="menuitem"` zorunlu.
- Çıkış öğesi `.logout` (kırmızı) ve üstünde ayraç. Avatar baş harfleri `.avatar` çipinde.
- Aynı açılır-menü etkileşimi (dış tıklama + Escape + `aria-expanded`) Eğitimler navigasyon
  dropdown'unda da (`education-nav-wrap` / `education-dropdown`) aynı mantıkla kullanılır.

### 4.1 Bildirim menüsü (üst bar zil) — `NotificationMenu`

Kaynak: [src/app/components/NotificationMenu.tsx](src/app/components/NotificationMenu.tsx). Üst
bardaki zil ikonu **bu bileşendir**; `<NotificationMenu />` olarak kullanılır, statik buton bırakılmaz.
Profil dropdown'ıyla **aynı etkileşim sözleşmesini** paylaşır ve `profile-menu-in` animasyonunu kullanır.

```tsx
<div className="notification-menu-wrap" ref={menuRef}>
  <button className={`icon-button ${open ? "open" : ""}`} aria-expanded={open}
    aria-haspopup="menu" aria-label="Bildirimler, N okunmamış">
    <Icon bell /> {unreadCount > 0 && <span className="notification-dot">{unreadCount}</span>}
  </button>
  {open && (
    <div className="notification-dropdown" role="menu">
      <div className="notification-dropdown-head">
        <div><strong>Bildirimler</strong><span>{unreadCount} yeni</span></div>
        <button onClick={markAllRead} disabled={unreadCount === 0}>Tümünü okundu işaretle</button>
      </div>
      <div className="notification-list">
        <Link className="notification-item unread" role="menuitem" href="..." onClick={/* markRead + kapat */}>
          <span className="notification-icon"><Icon /></span>
          <span className="notification-text"><strong>Başlık</strong><small>Meta</small></span>
          <span className="notification-unread-dot" aria-hidden="true" />
        </Link>
        {/* okunmuşlarda .unread ve .notification-unread-dot yok */}
      </div>
      <Link className="notification-dropdown-foot" role="menuitem" href="/dashboard">Tüm bildirimleri gör</Link>
    </div>
  )}
</div>
```

**Davranış sözleşmesi:**
- Zil butonu `.icon-button` kalır; açıkken `.open` (aynı hover zemini). Okunmamış sayısı
  `.notification-dot` (kırmızı `#c85a51`) ile gösterilir, **sıfırsa nokta gizlenir**.
- Tıklama tepkisini yalnızca ikon verir (`.icon-button:active > svg` küçülür, menü açılınca çan `bell-ring` ile
  sallanır); buton ve sayı rozeti hareket etmez. Rozette sayı simetrik iç boşlukla (`padding:0 4px`) dairenin tam
  ortasındadır.
- Dropdown `notification-menu-wrap` içine konumlanır: `top:calc(100% + 10px); right:0`,
  genişlik `min(344px, 100vw - 1.5rem)` (mobilde taşmaz).
- Dış tıklama + `Escape` kapatır; `aria-expanded` / `aria-haspopup="menu"` / `role="menu"`/`"menuitem"` zorunlu.
- Öğe okunmamışsa `.notification-item.unread` (mavi ikon zemini + kalın başlık + sağda mavi
  `.notification-unread-dot`). Öğeye tıklama onu okundu işaretler ve menüyü kapatır.
- Baştaki "Tümünü okundu işaretle" hepsini okundu yapar; okunmamış yokken pasiftir.
- İkon zemini `.notification-icon` (okunmuşta `#eef4f6`, okunmamışta `var(--blue-soft)`),
  dashboard "Son güncellemeler" (`.update-icon`) görsel diliyle uyumludur.

---

### 4.2 Tek açılır menü dili — `styles/dropdowns.css`

Üst bardaki bütün açılır kutular (profil, bildirim, favoriler, `Sipariş Yönetimi` / `Eğitimler` / `Yönetim`,
yana açılan alt menüler, müşteri `Eğitimler`) her rolde aynı tasarımı kullanır; referans profil/bildirim menüsüdür.
- **Yüzey:** `1px var(--line)` kenarlık, 12px radius, beyaz zemin, `0 18px 45px rgba(19,43,70,.16)` gölge,
  `istabot-dropdown-in` girişi; liste menüleri en az 248px genişlik ve `.5rem` iç boşluk.
- **Satır:** 42px yükseklik, `0 .7rem` iç boşluk, 8px radius, `#526a7d` yazı `.68rem/700`, hover `#f1f5f6` zemin +
  lacivert yazı. Her satırda soldaki `MenuIcon` (16px, `#8a97a3`, hover mavi) bulunur.
- **Metin:** cümle düzeni ("Siparişler ve analizler", "Satın alınan eğitimler"); BÜYÜK HARF yazılmaz.
- **Başlık:** tek gruplu menüde tetikleyici adını tekrar eden başlık gösterilmez; çok gruplu menüde grup başlığı sade,
  cümle düzeninde gri küçük metindir.
- **Ok:** aşağı açılan için `NavCaret`, yana açılan alt menü satırı için `NavCaret side`.
- Üst bar bağlantıları ve açılır menü tetikleyicileri aynı yazı boyutundadır (`.84rem/650`).
- Bu kurallar `dropdowns.css` dosyasındadır ve en son yüklenir; menüye özel yeni yüzey/satır stili yazılmaz.

### 4.3 Favorilerim — `FavoritesMenu`

Müşteri dışındaki rollerin üst barında, bildirim zilinin solunda yıldız ikonu (`components/FavoritesMenu.tsx`).
`favorites` bayrağı kapalıysa çizilmez. Açılır kutu bildirim menüsünün yüzeyini ve satırını kullanır: başlık
"Favorilerim" + sayı; satırda amber yıldız kutusu, sipariş adı, altında sipariş numarası çipi
(`.notification-code`) ve bağlam; satır siparişi açar, hover'da sağda beliren çöp kutusu favoriden çıkarır.
Sayı rozeti amber `.favorites-notification-dot`. Favori listesi `FavoritesProvider` ile kök düzende tutulur
(hesap bazında); siparişler liste satırındaki menüden/yıldızdan ya da sipariş detayındaki "Favorilere Ekle"
butonundan eklenir.

## 5. Sipariş detay sayfası düzeni

Kaynak: [src/app/siparislerim/DS260723008/page.tsx](src/app/siparislerim/DS260723008/page.tsx).
Tüm sipariş detayları bu iskeleti kullanır.

```
main.detail-page
├─ back-link                      → "Siparişlerime dön"
├─ header.detail-hero             → grid: 1.2fr | 1fr | auto
│   ├─ .detail-title  (ikon + eyebrow(kod·tarih) + h1)
│   ├─ .detail-current-state  (.state-pulse + MEVCUT DURUM + açıklama)
│   └─ button  → aktif bölüme (ör. "Ödemeye git")
└─ .detail-workspace              → grid: 235px | 1fr
    ├─ aside.detail-sidebar       → koyu (var(--navy)), sticky top:88px
    │   ├─ p  "SİPARİŞ MENÜSÜ"
    │   ├─ nav → button.{active} [Icon + label + opsiyonel <i> rozet]
    │   └─ .sidebar-help
    └─ section.detail-content     → aktif bölümü render eder
```

**Adres:** sipariş detayı numaraya göre açılır: müşteri `/siparislerim/[code]` (veri `siparislerim/orders.ts`), personel
`/admin|editor|asistan/siparisler/[code]`, analizör `/analizor/islerim/[code]`. Liste satırları, anasayfa kartları,
bildirimler ve görüşmeler her zaman kendi sipariş numarasına gider; sabit tek bir sipariş adresine bağlantı verilmez.
Adresteki `?section=` yalnızca o rolde görünen bölümlerden biriyse açılır, değilse genel bakış gösterilir.

**Bölümler (sidebar `Section` state'i ile değişir):** `overview`, `files` (Sipariş
Kalemleri), `payment`, `messages`, `deliveries`, `appointments`, (+teslim
sonrası `extra`). Sidebar öğesi bildirim rozetini `<i>1</i>` ile gösterir (amber `#b97738`).

**Panel kalıbı — her bölüm içeriği bunu kullanır:**
```tsx
<section className="detail-panel">
  <PanelHeading eyebrow="ÜST ETİKET" title="Başlık" description="Opsiyonel açıklama" />
  {/* panel gövdesi */}
</section>
```
`PanelHeading`: `.detail-panel-heading` (min-height 76px, alt kenarlık) → `.eyebrow` + `h2`(1rem) + opsiyonel `span`.
Birden çok panel dikeyde `.detail-stack` (gap:1rem) ile dizilir.

**Tekrar eden panel içerik kalıpları:**
- **Süreç zaman çizelgesi:** `.detail-timeline` → adımlar `done` / `current` / (boş) durumlu. Tamamlanan (`done`)
  ve süren (`current`) her adımın altında o adımın gerçekleştiği tarih ve saat `gün Ay · SS:DD` biçiminde yazar
  (ör. "31 Tem · 09:18"); henüz gelmemiş adımda "Bekleniyor" / "Sırada" ya da "Planlanan · 6 Ağu" yazar. Boş bırakılmaz.
- **Bilgi listesi:** `<dl className="detail-facts">` → `dt`/`dd` çiftleri; kritik değer `dd.warning`.
- **Kilitli durum** (ödeme öncesi teslim/fatura): `.locked-panel` içinde `.locked-state`
  (ikon + h3 + açıklama + "Ödemeye git" butonu). Kompakt varyant `.locked-state.compact`.
- **Dosya satırı:** `FileTypeIcon` (uzantıya göre PNG ikon) + ad/meta + indir butonu.

**Sıkı düzen (personel sipariş detayı):** üst kart (`.admin-detail-hero`) kompakttır: başlık ~1.1rem, durum satırı,
açıklama metni yok, 36px aksiyon butonları; asıl alan sekme içeriğidir. Sipariş dosyaları `auto-fill minmax(230px,1fr)`
ızgarada 30px ikonlu küçük satırlardır. Yazışma akışı sıkıdır (mesajlar arası `.7rem`, balon `.55rem .8rem`, en fazla
%64 genişlik). Görev/Görüşme Notları'nda `Görev ekle` butonu sekme haplarıyla aynı satırda sağdadır, ayrı kutuya
alınmaz. Randevu tarih kutusu 46×48px, gün + normal yazılmış ay kısaltması ("30 / Tem"). Tarih aralığı seçici
kendi boyutunda (300px) açılır, alanın genişliğine yayılmaz; tarihler `gg.aa.yyyy` biçimindedir. Analizör ücreti
`price_visibility` bayrağına bağlıdır.

**Proforma fatura sipariş detayında yoktur.** Proforma fatura ayrı bir hizmettir (`/hizmetler/proforma`,
talep formunda `proforma-invoice`); hiçbir rolün sipariş detayında "Proforma Faturanız" bölümü, Özel Ayarlar'da
proforma oluşturma paneli ya da proformaya giden bağlantı bulunmaz. Proforma siparişinin belgesi o siparişin
`Teslimatlar` bölümünde teslim edilir.

**Görüşmeler / Randevu:** Yönetici, editör ve asistan sipariş detayında `appointments`
bölümü `Randevu` etiketiyle yer alır. Bu bölüm müşteriyle yapılacak siparişe bağlı çevrim içi
görüşmeleri listeler; yetkili kullanıcı aynı panel içinde tarih, saat, süre, kanal ve başlık seçerek
yeni görüşme oluşturabilir. Müşteri sipariş detayında aynı kayıtlar salt okunur `Görüşmeler`
sekmesinde görünür.

**Yönetici sipariş aksiyonları:** Sipariş detayının hero alanındaki `Favorilere Ekle`, `İndirim
Kodu Tanımla` ve `Görev Ata` kontrolleri ölü buton değildir. Favori, mevcut `FavoritesContext`
üzerinden aktif hesaba özel tarayıcı kaydına yazılır ve buton seçili durumunu gösterir. Favori
butonu iki durumda da aynı genişliği korur; metin değişimi hero yüksekliğini veya başlık ölçüsünü
değiştirmez. İndirim ve
görev formları mevcut `.admin-modal`, `.form-field`, `SystemDropdown` ve `DatePicker` kalıplarını
kullanır; başarılı işlem uygulamanın ortak toast altyapısıyla bildirilir. Prototip
kayıtları hesap kimliğiyle ayrıştırılmış `localStorage` anahtarlarında saklanır.

### 5.0.1 Geçici toast bildirimleri

Kullanıcının yaptığı bir işlem sonucundaki kısa başarı, hata, uyarı ve bilgi mesajları normal belge
akışına satır olarak eklenmez. Kök `ToastProvider` üzerinden çağrılır ve `.toast-viewport` içinde
ekranın alt-orta kısmında gösterilir. Toast sayfa ölçüsünü değiştirmez; en fazla üç bildirim üst üste
görünür, varsayılan olarak 3 saniye sonra kendiliğinden kapanır ve kullanıcı tarafından ayrıca
kapatılabilir. Hareket İstabot referansındaki gibi alttan yükselerek giriş ve hafif yukarı hareketle
çıkıştır; `prefers-reduced-motion` tercihinde animasyon kaldırılır. Kalıcı doğrulama açıklamaları,
form alanı hataları ve sayfa içeriğinin kendisi olan başarı ekranları toast'a dönüştürülmez.

### 5.1 Yönetici özel ayarları

Yönetici sipariş detayında `Özel Ayarlar` sol menünün en alt öğesidir. Bu bölüm yalnızca
`audience="admin"` için gösterilir; analizör, asistan ve editörün
paylaşılan detay menüsüne eklenmez. İçerik yeni bir sayfa değildir, mevcut `detail-content`
alanında `detail-stack` ve `detail-panel` kalıplarıyla açılır.

- Sipariş bilgileri: çalışma türü ve sipariş durumu.
- Fatura durumu: oluşturulmamış/oluşturulmuş durum özeti.
- Teslimat ayarları: teslimat şekli, süresi ve `DatePicker` ile özel teslim tarihi.
- Portal tabanlı `DatePicker`, açıldığı inputun üst/alt yerleşimini açılış anında belirler ve
  pencere ya da iç panel kaydırmalarında konumunu `requestAnimationFrame` ile yeniden hesaplar.
  Böylece takvim scroll sırasında alanından kopmaz; hareket boyunca aynı tarafta bağlı kalır.
- Proforma fatura: oluşturma tercihi, iş tanımı, adet, birim fiyat ve KDV özeti.
- İstatistiksel analiz sertifikası: sertifika tercihi ve kimlik/tarih alanları.
- Bağlantılı sipariş: sistemin standart açılır seçim kalıbıyla ilişkili sipariş seçimi.

Bu bölümdeki bütün açılır seçimler `.cs-wrap`, `.cs-trigger`, `.cs-panel`, `.cs-option`; tarihler
ise ortak `DatePicker` bileşenini kullanır. Native `select`, native date picker veya paralel dropdown
görsel dili kullanılmaz. Bölüme özgü `.special-settings-*` sınıfları yalnızca panel içi hizalama,
özet ve durum satırlarını düzenler; renk, radius ve gölge mevcut tokenlardan gelir.

Özel Ayarlar içindeki paneller ilk açılışta kapalıdır ve yalnızca mevcut panel başlık satırları
görünür. Her başlık bütünüyle bir butondur; `aria-expanded` ve `aria-controls` ile kendi gövdesini
bağımsız açıp kapatır. Açılma/kapanma sabit bir `max-height` kullanmaz; `.special-settings-panel-body`
üzerinde `grid-template-rows: 0fr → 1fr` ve opacity geçişiyle içerik yüksekliğine göre kayar.
Başlığın sağındaki chevron açık durumda 180° döner. `prefers-reduced-motion: reduce` tercihinde
geçişler anlık hale gelir. Bir panelin açılması diğer açık panelleri kapatmaz.

---

## 6. Ödeme sekmesi

Kaynak: `Payment` bileşeni, [DS260723008/page.tsx](src/app/siparislerim/DS260723008/page.tsx).
Detay sayfasının `payment` bölümü **bu düzeni** kullanır; eğitim ödeme sayfası da (`payment-summary`) aynı özet/indirim kalıbını paylaşır.

```
.payment-layout                    → grid: minmax(0,1fr) | 340px
├─ section.detail-panel.payment-main
│   ├─ PanelHeading (yönteme göre başlık/açıklama)
│   ├─ [Havale/EFT] .bank-box  (banka bilgileri dl + IBAN/açıklama "Kopyala" + .receipt-upload dekont)
│   │   veya
│   │   [Kart] .secure-card-redirect  (Akbank 3D Secure yönlendirme kartı) + .payment-privacy-note
│   ├─ button.payment-contract-consent[.accepted]   → sözleşme modalını açar (§7)
│   └─ button.pay-button[disabled]                   → sözleşme onaylanana kadar pasif
└─ aside.payment-summary            → sticky top:88px, ÖDEME ÖZETİ
    ├─ h2 (hizmet adı)
    ├─ dl.payment-price-lines  (Hizmet bedeli / İndirim[.discounted])
    ├─ .discount-entry.summary-discount  → İndirim kodu aç/kapa + form (§6.1)
    ├─ dl.payment-total  (Toplam)
    └─ .summary-payment-methods → .payment-tabs (Havale/EFT ↔ Kredi kartı)
```

**Sözleşme onayı kutusu (`.payment-contract-consent`):** `auto 1fr auto` grid →
onay kutucuğu (`span`, onaylıysa `check` + yeşil) + `<strong>` (altı çizili "Sözleşmeyi") +
`<i>` durum ("İncele" / "Onaylandı"). Onaylanınca `.accepted` (yeşil çerçeve/zemin) ve
`pay-button` etkinleşir.

**Ödeme yöntemi tabları (`.payment-tabs`):** iki buton (Havale/EFT · Manuel onay) ve
(Kredi kartı · 3D Secure). Aktif buton `.active` → dolu lacivert. Özet içindeki varyant
dikey/iki satırlı (`.payment-summary .payment-tabs`).

Eğitim satın alma ödeme ekranı da ödeme yöntemini özet panelinde değil, ana ödeme panelinin
başındaki aynı `.payment-method-switch > .payment-tabs` yapısıyla seçtirir. Buton sırası,
aktif durum, Havale/EFT ve Akbank 3D Secure metinleri sipariş detayıyla aynıdır.

### 6.1 İndirim kodu (`.discount-entry`)
- Tetik `.discount-trigger` (`% · İndirim kodu gir · +/−`), `aria-expanded` ile açılır.
- Açık form `.discount-form`: `label`+`input` (BÜYÜK harf) + "Uygula" butonu; girdi boşken buton pasif.
- Durum: `idle | success | error`. Prototipte kod **client tarafında** `EISTATISTIK10` → %10.
  Başarı `p.success` "Kod uygulandı.", hata `p.error` "Kod geçerli değil."
- Not: gerçek sistemde indirim doğrulaması sunucu tarafında olmalı; bu görsel/etkileşim kalıbı korunur.

---

## 7. Sözleşme modalı (kayıt + ödeme öncesi) — `legal-modal`

İki yerde **aynı görsel kalıp** kullanılır ve aynı kalmalıdır:
- **Kayıt Ol** sayfası — `LegalModal` ([src/app/page.tsx](src/app/page.tsx)): Üyelik Sözleşmesi + KVKK.
- **Ödeme** öncesi — `PaymentAgreementModal` ([DS260723008/page.tsx](src/app/siparislerim/DS260723008/page.tsx)): Havale/EFT veya Kart öncesi onay.

```tsx
<div className="legal-modal-backdrop" role="presentation">
  <section className="legal-modal" role="dialog" aria-modal="true" aria-labelledby="...-title">
    <header>
      <div><p>ÜST ETİKET</p><h2 id="...-title">Başlık</h2></div>
      <button aria-label="Pencereyi kapat">×</button>
    </header>
    <div className="legal-scroll-progress" role="progressbar"
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={/* % */}>
      <span style={{ width: `${progress}%` }} />
    </div>
    <div className="legal-document-content" onScroll={handleScroll} tabIndex={0}>
      {loading ? <div className="legal-loading">… yükleniyor…</div> : <pre>{content}</pre>}
    </div>
    <footer>
      <div><Icon name="shield|card" size={18} /><span>{reachedEnd ? "Belgenin sonuna ulaştınız." : "Kabul edebilmek için belgenin sonuna kadar ilerleyin."}</span></div>
      <div>
        <button className="legal-cancel">Vazgeç</button>
        <button className="legal-accept" disabled={!reachedEnd}>Okudum ve kabul ediyorum</button>
      </div>
    </footer>
  </section>
</div>
```

**Davranış sözleşmesi (değiştirilemez):**
- Modal iskeleti `grid-template-rows: auto 3px minmax(0,1fr) auto` (header / progress / içerik / footer).
- Metin `/legal/*.txt`'ten `fetch` ile alınır ve `<pre>` içinde gösterilir
  (`uyelik-sozlesmesi.txt`, `kvkk-aydinlatma-metni.txt`).
- **Sonuna kadar okumadan kabul edilemez:** içerik kaydırıldıkça üstteki `legal-scroll-progress`
  dolar; ilerleme `>= %99` olduğunda `reachedEnd=true` ve ancak o zaman `legal-accept` etkinleşir.
- `Escape` ve `×` / "Vazgeç" modalı kapatır; `role="dialog"` + `aria-modal="true"` zorunlu.

---

## 8. Landing kurum logo şeridi — `landing-logo-marquee`

Kaynak: [src/app/page.tsx](src/app/page.tsx). Landing sayfasının son CTA alanı ile footer'ı
arasında, `/public/davet` altındaki kurum logolarını kesintisiz gösteren tek yatay şerittir.

```tsx
<section className="landing-logo-marquee" aria-label="Birlikte çalıştığımız kurumlar">
  <div className="landing-logo-marquee-track">
    <div className="landing-logo-marquee-group">{/* logolar */}</div>
    <div className="landing-logo-marquee-group" aria-hidden="true">{/* aynı logolar */}</div>
  </div>
</section>
```

Kurallar:
- Sayfada yalnızca bir logo marquee bulunur; ikinci bir kayan metin/logo şeridi eklenmez.
- Kesintisiz döngü için aynı logo grubu iki kez render edilir; ikinci grup ekran okuyuculardan gizlenir.
- Logolar kendi oranları korunarak `next/image` ile gösterilir ve `grayscale(1)` filtresiyle tek gri
  tona indirilir. Logo kartı, renkli vurgu veya kurum adı etiketi eklenmez.
- Hareket yalnızca `transform` üzerindedir. `prefers-reduced-motion: reduce` durumunda animasyon kapanır
  ve şerit yatay kaydırılabilir statik bir listeye döner.
- Şerit footer'ın koyu temasına geçmeden önce açık landing zemininde kalır; kenarlıklar mevcut
  `--line` / landing nötr skalasından gelir.

### 8.1 Landing footer — `LandingFooter`

Kaynak: `src/app/components/LandingFooter.tsx`. Landing header kullanan tüm tanıtım, hizmet,
eğitim ve referans sayfaları bu ortak bileşeni kullanır; sayfa içinde footer kopyalanmaz.
Koyu lacivert zemin üzerinde dört bilgi kolonundan ve ayrı bir alt bardan oluşur:

1. Marka logosu + kısa açıklama.
2. `Hızlı Erişim`: landing üst navigasyonundaki bağlantılar.
3. `Hizmetlerimiz`: landing servis rotaları.
4. `İletişim`: adres, telefonlar ve e-posta.

Alt bar solda telif metnini, sağda Instagram ve X sosyal profil ikonlarını taşır. Sosyal
bağlantılar yeni sekmede açılır; `aria-label`, `rel="noopener noreferrer"` ve görünür
focus durumu zorunludur. İkonlar mevcut ikon sözleşmesine uygun `currentColor` inline SVG'dir.

Masaüstünde kolonlar `minmax(250px,1.35fr) repeat(3,minmax(150px,1fr))`, mobilde tek kolon olur.
Footer içeriği landing genişlik sözleşmesine göre `1480px` içinde merkezlenir.

### 8.2 Hero analiz araçları kartı — `float-tools`

Landing hero'nun sağındaki platform önizlemesi üzerinde, kullanılan analiz yazılımlarını
gösteren tek bir `.landing-float-card.float-tools` bulunur. Kart mevcut yüzen kart yüzeyini,
radius ve gölgesini yeniden kullanır; yeni renk veya ikon sistemi eklemez.

Hero içindeki platform yüzeyi gerçek `/dashboard` rotasını iframe ile çizmez. Bunun yerine
`LandingHeroPreview`, mevcut `landing-product-scene`, `product-scene-header`, `scene-welcome`,
`scene-panel` ve ilerleme kalıplarını kullanarak kişisiz bir çalışma alanı örneği gösterir.
Başlık “Çalışma alanınız hazır”dır; aktif çalışma, teslim tarihi, mesaj sayısı ve ilerleme özeti
ziyaretçiye ürünün değerini anlatır. Gerçek hesap adı veya oturum verisi landing hero'da gösterilmez.

- Araçlar: SPSS, R, Python, STATA, AMOS, LISREL ve Minitab.
- Masaüstünde platform görselinin sağ üstünde konumlanır.
- Mobilde absolute konumdan çıkar, platform önizlemesinin altında statik ve yatay kaydırılabilir olur.
- Kart dekoratif değil bilgilendiricidir; araç adları metin olarak okunabilir kalır.

### 8.3 Landing hizmet listesi — `landing-service-grid`

Landing hizmetleri büyük bento blokları yerine tek kolonlu, sağ-sol dönüşümlü yatay liste
kartlarıyla sunulur. Kart yüzeyi mevcut `landing-service-card` sınır, radius ve renklerini korur.

- Masaüstünde kartlar bölüm genişliğinden daha dar tutulur; tek numaralılar sola, çift
  numaralılar sağa yaslanır.
- Çift numaralı kartlarda görsel sağa alınarak akış ritmi dönüşümlü hale gelir.
- Görsel alanı kart yüksekliğini büyütmez; metin ve eylem tek bakışta taranabilir kalır.
- Tablet görünümünde tüm kartlar bölüm genişliğini kullanır. Mobilde kompakt yatay düzen
  korunur; çok dar ekranlarda görsel metnin üstüne geçer.
- Hizmet sırası, metinleri ve bağlantıları değişmez.

### 8.4 Landing güven kanıtları — `landing-trust-list`

"Nasıl Çalışır?" bölümünden sonra gelen alan bir hizmet listesi değil, kullanıcının
"Neden eistatistik'e güvenmeliyim?" sorusunu yanıtlayan kanıt bölümüdür.

- Üst başlık `.landing-trust-heading`: "Neden eistatistik?" etiketi, güven/süreç mesajı,
  kısa açıklama ve çalışma alanı CTA'sı.
- Alt akış üç `.landing-trust-row` satırından oluşur: güvenli çalışma alanı, şeffaf süreç
  yönetimi ve doğrudan uzman iletişimi.
- Her satır numara, kısa kanıt metni ve gerçek ürün davranışını temsil eden tek mikro arayüz
  içerir. Mikro arayüz dekor değil; dosya durumu, sipariş adımları veya uzman mesajını gösterir.
- Masaüstünde yatay üç kolon, tablet ve mobilde tek kolon kullanılır. Mobilde mikro arayüz
  metinden sonra gelir ve yatay taşma oluşturmaz.

### 8.4.1 Landing “Nasıl Çalışır?” video aksiyonu

`LandingProcess` adım kartlarının altında dekoratif grafik veya sahte arayüz önizlemesi bulunmaz.
Her kartın son satırında `.landing-process-tutorial` video aksiyonu yer alır: solda
“Nasıl Yapılır?” metni, sağda inline SVG oynat simgesi bulunur. Video içerikleri yayına alınana
kadar aksiyon semantik olarak `disabled` butondur; bağlantı açmaz, pasif renk ve `not-allowed`
imleci kullanır. Aktif edildiğinde adım adını içeren açıklayıcı `aria-label` taşımalı ve klavye
odağında görünür focus halkası göstermelidir.
Kart içerikleri flex kolonla düzenlenir; video aksiyonu metin uzunluğünden bağımsız olarak kartın
altına hizalanır.

### 8.5 Landing kullanıcı yorumları — `landing-testimonials-shell`

Sosyal kanıt bölümü güven kanıtlarından sonra, SSS'den önce yer alır ve `id="yorumlar"`
taşır. Üst bar ile footer hızlı erişimde bu anchor'a doğrudan bağlantı bulunur.

- Koyu lacivert yüzey içinde solda 9:16 telefon çerçeveli YouTube oynatıcı, sağda iki katlı yorum akışı bulunur.
  Üst sıra sola, alt sıra sağa kesintisiz ilerler; hover durumunda okunabilirlik için durur.
- Telefon güncel cihaz oranına yakın uzun ve dar bir gövde kullanır. Oynatıcı bölüm en az %35 görünür
  olduğunda sessiz biçimde otomatik başlar; kullanıcı YouTube kontrollerinden sesi açabilir.
- Yorumlar yıldız, alıntı, baş harf avatarı, ad, rol ve kurum bilgisini koruyan kompakt yatay
  kartlardır. Akış kenarlarında maske kullanılarak kartların sert biçimde kesilmesi önlenir.
- Masaüstünde video ve yorum akışları yan yana, mobilde tek kolon akar. Hareket azaltma tercihi
  bulunan kullanıcılar için animasyon devre dışı kalır ve şerit manuel kaydırılabilir olur.

### 8.6 Hizmet detay hero ölçeği

`analysis-hero`, `power-hero`, `validity-hero` ve `proforma-hero` masaüstünde ortak kompakt
içerik ölçeğini kullanırken `100svh` yüksekliğinde kalır; böylece ilk açılışta sonraki bölüm
görünmez. Başlık en fazla 5.35rem, CTA 50px, ürün görseli %94 genişliktedir. Mobil hero
kuralları bu ortak masaüstü ölçeğinin dışında kalır.

İstatistiksel Analiz sayfasındaki ikinci süreç görseli (`visual-analyse`) gerçek bir regresyon
çıktısı dili kullanır: model durumu, güven bandı, gözlem noktaları ve R²/β/p özetleri tek panelde
sunulur. Grafik salt dekoratif olduğundan erişilebilirlik ağacından gizlidir.

Hero içindeki trend çizgisi `analysis-window-chart` sınırlarında kırpılır. Teslim Paketi kartları
boş metin yüzeyleri değildir: rapor sayfası, XLSX hücreleri, yayın grafiği ve video oynatıcı
önizlemeleri ilgili teslim biçiminin üstünde gösterilir.

### 8.7 Danışmanlık hizmet sayfası

Kaynak: `src/app/hizmetler/danismanlik/page.tsx`. Sayfa diğer hizmet detaylarıyla aynı
`LandingHeader`, `analysis-service-page`, `analysis-hero-actions`, `analysis-trust-strip`,
`analysis-faq-section`, `analysis-final-cta` ve `LandingFooter` sözleşmelerini kullanır.

- Hero masaüstünde ilk görünür alanı dolduran asimetrik metin ve gerçek danışmanlık fotoğrafı
  düzenidir. Fotoğraf `next/image` ile sabit oranlı, kırpılmış ve öncelikli yüklenir.
- Uzun hizmet kapsamı tek metin akışı olarak gösterilmez. Konular araştırma tasarımı, veri ve
  analiz, yayın ve sunum gruplarında taranabilir bir kapsam düzenine ayrılır.
- Süreç dört kısa karar adımıyla; uzmanlık kapsamı ise tekrar eden kartlar yerine iki kolonlu
  editoryal satırlarla anlatılır.
- SSS başlıkları diğer analiz hizmetleriyle aynı yedi standart başlığı kullanır ve ortak
  `LandingFaq` bileşeninden render edilir.
- Tüm çok kolonlu yapılar `900px` altında tek kolona iner; fotoğraf ve metin taşma oluşturmaz.

### 8.8 Landing iletişim bölümü

Kaynak: `src/app/components/LandingContact.tsx`. Landing navigasyonu ve footer'daki
`İletişim` bağlantıları ana sayfadaki `#iletisim` bölümüne gider. Ayrı iletişim sayfası yoktur.

- İletişim bölümü kurum logo şeridinden sonra ve ortak footer'dan önce yer alır. Landing
  akışında ikinci bir hero oluşturmaz.
- İletişim bilgileri üç eşit kart olarak tekrarlanmaz. Çalışma saatleri koyu ana yüzeyde;
  adres ve iletişim kanalları sağdaki iki tamamlayıcı yüzeyde gösterilir.
- E-posta eylemi ortak Gmail şablon bağlantısını, telefonlar `tel:` bağlantısını kullanır.
  Instagram ve X bağlantıları yeni sekmede açılır.
- Harita, Google'da doğrulanmış Ondokuz Mayıs Üniversitesi Teknopark adresini Google Maps
  iframe ile ekranın iki kenarına kadar tam genişlikte ve işaretli olarak gösterir. Haritanın
  üzerinde ayrı başlık veya konum etiketi bulunmaz.
  iframe sabit yüksekliğe, açıklayıcı `title` değerine ve `loading="lazy"` niteliğine sahiptir.
- Bölümde otomatik animasyon yoktur. Hover ve aktif geri bildirimleri mevcut landing
  buton geçişleriyle sınırlıdır.

### 8.9 Hizmet seçimi ve tek sayfa analiz talebi

Kaynaklar: `src/app/hizmetler/page.tsx` ve `src/app/yeni-analiz-talebi/page.tsx`. Giriş sonrası
genel `Hizmetler` / `Yeni analiz talebi` eylemleri önce `/hizmetler` kataloğunu açar. Kullanıcı
bir hizmet seçince `service` sorgu değeriyle tek sayfa forma geçer; belirli hizmet kartları
aynı sorgu değeriyle forma doğrudan bağlanabilir.

- Stepper, ileri/geri adımları ve ayrı onay ekranı bulunmaz.
- Yönetici ve editör aynı katalog → tek sayfa form akışını kendi kabuklarında kullanır (§7.6.2.2).
- Form hero'su tek büyük `Yeni analiz talebi` başlığını kullanır; aynı metni tekrarlayan küçük
  eyebrow etiketi veya başlık altında açıklama metni gösterilmez.
- Ana düzen geniş masaüstünde mevcut `request-form-layout` kalıbını üç işlevsel bölgeye yayar:
  solda form, ortada eklenen dosyaların dikey listesi, en sağda talep özeti bulunur. Sayfa yatay
  alanın tamamına yakınını kullanır. Dar masaüstünde özet ve dosyalar sağ sütunda üst üste,
  mobilde formun altında doğal akışta gösterilir.
- `801px` ve üzerindeki ekranlarda form, üst barın altında tek viewport içine sığar ve sayfa
  dikey kaydırma üretmez. Alanlar kompaktlaşır; eklenen dosyalar panel içinde kaydırılır.
  Mobilde erişilebilirlik için doğal sayfa kaydırması korunur.
- Tek viewport sıkılığı metni küçülterek sağlanmaz: form etiketleri en az `.72rem`, alan ve
  özet değerleri `.7rem` civarında tutulur; yardımcı metinler `.58rem` altına düşmez.
- Form hizmet, çalışma başlığı, teslim türü, teslim süresi, çalışma açıklaması ve isteğe bağlı
  dosyaları tek akışta toplar. Zorunlu alanlar dolmadan gönderim etkinleşmez.
- Katalogda seçilen hizmet formda kilitli, salt okunur bir satır olarak gösterilir; form
  içinden değiştirilemez. Farklı hizmet için kullanıcı `/hizmetler` kataloğuna döner.
- `Teslim türü` ve `Teslim zamanı` alanları tarayıcının yerel select görünümünü değil, sistemin
  mevcut `cs-trigger` / `cs-panel` / `cs-option` dropdown kalıbını kullanır. Panel form düzenini
  büyütmeden üstte açılır; dışarı tıklama ve `Escape` ile kapanır.
- Power analizi talebinde teslim türü seçilemez ve `Standart` olarak kilitli gösterilir. Alanın
  altında `Sipariş Görüşmesinde detaylı bilgi aktarılacaktır.` bilgi notu yer alır; teslim zamanı
  diğer analiz talepleriyle aynı seçenek listesini kullanır.
- Online mentörlük talebinde teslim türü `Standart` olarak kilitlidir. `Teslim zamanı` alanı
  `Mentörlük saati` adını alır ve 30 dakika, 1 saat, 2 saat, 3 saat ve 12 saat seçeneklerini
  fiyat metni olmadan gösterir. Sabit fiyat yalnızca en sağdaki talep özetine anlık yansır.
  Kilitli teslim türü alanı ile mentörlük saati dropdown'u aynı genişlik ve yüksekliği kullanır.
- Graphical Abstract talebi açıldığında teslim türü `PowerPoint`, teslim zamanı ise yalnızca
  `7 iş günü` seçeneğiyle önceden doldurulur. Bu hizmette ayrıntılı teslim günü açıklaması gösterilmez.
- Proforma Fatura talebi açıldığında teslim türünde yalnızca `Proforma Fatura Gönderimi`, teslim
  süresinde yalnızca `12 saat` bulunur ve iki değer de başlangıçta seçili gelir.
- Akademik mobil uygulama talebinde iş başlığının hemen altında zorunlu platform seçimi bulunur;
  seçenekler `İOS (Iphone/Ipad)`, `Android` ve `Cross-Platform` değerleridir. Teslim türü bu
  hizmete özel olarak ihtiyaç analizi ve tasarım, mobil uygulama, akademik dokümantasyon, mağaza
  yayınlama ve tam araştırma paketi seçeneklerini; teslim zamanı ise 3 iş gününden 6 aya uzanan
  hizmete özel süre listesini kullanır. Platform seçimi talep özetinde ayrıca gösterilir.
- Dosya yükleme mevcut `request-upload`, `request-file-list` ve `RequestFileIcon` kalıplarını
  değil, sipariş kalemlerindeki kanonik `upload-zone clickable-upload` yapısını;
  sağdaki bağımsız `request-file-panel` içindeki `request-file-list` ve `RequestFileIcon` ile
  birlikte kullanır. Dosya başına üst sınır 25 MB'dir.
- Online mentörlük dışındaki hizmetlerde gerçek fiyat verisi bulunmadığı için sahte tutar
  gösterilmez. Bu hizmetlerde özet, ücretin uzman kapsam incelemesinden sonra bildirileceğini açıklar.
- Başarılı gönderim mevcut `request-success` kalıbıyla aynı sayfada gösterilir.

- Kayıt akışında Üyelik onaylanınca sıradaki KVKK modalı otomatik açılır; her onay ilgili
  onay kutusunu (`membershipAccepted` / `kvkkAccepted`) işaretler.
- Ödeme akışında modal onayı ilgili `...AgreementAccepted` state'ini `true` yapar ve
  `pay-button`'u açar.

---

## 7.5 Ayarlar sayfası (`/ayarlar`)

Kaynak: [src/app/ayarlar/page.tsx](src/app/ayarlar/page.tsx). Profil dropdown'ındaki **Ayarlar**
öğesi buraya gider (`/ayarlar`). Kullanıcı yalnızca **kendi** bilgilerini günceller.
Bu rota yalnızca `musteri` rolüne açıktır. Diğer roller kendi kabuklarındaki `/admin/ayarlar`,
`/editor/ayarlar`, `/analizor/ayarlar` ve `/asistan/ayarlar` rotalarını kullanır; farklı bir rolün
ayar rotası doğrudan yazılırsa kullanıcı kendi rol ana sayfasına yönlendirilir.

Rol ayar ekranları ortak `RoleSettingsContent` bileşenini ve mevcut `detail-page`, `detail-hero`,
`detail-workspace`, `detail-sidebar`, `detail-panel`, `settings-panel-body` kalıplarını kullanır.
Yönetici ekranında ek bir **Sistem ayarları** bölümü vardır. `.settings-hub-list`, mevcut yönetim
ayarlarına giden iki kolonlu bağlantı listesidir; mobilde tek kolona düşer. Bu merkez ayar verisini
ikinci kez üretmez, ilgili yönetim ekranlarına yönlendirir.

- **Düzen §5'i yeniden kullanır:** `detail-page` → `detail-hero` (başlık + `detail-current-state`
  hesap özeti) → `detail-workspace` (koyu `detail-sidebar` + `detail-content`).
- Sidebar bölümleri (`Section` state'i): **Hesap bilgileri** (`account`), **Fatura bilgileri**
  (`billing`), **Güvenlik** (`security`).
- Her bölüm bir `<form className="detail-stack">`; içinde `detail-panel` + `PanelHeading`.
  Panel gövdesi `.settings-panel-body` (padding + `gap`); ikili alanlar `.form-grid` (2 kolon,
  ≤760px'te tek kolon). Alanlar §yeni-analiz'deki gibi `.form-field` (label + input/textarea)
  ve segment seçimler `.choice-field` (pill buton grubu) ile kurulur.
- Panel altı işlem barı `.settings-actions` → solda `role="status"` `.settings-note`
  (`.success` yeşil / `.error` kırmızı) + sağda `.settings-save` (lacivert buton, `check`/`shield` ikon).
- **Bölümler ve alanlar:**
  - Hesap: Ad Soyad*, E-posta*, Cep telefonu · (ek) Akademik: seviye (choice), Üniversite, Fakülte, Bölüm.
  - Fatura: `.choice-field` **Bireysel / Kurumsal**. Bireysel → TC Kimlik No (11 hane). Kurumsal →
    Firma ünvanı, Vergi dairesi, Vergi no. Ortak → İl, İlçe, Fatura adresi (textarea).
  - Güvenlik: Mevcut parola, Yeni parola (≥6), Yeni parola tekrar.
- Doğrulamalar client-side ve prototip amaçlıdır; başarı/hata `.settings-note` ile bildirilir.

---

## 7.6 Yönetici (admin) paneli

Kaynak: [src/app/admin/](src/app/admin/). `admin@eistatistik.com` ile giriş buraya yönlenir
([[demoAccounts]]). Müşteri arayüzüyle **aynı tasarım dilini** (token, kart, panel) kullanır;
fark, veri yoğun "yönetim" düzeni ve custom SVG grafiklerdir.

- **Kabuk:** [AdminShell.tsx](src/app/admin/AdminShell.tsx) — `app-shell` + `topbar`; ortada
  `.admin-nav` (Anasayfa · Sipariş Yönetimi ▾ · Eğitimler ▾ · Yönetim ▾ · Takvim). Dropdown'lar
  §4 davranışını izler (tek `openMenu` state, dış tıklama + Escape kapatır, `aria-expanded`).
  Menü paneli `.admin-menu` (kompakt liste). Üst sağda `NotificationMenu` + `ProfileMenu` yeniden kullanılır.
- **Grafikler:** [charts.tsx](src/app/admin/charts.tsx) — bağımlılıksız custom SVG. `Donut`
  (parça-bütün; merkez `children`), `AreaChart` (zaman serisi, gradient dolgu, `preserveAspectRatio="none"`
  + `vectorEffect="non-scaling-stroke"`), `Sparkline` (KPI trend). Segment/çizgi renkleri **hex** verilir
  (SVG `stroke` attribute'ü CSS değişkeni çözmez), marka tonlarına sadık: navy `#132b46`, blue `#1775a9`.
- **Anasayfa düzeni** ([page.tsx](src/app/admin/page.tsx)), yukarıdan aşağıya:
  1. **Hero:** müşteri panelindeki `.daily-brief` (navy kart) **yeniden kullanılır** — `.admin-brief`
     modifier'ı ile. `.brief-copy` (tarih eyebrow + "Merhaba, Kerem." + bilgilendirme metni) +
     `.brief-stats` (5 bekleyen-işlem metriği: geçen 13 · yaklaşan 44 · ücretlendirilecek 1 · havale onayı 0 ·
     cevap bekleyen 0) + `.primary-button`. İki panelin görsel dili tek tip olsun diye ayrı bir "aksiyon şeridi" yoktur.
  3. `.admin-grid-2` — solda Ciro `AreaChart` (Aylık/Yıllık `.rev-toggle`), sağda Görev `Donut` + `.chart-legend` + `.completion-bar`.
  4. `.admin-grid-3` — Teslimat `.bar-list` + Ek analiz `.split-track`; Kullanıcı KPI + `Sparkline`; Ödeme `Donut`.
     Üç kart **eşit yükseklikte** (`align-items:stretch` + flex kolon kartlar); referans/en uzun kart
     Kullanıcılar'dır (`.user-spark` flex ile kalan alanı doldurur), diğer ikisi ona uzar, footer'lar alta yaslanır.
  5. Son siparişler `.admin-table` (`.t-status` rozetleri: action/active/completed).
- Müşteri, analizör, asistan, editör ve yönetici ana ekranlarındaki `daily-brief` başlığı ortak
  `TimeGreeting` bileşenini kullanır. Kullanıcının yerel saatine göre 06.00–11.59 “Günaydın”,
  12.00–17.59 “Tünaydın”, 18.00–05.59 “İyi akşamlar” gösterilir. İsim verilen rollerde selamlama
  adla tamamlanır; sayfa açık kaldığında dakika bazında kendiliğinden güncellenir.
- Paneller mevcut `detail-panel` + `.detail-panel-heading` kalıbını kullanır; gövde `.admin-panel-body`
  / `.donut-panel-body`, panel altı hızlı bağlantılar `.admin-panel-foot` (orijinal Ciro/Kullanıcı
  istatistik linkleri buraya gömülür). Grafik renkleri ve durum tonları §1 token/paletinden gelir.
- **İlk bölüm görünür alana sığar:** selam + aksiyon şeridi + ciro/görev satırı `.admin-fold`
  içine alınır; geniş ekranda (`min-width:1121px`) `min-height:calc(100dvh - 72px - 1.6rem)` ile
  topbar altındaki alana tam oturur ve ciro `AreaChart` kalan boşluğu doldurur (`.rev-chart` flex).
  Dar ekranda doğal akışa (scroll) döner.
- **Gizlilik (göz) toggle'ı:** üst bardaki göz ikonu (`AdminShell`, `dataHidden` state) durumu
  `DataHiddenContext` ile sayfaya taşır (`useDataHidden()`). Gizliyken **veriler blur değil, gerçekten
  maskelenir**: sayılar `•` ile değişir, grafikler sıfırlanmış veriyle boşalır (donut boş halka, area/spark
  düz çizgi, barlar 0), tablo "Veriler gizlendi" satırına döner. Etiket/başlıklar okunur kalır; göz açılınca
  orijinal veriler geri gelir. Yönetici kabuğu ilk açıldığında veriler varsayılan olarak gizlidir;
  kullanıcı göz düğmesiyle görünürlüğü isteğe bağlı olarak açar.
- **Alt sayfalar** `AdminShell` içinde kurulur. Üst kısımda `.admin-breadcrumb` (Anasayfa · bölüm · **sayfa**).
- **Sayfa başlığı sözleşmesi:** Giriş sonrası müşteri, analizör, asistan, editör ve yönetici
  rotalarının görünür ana başlığı semantik olarak tek bir `h1` olur. Liste, oluşturma ve düzenleme ekranlarındaki `orders-hero`,
  `favorite-category-create-header`, `guide-create-header` ve `education-heading` başlık kabukları
  aynı `68px` minimum yüksekliği, aynı `h1` tipografi ölçeğini ve aynı üst başlangıç çizgisini
  paylaşır. Uygulama üst barı ile `dashboard`, `orders-page`, `detail-page`, `request-page`,
  `education-page` ve `admin-dash` içerik başlangıcı arasındaki üst boşluk masaüstü ve mobilde
  `.45rem`dir; çocuk sayfa kabukları ikinci bir üst padding veya tekil inline margin üretmez.
  `h2` panel/bölüm, `h3` ise kart/satır alt başlığıdır. Detay ekranlarında veriyle değişen çalışma
  adı da sayfanın tek `h1`idir. Landing ve hizmet tanıtım sayfalarının pazarlama hero'ları bu giriş
  sonrası uygulama sözleşmesinin dışındadır.
- **Breadcrumb sözleşmesi:** Giriş sonrası tüm müşteri, analizör, asistan, editör ve yönetici
  rotalarında üst bar ile sayfa başlığı arasında ortak `AppBreadcrumbs` bileşeni gösterilir.
  Yol her zaman rolün kendi `Anasayfa` bağlantısıyla başlar, URL hiyerarşisindeki ilişkili liste ve
  grup adımlarıyla devam eder; son öğe bağlantı değildir ve `aria-current="page"` taşır. Gerçek bir
  ekranı olmayan salt grup adımları metin olarak gösterilir. Ayırıcı, sistemin 24px inline-SVG ikon
  sözleşmesini izleyen küçük chevron'dur. Breadcrumb tek satır kalır, dar ekranda kendi içinde yatay
  kayar ve sayfanın yatay taşmasına neden olmaz. Landing, blog, giriş ve hizmet/eğitim tanıtım
  sayfaları giriş sonrası uygulama navigasyonu olmadıkları için bu kalıbın dışındadır.
- **IAMX konuşma asistanı:** IAMX üzerinde yayınlanan `eistatistik` karakteri ortak
  `IamxChatbot` bileşeniyle sistemin tüm sayfalarında gösterilir. Entegrasyon IAMX'in güncel
  `iamx-widget.js` yükleyicisini, `floating` (Floating Companion) şablonunu, `compact` boyutunu ve başlangıçta küçültülmüş
  durumu kullanır. Böylece tam konuşma panelindeki test/teknik kontroller uygulama arayüzüne taşınmaz;
  açma, kapatma, mobil yerleşim, mikrofon ve erişilebilirlik davranışları resmi widget tarafından
  yönetilir. Marka vurgu rengi `--blue` tokenıyla aynı değerdedir ve istemciye API anahtarı yazılmaz.
- **Yönetim alt sayfası düşey ritmi:** Üst bardaki `Yönetim` menüsünden açılan rotalarda
  `AdminShell`, ana içerik yüzeyine `.admin-management-page` modifier'ını ekler. Bu modifier genel
  `.admin-dash` üst padding'ini `.45rem` seviyesine indirir ve doğrudan çocuk sayfanın ikinci bir
  üst padding üretmesini engeller; başlık ile 72px üst bar arasında tek, kontrollü bir boşluk kalır.
  Uzun ayar/oluşturma formları doğal sayfa kaydırmasını korur. İçeriği kısa olan yönetim ekranları
  aynı kompakt başlangıç sayesinde ek bir "one page" bileşeni üretmeden görünür alana sığar.
  `/admin/analizor-degistir` özelinde eski `4rem` alt tampon kullanılmaz; iki seçim paneli ve aktarım
  özeti masaüstünde tek görünüm hedefiyle akar, 920px altında mevcut tek kolon ve doğal scroll
  davranışı devam eder. İçerik hiçbir viewport'ta `overflow:hidden` ile kesilmez.
- Veriler şimdilik statik/mock; gerçek sistemde backend'den beslenmeli.
- **Grafik etkileşimi:** sütun, alan, halka ve analizör çubukları fare/klavye odağında mevcut
  etiketi ve değeri küçük bilgi kartında gösterir. Halka grafiklerde aktif dilimin kategori adı,
  adedi ve toplam içindeki yüzdesi halkanın merkezindeki toplam bilgisinin yerini geçici olarak alır;
  Halka çevresi SVG sınırından `3px` içeride tutulur; hover sırasında stroke kalınlığı değişmez ve
  böylece hiçbir kenar kırpılmaz. Aktif dilim en son boyanıp yalnızca hafif renk vurgusu alır, diğer
  dilimler sınırlı oranda geri çekilir.
  Halka grafiklerde ayrıca yüzen tooltip kullanılmaz; kategori, adet ve yüzde merkezde okunur. Odak
  ayrılınca merkez ve dilimler toplam görünümüne döner. Aylık gelir çizgisi veri noktalarını değiştirmeden
  kübik Bézier geçişleriyle yumuşatılır; sol eksende sıfırdan başlayan, okunabilir aralıklara
  yuvarlanmış Türkçe sayı formatlı `TL` değerleri gösterilir. Eksen metinleri esneyen SVG'nin
  içinde tutulmaz; sistem fontunun oranlarını koruyan mutlak konumlu HTML etiketleridir. Y ekseni
  geniş ekranda büyümeyen sabit `82px` kolondur; değerler sola hizalanır, çizim bu kolonun hemen
  ardından başlar ve kartın sağ iç kenarına kadar uzanır.
- Teslim Süresi Analizi'ndeki tek değerli radial halka statik bir özet görselidir; hover/focus sırasında
  tooltip ya da yüzen kart açmaz. Performans yüzdesi yalnızca halkanın merkezinde okunur.
- Analitik panelin `Son siparişler` bölümü bağımsız HTML tablo dili kullanmaz. Diğer rollerle aynı
  `.orders-table`, `.orders-table-head`, `.orders-row`, `.order-identity`, `.order-state` ve
  `.context-action` kalıbını yeniden kullanır; yalnızca yöneticiye gerekli müşteri, hizmet ve tutar
  kolonları `.analytics-recent-orders` grid modifier'ıyla eklenir.
- Sütun ve alan grafiklerinin tooltip'i kartın içinde bütünüyle görünür kalır: ilk iki veri noktasında
  sağa, son iki veri noktasında sola açılır; orta noktalarda veri üzerinde merkezlenir. Grafik kartının
  `overflow` sınırında yarım görünmesine izin verilmez.
- Aylık gelir alan grafiğinde aktif dönemi işaretlemek için eğri üzerinde nokta kullanılmaz; hover/focus
  edilen ay, yalnızca ilgili veri noktasından grafiğin sıfır tabanına kadar uzanan ince ve kesik dikey
  kılavuz çizgisiyle belirtilir. Kılavuz ile tooltip, sert belirme yerine 240–300ms `cubic-bezier`
  giriş kullanır; halka vurguları da aynı yumuşak hareket eğrisini izler. Ay etiketleri metin
  genişliğine göre `space-between` ile dağıtılmaz; her biri ilgili veri noktasının yüzde konumuna
  mutlak yerleştirilir, böylece kılavuz çizgisi ve etiket merkezi tam hizalanır.

### 7.6.1 Mevcut Siparişler / Analizler — `/admin/siparisler`

Kaynak: [src/app/admin/siparisler/page.tsx](src/app/admin/siparisler/page.tsx).
**Müşterinin Siparişlerim sayfasıyla (`/siparislerim`) aynı görsel düzeni paylaşır** — aynı CSS sınıfları, aynı
kart-grup yapısı. Tek fark: her satırda müşteri, analizör bilgisi de gösterilir ve grid 5 sütundur.

**Düzen (müşteri §4'teki `orders-page` kalıbı yeniden kullanılır):**

`orders-page` kullanan müşteri, analizör, asistan, editör ve yönetici sipariş listelerinde üst bar
ile ana başlık arasında ikinci bir geniş boşluk bırakılmaz. Ortak sayfa üst padding'i `.45rem`,
`.orders-hero` minimum yüksekliği `68px`'dir; başlık ve aksiyon ilk görünür alana yukarıdan yerleşir.

`Tümü` filtresinde durum bazlı `order-group` başlıkları gösterilmez; bütün kayıtlar tek sipariş tablosunda
birleşir ve satırdaki `order-state` alanı durumu taşır. Durum sekmelerinden biri seçildiğinde yalnızca o
durumdaki kayıtlar gösterilir. Tüm sipariş listeleri varsayılan olarak son güncellenme zamanı azalan
sırada (en güncel üstte) çizilir; müşteri ekranındaki eski/yeni sıralaması da aynı güncellenme alanını kullanır.
Yönetici sipariş listesinin ortak `.orders-toolbar` alanında, aramanın yanında sistemin standart
`.cs-wrap` → `.cs-trigger` → `.cs-panel` → `.cs-option` açılır seçim kalıbını kullanan bir `Analizör`
filtresi bulunur. `.orders-analyst-filter` yalnızca toolbar genişliğini ve 38px kontrol yüksekliğini
ayarlar. Seçim listeyi ve durum sekmelerindeki sayaçları aynı veri kapsamına göre daraltır; editör ve
asistan rotalarında bu yönetici filtresi gösterilmez.

```
.orders-page.admin-orders-page
├─ nav.admin-breadcrumb
├─ header.orders-hero (eyebrow + h1 + .orders-create butonu)
├─ nav.order-tabs  (Tümü · Bekleyen · Aktif · Teslim edilen · İptal edilen — sayaçlı)
├─ section.orders-toolbar  (.orders-search + .result-count)
└─ div.order-groups.admin-orders
    └─ section.order-group[.subdued]
        ├─ header (eyebrow + h2 + sayaç)
        └─ div.orders-table
            ├─ div.orders-table-head  (5 sütun başlık)
            └─ article.orders-row ×N
                ├─ .order-identity   (file ikon + Hizmet tipi + kod·tarih)
                ├─ .order-identity   (user ikon + Müşteri adı + platform)
                ├─ .order-state      (.state-dot[.action/.completed/.cancelled] + Durum + kalan gün)
                ├─ .delivery-cell    (clock ikon + Analizör adı)
                └─ .order-actions    (.context-action "Detay")
```

**5-sütun grid override (globals.css, `.admin-orders` modifier'ı):**
```css
.admin-orders .orders-table-head,
.admin-orders .orders-row { grid-template-columns: 1.35fr 1fr 1.15fr 0.9fr 0.65fr; }
```

**Durum grupları ve `.state-dot` renk eşleşmesi:**
| Grup | Statüler | `.state-dot` sınıfı |
|---|---|---|
| Bekleyen (action) | siparis-verildi | `state-dot action` (amber) |
| Aktif (active) | yapiliyor, yapildi, ek-ucret, ek-yapiliyor | `state-dot` (mavi, default) |
| Teslim edilen (completed) | teslim | `state-dot completed` (muted yeşil) |
| İptal edilen (cancelled) | iptal | `state-dot cancelled` (kırmızı) |

Filtre: tabs (durum grubu) + tek arama input'u (`kod · müşteri · analizör · platform` üzerinde).
Liste, aşağıdaki ortak ekran-duyarlı sayfalama sözleşmesini kullanır.

### 7.6.2 Ortak liste ve sayfalama sözleşmesi

- Giriş sonrası sistemde kayıt koleksiyonu gösteren bütün yönetim, sipariş, eğitim ve kullanıcı
  listeleri Eğitim Listesi ekranını kanonik kalıp olarak kullanır: `.education-list-page`,
  `.st-list-panel`, `.ur-table.edu-table` ve `.ms-pagination`.
- Masaüstünde liste paneli üst barın altında kalan görünür yüksekliği kullanır. Satırlar `64px`
  yüksekliğindedir; `useResponsivePagination` panelin gerçek yüksekliğini `ResizeObserver` ile ölçer
  ve o ekrana sığan kayıt sayısını hesaplar. Dar ekranda güvenli varsayılan kayıt sayısı kullanılır.
- Son sayfadaki eksik satırlar görünmez placeholder satırlarla tamamlanır; böylece sayfalar arasında
  tablo, pagination ve alt sınır konumu değişmez. İçeriğin uzunluğu satır yüksekliğini büyütmez;
  birincil ve ikincil metinler ellipsis ile sınırlandırılır.
- Filtre, arama, silme veya veri değişikliği aktif sayfayı geçersiz kılarsa sayfa güvenli aralığa
  çekilir. Birden fazla sayfa varsa ortak `ListPagination` Önceki, numaralı sayfalar ve Sonraki
  kontrollerini gösterir; tek sayfalık listede gereksiz kontrol çizilmez.

### 7.6.2.1 Yönetim masası dili (İstabot uyarlaması) — `fav-*`

`/admin/dashboard` ve `Yönetim` menüsündeki bütün rotalar `AdminShell` içinde `dash-app` kabuğuyla
(solda koyu `dash-side` sidebar, sağda yuvarlatılmış içerik yüzeyi) açılır. Bu rotaların içerik dili,
İstabot admin/proje listesinin sakin kart dilinin eistatistik tokenlarına çevrilmiş halidir ve
`app-shell.css` içinde `.customer-shell` kapsamıyla tanımlıdır. Yeni bir yönetim ekranı bu sözlükle kurulur:

- **Sayfa:** `.fav-page` → `.fav-head` (solda `h1` + `h1 span` mavi sayaç rozeti + altında tek cümlelik
  gri `p` açıklama; sağda `.orders-create` birincil ve `.user-cancel` ikincil aksiyon). Eyebrow kullanılmaz.
  Detay/düzenleme ekranlarında başlığın üstünde `.fav-back` bağlantısı bulunur.
- **Liste:** `.fav-card` → `.fav-search` (64px arama satırı) → isteğe bağlı `.role-heads` hap sekmeler /
  `.elist-filters` → `ul.fav-list` satırları (`.fav-mark` veya `.stype-code` ikon kutusu, `.fav-copy`
  başlık + `small` özet, `.fav-count` / `.stype-status` / `.user-chip` çipleri, sonda chevron). Boş durum `.fav-empty`.
- **Form:** `.stype-layout` (ana kolon + 300px yapışkan özet) → `.stype-stack` içinde `.fav-card.stype-section`
  (başlıkta `.fav-mark` + `h2`), alanlar `.stype-field` (`span` etiket, 44px/12px radius input, `small` ipucu),
  ızgaralar `.stype-grid.two|three`, açma/kapama `.role-option` + `.role-switch`, ekleme `.stype-add`.
  Özet paneli `.fav-card.acct-summary` → `.acct-rows` + `.fav-save` (+ ikincil `.user-cancel`).
- **Kart yüzeyi:** kenarlık yerine `0 0 0 4px #f1f2f4` halkası + `0 4px 12px -2px rgba(19,43,70,.05)` gölgesi;
  renk yalnızca ikon kutusunda ve çiplerde kullanılır. Çipler cümle düzeninde, `.75rem / 650`, 6px radius.
- Büyük harfle girilmiş kişi adları ekranda `taskFormat.kisiAdi()` ile Türkçe başlık düzenine çevrilir;
  atanan kişiler `basHarf()` rozetiyle gösterilir. Veri değiştirilmez.

### 7.6.2.2 Rol ekranlarında İstabot dili (müşteri, analizör, asistan, editör, yönetici üst bar)

Yönetim masasının §7.6.2.1 sözlüğü üst bar kabuğundaki iş ekranlarına da uygulanır. **Tüm rol anasayfaları**
(`/dashboard`, `/analizor`, `/asistan`, `/editor`, `/admin`) müşteri anasayfasının `cd-*` diline geçmiştir; lacivert
`daily-brief`, `assistant-workspace`, `home-task-row` artık anasayfalarda kullanılmaz.

**Müşteri anasayfası (`main.dashboard.cd-page`):** lacivert `daily-brief` kartı kullanılmaz. Sıra: sade `fav-head`
başlık (gri tarih, `TimeGreeting` h1, tek cümle özet, sağda `orders-create` “Yeni analiz talebi”) → `.cd-stats` üç
`fav-card` özet kartı (`fav-mark` ikon + sayı + etiket, ilgili listeye bağlantı) → `.cd-grid`: solda `Bugün` akışı
(saat kolonu, sol renk çizgili gövde, cümle düzeninde `.cd-chip` tür etiketi, birincil `orders-create` / ikincil
çerçeveli aksiyon), sağda `Hizmetlerimiz` karuseli (landing `ServiceMock` önizlemesi, otomatik döner, hover/focus'ta
durur) → `Aktif analizler` `fav-list` satırları (durum çipi + ilerleme çubuğu) → `.cd-lower`: eğitim ilerlemesi ve
`Son güncellemeler`. Büyük harfli eyebrow etiketleri kullanılmaz. Çip tonları: mavi `#eaf4f8/#1775a9`, amber
`#fff8ef/#b66d2e`, nötr `#f4f5f6/#526b7e`, yeşil `#e6f5ec/#287a55`, kırmızı `#fff3f2/#c85a51`. `main` kaydırma kabı olduğundan grid satırları `max-content`'tir.

**Diğer rol anasayfaları** aynı parçaları `components/home/DashboardParts.tsx` üzerinden kullanır; yeni parça yazılmaz:
`DashHead` (başlık) → `DashStats` (3 kart; 4 kart için `.cd-stats-4`) → `.cd-grid` (`DashAgenda` "Bugün" +
`DashUpdates` ya da `TaskPlanCard` "İş planı") → `DashWorkList` (teslim planı / takip edilmesi gerekenler) →
`DashUpdates`. Yönetici anasayfası ayrıca etkileşimli "Sipariş istatistikleri" panosunu (`home-stat-grid`) korur;
yönetici/editör sayfası `AdminShell` içinde olduğundan kök `div.cd-page.cd-staff`'tır.

**Doğrudan yönlendirme sözleşmesi (`src/lib/queryState.ts`):** anasayfadaki her kart, satır, bildirim ve aksiyon
olayın gerçekleştiği yere gider; genel listeye bırakılmaz.
- Liste ekranları `?tab=` ile ilgili sekmede açılır: müşteri `/siparislerim?tab=active|action|completed|cancelled`,
  `/gorusmelerim?tab=today|upcoming|completed`; analizör `/analizor/islerim?tab=new|active|waiting|delivery|completed`,
  `/analizor/gorusmeler?tab=…`; personel `…/siparisler?tab=action|active|completed|cancelled`.
- Detay ekranları `?section=` ile ilgili bölümde açılır: müşteri `files|payment|messages|deliveries|appointments`,
  personel `items|pricing|payment|messages|analyst|delivery|appointments|…`.
- "Aktif analiz" kartı → aktif sekmesi, "Bekleyen işlem" → bekleyen/onay sekmesi, "Yaklaşan görüşme" → görüşmeler
  yaklaşan sekmesi. Kart sayısı, gittiği sekmedeki sayıyla aynı olmalıdır.
- `DashUpdates` ve bildirim menüsü satırı: üstte ne olduğu, altta sipariş numarası çipi (`.cd-code` /
  `.notification-code`) + bağlam + zaman; tıklanınca o siparişin ilgili bölümü açılır.
- **Takvim ekranları** tek tasarımdır: yönetici/editör/asistan `CalendarContent` (`.staff-calendar`) analizör takviminin
  sınıflarını (`analyst-calendar-*`, `analyst-month-*`, `analyst-day-agenda`) kullanır; hafta pazartesiden başlar, kişi
  filtresi araç çubuğundaki açılır seçicidir, sağ panel seçili günün planıdır (saat, tür, sipariş kodu, analizör).
  Analiz mavi, Görüşme amber.
- **Takvim ekranları** (analizör `/analizor/takvim`, yönetici/editör/asistan `CalendarContent`): oklar görünüme göre bir
  ay / hafta / gün gezinir, `Bugüne dön` bugüne getirir; takvim gerçek tarihten çizilir. Ay hücresinde gün numarasının
  yanında o günün kayıt sayısı rozeti (`.analyst-day-count` / `.cal-day-count`) yazar; hücrede en fazla 2 kayıt görünür, tamamı güne tıklayınca sağdaki planda (analizör) ya da gün görünümünde listelenir.
  Masaüstünde takvim ekran yüksekliğine sığar, ayın bütün haftaları görünür.
- **Görüşmeler ekranı** (`/gorusmelerim` müşteri, yetki `menu.gorusme`; `/analizor/gorusmeler`): başlık + "Sıradaki
  görüşme" kartı sayfada, gövde ortak `components/MeetingsBoard.tsx`. Masaüstünde liste ve takvim kartı ekranın altına
  kadar uzar (altta boşluk kalmaz), liste kendi içinde kayar. Takvim gerçek ayı çizer: ay okları ve `Bugün` butonu gezinir,
  bugün mavi halka, görüşmesi olan gün kalın + nokta, seçili gün dolu lacivert; altında açıklama (`.calendar-legend`).
  Güne tıklamak soldaki listeyi o güne süzer ve aramanın yanında kaldırılabilir gün etiketi (`.meeting-day-filter`)
  gösterir; aynı güne tekrar tıklamak ya da etiketi kapatmak süzmeyi kaldırır. Takvim altı seçili günün görüşmelerini
  (saat, başlık, kişi, süre) bağlantı olarak, seçim yokken ayın görüşme sayısını gösterir. Ay kısaltması "Tem" gibi
  normal yazılır, büyük harf ve harf aralığı kullanılmaz.

Kurallar `app-shell.css` içinde `.customer-shell` kapsamıyla tanımlıdır:

- **Sayfa başlığı:** liste/katalog ekranları müşteri `Siparişlerim` kalıbını kullanır:
  `header.orders-hero > div > .orders-title (h1 + .orders-count) + p` açıklama, sağda `.orders-create`.
  Başlığın üstünde eyebrow, yanında sekme sayaçlarını tekrarlayan özet kutuları bulunmaz.
- **Liste yüzeyi:** sekmeler `.order-tabs`, araç çubuğu ve tablo tek `.orders-board` beyaz kartında durur;
  liste içinde ikinci bir "eyebrow + h2" başlığı tekrarlanmaz. `ur-table` / `st-list-panel` ortak listeleri,
  analizör iş/görüşme listeleri ve eğitim kayıt listeleri aynı tablo başlığı (`#f4f5f6`, `.75rem / 650`,
  büyük harf yok) ve 76px satır ritmini kullanır.
- **Detay ekranları:** müşteri ve personel sipariş detayı ile eğitim kayıt detayı `.order-detail` sınıfını
  paylaşır: beyaz hero kartı, beyaz 260px sol menü (`Sipariş menüsü` cümle düzeninde), panel başlıklarında
  yalnızca `h2`, sekme çubukları hap butonlar, form alanları 44px / 12px radius. Analizör ve asistan
  detayları `<main className="admin-dash">` içinde render edilir.
- **Üst etiketler:** JSX'te büyük harfle yazılmış `.eyebrow` metinleri CSS ile Türkçe cümle düzenine
  (`lowercase` + `::first-letter`) çevrilir ve `.75rem / 650` gri etiket olur. Sipariş kodu gibi büyük harf
  kalması gereken etiketler `.eyebrow.keep-case`, koyu kartlardaki etiketler `.eyebrow.light` kullanır.
- **Takvim:** analizör takvimi ve personel ortak `CalendarContent` aynı başlık kalıbını, beyaz halka
  gölgeli takvim yüzeyini ve hap biçimli görünüm seçicisini kullanır; ay etiketi büyük harfe çevrilmez.
- **Kişi adları:** büyük harfle saklanan müşteri/atanan adları ekranda `lib/nameFormat.kisiAdi()` ile
  gösterilir; veri değiştirilmez.
- **Yeni analiz talebi (personel):** `/admin|editor/yeni-analiz-talebi` eski 5 adımlı sihirbazı kullanmaz.
  Müşterinin `ServiceSelectionContent` (katalog) ve `NewRequestContent` (tek sayfa form) bileşenleri
  personel kabuğunda yeniden kullanılır; `?service=` yoksa katalog, varsa form gösterilir (§8.9).
- **Hizmet kataloğu görselleri:** `ServiceSelectionContent` kartları eski `/service-illustrations/*.png`
  çizimlerini kullanmaz; landing ve müşteri anasayfası karuseliyle aynı `ServiceMock` ürün önizlemesini
  `.service-illustration.service-mock-visual` kutusunda (150px, açık mavi degrade, alt kenarda maske) gösterir.
- **Eski müşteri raporu:** `/admin/kullanici` yeni ekran değildir; `?arama=` adına göre
  `/admin/kullanici-yonetimi/[id]` detayına, eşleşme yoksa kullanıcı listesine yönlendirir.

### 7.6.3 Görev listesi kanban panosu — `/admin/gorev-isleri/gorev-listesi-kart`

Kaynak: [src/app/admin/gorev-isleri/gorev-listesi-kart/page.tsx](src/app/admin/gorev-isleri/gorev-listesi-kart/page.tsx)
(`TaskKanbanContent`). Görev işleri bu ekranda yatay kaydırmalı bir kanban panosu olarak
gösterilir. Pano davranışı eistatistik'e özeldir; görsel dili §7.6.2.1 yönetim masası sözlüğünü kullanır.

```
.fav-page.kanban-page
├─ header.fav-head  (h1 "Görev Panosu" + sayaç · açıklama · .task-head-actions: .user-cancel Yeni pano / .orders-create Yeni görev)
├─ section.fav-card.task-toolbar  (.fav-search + .task-toolbar-filters: Etiket, Atanan SimpleSelect + .fav-count)
└─ div.kanban-board  (overflow-x:auto)
    └─ div.kanban-col[.drag-over] ×N   (min-width 300px, pano başına; drag-over'da --blue-soft zemin)
        ├─ .kanban-col-head  (.kanban-col-dot.{pano key} + .kanban-col-title + .kanban-col-count)
        └─ article.gorev-card[.dragging] ×N   (draggable, fav-card halka gölgesi)
```

Pano adları cümle düzenindedir (`Yapılacaklar`, `Yapılıyor`, `Yapıldı`); kolon noktası yönetici
anasayfasındaki görev kolonlarıyla aynı amber/mavi/yeşil eşleşmeyi kullanır.

**Görev listesi — `/admin/gorev-isleri/gorev-listesi`:** aynı `.fav-head` başlığı; `.fav-card.task-toolbar`
içinde arama, seçim sayacı ve `.task-bulk-btn` toplu `Taşı` / `Arşivle` aksiyonları (seçim yokken pasif).
Her pano katlanabilir bir `.fav-card.gorev-liste-section`'dır; satırlar `.gorev-liste-row` (onay kutusu,
başlık + özet, atanan rozeti, tarih, etiket çipi, satır menüsü). Arama bütün panolara uygulanır; boş pano
`.gorev-liste-empty` satırı gösterir.

**Görev arşivi — `/admin/gorev-isleri/arsiv`:** tablo kullanılmaz. `.fav-card` → `.fav-search` →
orijinal panoya göre `.role-heads` sekmeleri → `.fav-list` içinde `.task-archive-row` satırları (atanan
rozeti, başlık + özet, atanan ve kaynak pano, etiket çipi, görev/arşiv tarihleri, `Geri al` + silme).
Silme satır içinde onay ister; geri alma ve silme sonucu toast ile bildirilir. Dar ekranda tarih ve
atanan kolonları gizlenir, işlemler satırın altına iner.

**Görev kartı (`.gorev-card`):** üstte `.gorev-etiket-*` çipi + `.gorev-card-tarih`,
ardından `.gorev-card-title`, opsiyonel `.gorev-card-meta` (sipariş kodu / müşteri · telefon),
`.gorev-card-desc` (3 satır clamp) ve `.gorev-card-foot` (baş harf rozetli atanan + 3-nokta `CardMenu`:
Düzenle / Arşivle / Sil). Etiket çipleri `.user-chip` paletini izler: Acil `#fff6f5/#ad4f4f`, Arama Talebi
`#eaf4f8/#1775a9`, Önemli `#fff8ef/#b66d2e`, Düşük Öncelikli `#f4f5f6/#526b7e`, Hatırlatma `#eef8f2/#287a55`.

**Sürükle-bırak (canlı sıralama — "yer açan" kartlar):** Kartlar `draggable`'dır. Native HTML5
drag event'leri kullanılır; harici drag-drop kütüphanesi eklenmez. Davranış İstabot projeler
listesindeki CDK sortable mantığını taklit eder: sürüklerken kenarda ekleme çizgisi gösterilmez,
bunun yerine liste **canlı olarak yeniden sıralanır** — başka kartların üstüne/altına geldikçe o
kartlar kayıp yer açar. Hedef konum, üzerine gelinen kartın dikey orta noktasına göre
üstte/altta olmakla belirlenir ve o anda `moveGorevTo` ile dizide gerçekten taşınır. İmleçte kartın
tam hali taşınır (tarayıcının native drag image'i); listedeki kopya `.gorev-card.dragging` ile
**soluk bir gölge** (`opacity:.4`) olarak kartın yeni konumunu gösterir — içeriği gizlenmez.
Diğer kartların yeni konumlarına yumuşak geçişi FLIP ile yapılır: her render'da `useLayoutEffect` eski/yeni
`getBoundingClientRect` farkını `transform: translate` olarak uygulayıp `.18s` içinde sıfırlar.
Kartın boş alanına bırakma görevi kolonun sonuna taşır; üzerine gelinen kolon `.drag-over` ile hafif
tonlanır. Yeniden sıralama idempotenttir (sıra değişmiyorsa state güncellenmez, titreme olmaz) ve
komşu kart kimliğine (`anchorId`) dayandığından filtre/arama aktifken de tutarlıdır. İmleç kart
üzerinde `grab`, sürükleme sırasında `grabbing`; 3-nokta menü tetikleyicisi `pointer` kalır. Native
DnD klavyeyle erişilebilir olmadığından, klavye kullanıcıları için pano değiştirme yolu görevi
Düzenle → `Pano Adı` açılır seçimiyle taşımaktır (bu yol korunur).

**Arama ve filtre:** `.fav-card.task-toolbar` içinde `.fav-search` (başlık, açıklama, atanan,
sipariş kodu, müşteri adı/telefonu üzerinde Türkçe locale ile arar), ardından `.task-toolbar-filters`
içinde iki `SimpleSelect` (Etiket ve Atanan; ilk seçenek "Tüm …") ve eşleşen görev sayısını gösteren
`.fav-count`. Filtre/arama tüm panolara birlikte uygulanır; kolon sayaçları (`.kanban-col-count`)
filtrelenmiş kümeyi yansıtır. Dar ekranda filtreler arama satırının altına sarar.

**Pano ekleme / görev ekleme-düzenleme:** `.admin-modal` kalıbını kullanır; açılır seçimler
`SimpleSelect` (portal + §Portal viewport kuralı), tarih/saat `DatePicker` + `TimePicker`.
Başarı/işlem bildirimleri ortak `ToastProvider` ile verilir. Veriler prototipte statiktir;
`readOrderTasks()` ile hesap bazlı tarayıcı kayıtları hydration sonrası listeye eklenir.

---

### 7.7 Landing Dynamic Island navigasyonu

Landing üst navigasyonunda birinci seviye bağlantılar ve dropdown başlıkları aynı tipografiyi
kullanır. Masaüstü temel değeri `.78rem / 760`, geniş ekranlarda `.76rem`, 1281–1600px aralığında
`.70–.74rem` ölçeğidir. Metinler koyu ve okunaklı kalmalı; sığdırmak amacıyla `.70rem` altına
indirilmemelidir. Mobil açılır menü kendi mevcut `.74rem` değerini korur.
Dynamic Island yüzeyi tüm ekran boyutlarında opak beyazdır; arkasındaki hero görselini gösteren
saydamlık, blur veya backdrop-filter kullanılmaz. İnce sınır ve mevcut hafif gölge yüzey ayrımını
sağlar.

### 7.8 E-posta doğrulama durumu — `/hesap-dogrulama`

E-posta doğrulama sayfası yeni bir görsel dil oluşturmaz. §7.8.1 `AuthLayout` düzenini ve
`auth-reset-success`, `auth-confirmation-panel`, `auth-primary-button` kalıplarını kullanır.

- Sayfa açılışında token otomatik tüketilmez. Kullanıcı `E-posta adresimi doğrula` düğmesine
  açıkça basınca confirmation isteği gönderilir; böylece e-posta güvenlik tarayıcıları hesabı
  kullanıcıdan önce doğrulamaz.
- Bekleme, başarı ve hata aynı `.auth-confirmation-panel` alanında gösterilir. Başarı mevcut
  `.auth-reset-success` yeşil durumunu; hata `.auth-reset-success.error` kırmızı varyantını kullanır.
- Kalıcı doğrulama sonucu toast değildir. `role="status"` / `role="alert"` ile sayfa içinde kalır.
- Başarı durumunda giriş ekranına bağlantı, hata durumunda geçersiz/süresi geçmiş link açıklaması
  gösterilir. Ham confirmation tokenı görünür metne, log mesajına veya localStorage'a yazılmaz.
- API isteği aynı-origin `/api/v1` yolu üzerinden gider ve önce CSRF tokenı alır.

### 7.8.1 Giriş / kayıt düzeni — `/giris` (İstabot uyarlaması)

Giriş ve kayıt aynı sayfadadır ama **panel kaydırma/geçiş efekti yoktur**; mod değişince form doğrudan değişir ve
adres `history.replaceState` ile güncellenir (`/giris` ↔ `/giris?mod=kayit`, varsa `&talep=` korunur).
- **Sol vitrin `.signin-showcase` (masaüstü %58, ≥1024px):** 24px radius lacivert panel (`#1775a9 → #132b46 → #0d2137`).
  `AuthShowcase` eğik düzlemde dört satır ürün kartını (landing `ServiceMock` önizlemeleri, cam çerçeveli `.signin-card`)
  zıt yönlerde yavaşça kaydırır; `.signin-fade` alt ve kenarları zemine soldurur. Sol üstte geri oku + beyaz logo
  (`/`), sol altta başlık, açıklama ve hizmet hapları; talep akışında haplar yerine `.auth-intent-steps`.
  Hareket azaltma tercihinde kayma durur. 1024px altında vitrin gizlenir, formun üstünde logo görünür.
- **Sağ form `.signin-panel`:** 420px ortalı kolon; ortalı `h1` + açıklama; etiketi üstte, ikonsuz `.signin-field`
  (44px, 12px radius, 1.5px `--line` kenar, odakta `--blue` halka; hata kırmızı kenar + alt metin); ikili alanlar
  `.signin-row-fields`; mevcut `auth-form-options`, `auth-legal-consents`, `auth-primary-button` (lacivert, 46px),
  `auth-divider`, demo hesaplar / Google ve `.signin-switch` mod bağlantısı.
- Düzen ortak `AuthLayout` bileşenidir (`src/app/giris/AuthLayout.tsx`; vitrin + form paneli + mobil logo + alt not)
  ve etiketli alan `SignField` de oradadır. Giriş/kayıt, şifre sıfırlama (`/sifre-sifirlama`) ve e-posta doğrulama
  (`/hesap-dogrulama`) aynı düzeni kullanır; eski `auth-page` / `auth-card` / `auth-brand-panel` kabuğu kullanılmaz.

### 7.9 Gerçek session girişi — `/giris`

Giriş paneli §7.8.1 düzenini kullanır; demo modu kapalıyken demo hesap ve localStorage ile kimlik
doğrulama yapmaz. Form aynı-origin Rails session API'sine bağlanır.

- E-posta biçimi ve boş parola istemci tarafında kontrol edilir. Login ekranı parolanın kayıt
  politikasını yeniden uygulamaz; parolanın doğruluğuna yalnızca backend karar verir.
- Gönderim sırasında birden fazla istek engellenir ve mevcut `login-loader` gösterilir.
- `Beni hatırla` seçimi kontrollü form alanıdır ve backend `remember_me` parametresine aktarılır.
- Başarısız kimlik doğrulamada hesap varlığı, doğrulama veya kilit durumu açıklanmaz; backend'in
  generic cevabı Türkçe genel mesaj olarak `role="alert"` alanında gösterilir.
- Başarılı girişte parola, kullanıcı veya rol bilgisi localStorage'a yazılmaz. Rails'in HttpOnly
  session/remember cookie'leri kimlik doğrulamanın kaynağıdır; kullanıcı `/dashboard` hedefine gider.
- İstekten önce CSRF tokenı alınır. Login cevabındaki yenilenmiş CSRF tokenı ilerideki state-changing
  isteklerde kullanılmak üzere API katmanının sorumluluğundadır; gizli kimlik bilgisi değildir.

### 7.9.1 Frontend demo modu — `NEXT_PUBLIC_DEMO_MODE=true`

Backend olmadan arayüzü gezmek için kullanılır; üretimde kapalı kalır (`.env.example` varsayılanı `false`).
Açıkken `lib/api/auth.ts` ve `lib/api/roles.ts` fetch yapmaz, `lib/demo.ts` üzerinden tarayıcıda çalışır:
giriş beş rol hesabıyla (`{rol}@demo.eistatistik.com`, ortak şifre `demo1234`), oturum `localStorage`
anahtarında, yetkiler rol yönetimindeki varsayılan rol tanımlarından gelir. Giriş ekranında "veya"
ayracının altında Google butonunun yerine `.auth-demo-accounts` tek tıkla rol seçimi gösterilir.
Giriş/çıkış `eistatistik-access` olayıyla kökteki `AccessProvider`'ı yeniler. Demo modu güvenlik sağlamaz.
Sunum yayını (Vercel) için demo modu depodaki `.env.production` dosyasıyla açılır
(`NEXT_PUBLIC_DEMO_MODE=true`, `ALLOW_DEMO_BUILD=true`). Gerçek yayına çıkarken bu iki değer `false`
yapılır veya dosya silinir; aksi halde herkes demo yöneticisi olarak girebilir.

### 7.10 Gerçek registration ve doğrulama bekleme durumu — `/giris`

`/giris?mod=kayit` kayıt sekmesini doğrudan açar; yalnızca `Giriş yap` bağlantısı `/giris`'e gider.

**Talep akışı** (`src/lib/requestIntent.ts`): landing ve hizmet sayfalarındaki `Talep oluştur` / `Analiz talebi oluştur`
CTA'ları `requestSignupHref()` ile `/giris?mod=kayit&talep=<hizmet|genel>` adresine gider (hizmet sayfası kendi hizmetini
taşır). Eğitim CTA'ları düz `/giris?mod=kayit` kullanır.
- `talep` yalnızca sabit hizmet anahtarlarıyla eşleşirse kabul edilir; değer asla doğrudan yönlendirme adresi olmaz.
- Kayıt ekranı: başlık altında “<hizmet> talebi için önce ücretsiz hesap açın.”; sağdaki lacivert panelde üç adım
  (`.auth-intent-steps`: Hesap oluşturun → E-postanızı doğrulayın → Talebinizi gönderin, aktif adım vurgulu).
  Alçak ekranda (≤820px yükseklik) panel açıklaması ve adım alt metinleri gizlenir.
- Kayıt başarılıysa talep `localStorage`'da 7 gün saklanır; başarı mesajı formun girişte açılacağını söyler.
- Girişte (talep adresiyle ya da saklanmış talep varsa) **müşteri** rolü `/yeni-analiz-talebi?service=<id>` veya
  `/hizmetler` sayfasına gider; diğer roller kendi ana sayfasına. Saklanan talep tek kullanımlıktır.
Kayıt sekmesi aynı-origin Rails registration API'sini kullanır; demo localStorage
hesabı veya kayıt sonrası otomatik session oluşturmaz.

- Ad, soyad, e-posta, parola ve parola tekrarı istemci tarafında kontrol edilir. Yeni parola en az
  12 karakterdir ve backend politikasıyla aynıdır.
- Üyelik sözleşmesi ile KVKK metninin ikisi de mevcut belge modal akışı içinde okunup açıkça kabul
  edilmeden istek gönderilmez. Frontend yalnızca kabul boolean'larını gönderir; belge sürümü, kabul
  zamanı, IP ve user-agent audit kaydını backend üretir.
- Backend `validation_failed` cevabındaki alan hataları ilgili inputların altında gösterilir. Alanla
  eşleşmeyen, hukuki kabul veya bağlantı hataları formun genel `role="alert"` alanında kalır.
- Başarılı response yalnızca `confirmation_required` ise başarı kabul edilir. Kullanıcı dashboard'a
  gönderilmez ve giriş yapılmış sayılmaz.
- Başarı halinde formun yerini mevcut `.auth-reset-success` kalıbını kullanan kalıcı durum alır;
  doğrulama e-postasının gönderildiği adres görünür ve kullanıcı giriş sekmesine dönebilir.
- Parola, profil veya hukuki kabul verileri localStorage/sessionStorage içine yazılmaz.

### 7.11 Müşteri session bootstrap ve logout — `/dashboard`

Müşteri dashboard'u yalnızca tarayıcıdaki localStorage işaretine güvenmez. İlk render sonrasında
aynı-origin `GET /api/v1/auth/me` çağrısıyla Rails sessionı doğrulanır.

- Session kontrolü sürerken dashboard verisi gösterilmez; mevcut auth görsel dilini kullanan nötr
  bir yükleme durumu gösterilir.
- `401 authentication_required` beklenen anonim durumdur ve kullanıcı `/giris` sayfasına `replace`
  ile yönlendirilir. Ağ veya servis hatası login yokmuş gibi yorumlanmaz; yeniden deneme sunan hata
  durumu gösterilir.
- Session kullanıcısı React context ile alt bileşenlere aktarılır. Müşteri profil menüsü backend'den
  gelen e-postayı gösterir; sabit demo e-posta authentication kaynağı değildir.
- Çıkış bir link değil, state değiştiren butondur. Önce güncel CSRF tokenı alınır, sonra Rails
  `DELETE /api/v1/auth/logout` çağrılır. Başarıdan sonra `/giris` sayfasına geçilir.
- Logout sürerken kontrol devre dışı kalır. Hata olursa session var kabul edilerek menüde hata
  gösterilir; yalnızca localStorage temizleyip sahte çıkış yapılmaz.
- Bu koruma şimdilik yalnızca müşteri dashboard kapsamındadır. Admin/analizör/asistan/editor
  authorization, backend rol ve policy modeli kurulmadan session varlığına dayanarak açılmaz.

### 7.12 Veri katmanı — backend'e hazır yapı (Rails API-only)

Ekranlar veriyi hiçbir zaman kendi içinde sabit dizi, `data.ts` ya da doğrudan `localStorage` üzerinden tutmaz.
Her kaynağın tek modülü `src/lib/api/<kaynak>.ts`'tir (tipler + `list…/get…/create…/update…/delete…` fonksiyonları);
demo modda aynı fonksiyonlar `src/lib/api/demo/<kaynak>.ts` verisini (`demoCollection` ile tarayıcıda kalıcı) döndürür,
gerçek modda `client.ts` (`apiGet`/`apiSend`/`apiPage`) ile `/api/v1` uçlarına gider. Uç noktaların sözleşmesi
`docs/api/` altındadır; yeni bir uç önce oraya yazılır.
- Ekran kancası `useResource(() => listX(), deps, { demoInitial })`; yükleniyor/hata durumu ortak `ResourceStatus`
  kartıdır ("X yükleniyor" / "X yüklenemedi" + `Tekrar dene`). Kayıt sonrası `reload()`; işlem sonuçları toast ile.
- Tarih/saat Europe/Istanbul ile `src/lib/api/dates.ts` / `contentDates.ts` üzerinden biçimlenir; para `{amount,currency}`.
- Yönlendirme hedefleri (bildirim, anasayfa satırı) `targets.ts` `hrefFor(target, role)` ile kurulur; adres elle yazılmaz.
- Oturumun kaynağı backend çerezidir: `AccessProvider` her açılışta `GET /auth/me` sorar; 401'de tarayıcıdaki rol
  önbelleği silinir ve `RouteAccess` oturum isteyen sayfalardan (`requiresSession`) `/giris`'e döndürür.
- Demo modda rehber adımları, favori kategorileri, sipariş türleri, anasayfa ayarları vb. "tarayıcıda saklanır"
  ifadeleri yalnız demo içindir; gerçek modda kayıt backend'dedir.

---

## 8. Yeni bir şey eklerken

1. İhtiyacın §3–§7'deki bir kalıpla karşılanıyorsa **onu yeniden kullan** (aynı class'lar).
2. Renk/gölge/radius/tipografi için **§1 token'larını** kullan.
3. İkon için **§2 kalıbını** kullan.
4. Gerçekten yeni bir kalıp gerekiyorsa: önce bu belgeye ekle (iskelet + class + davranış),
   sonra kodla. Kod ve belge tutarlı kalmalı.
5. Erişilebilirlik mevcut seviyede korunur: `aria-*`, `role`, skip-link, focus/Escape/dış-tıklama
   davranışları eklenen her etkileşimde sürdürülür.

### 8.2 Anasayfa (landing) — `/`

- Anasayfa `src/app/components/home/HomeLanding.tsx` bileşenidir ve kendi CSS Module'ü
  (`home.module.css`) içinde kalır; uygulama/rol kabuklarına ait sınıfları değiştirmez. Eski `/demo`
  rotası kalıcı olarak `/` adresine yönlenir. Diğer tanıtım sayfalarının `LandingHeader` / `LandingFooter`
  bağlantıları anasayfa bölümlerine `#hizmetler`, `#ozellikler`, `#surec`, `#sss` ve footer'daki
  `#iletisim` ile gider. Eski landing'e ait logo şeridi (§8), hero önizlemesi (§8.2 eski), güven
  kanıtları ve iletişim bölümü (§8.4, §8.8) artık anasayfada kullanılmaz.
- Üst bar (`HomeHeader`), footer (`HomeFooter`), sayfa sonu kartı (`HomeCta`) ve görünür olunca açılma
  davranışı (`useLandingReveal`) ortaktır; bağlantılar `/#bölüm` biçimindedir, böylece her sayfadan çalışır.
  `/blog` aynı bileşenlerle ve anasayfanın içerik kartlarıyla (`InsightCover`, özet + okuma süresi) kurulur.
- **Hero cihazları (`HeroDevices`, `heroDevices.module.css`)**: sağda masaüstü monitör (ince siyah çerçeve, gümüş kenar,
  alüminyum boyun ve ayak, hafif içe dönük `rotateY(-7deg)`), solda açılı telefon (`rotateY(24deg) rotateX(6deg)
  rotateZ(-4deg)`, sol kenar kalınlığı, yan tuşlar, dinamik ada, cam yansıması). Monitörde tarayıcı çubuğu + uygulama üst
  barı + müşteri sipariş detayı; bölümler sırayla değişir (genel bakış → dosyalar → teslim edilen rapor → görüşmeler),
  rapor teslim edilince sağ üstten bildirim kayar ve durum "Teslim edildi"ye döner. Telefonda analizörle yazışma: mesajlar
  sırayla düşer, analizör mesajından önce "yazıyor" noktaları görünür. Sahne 3,4 sn'de bir öne geçen cihazı değiştirir:
  telefon öne/arkaya geçerken yandan kavis çizer (z-sırası yolun ortasında, cihazlar üst üste değilken değişir), arkadaki
  cihaz küçülür ve hafif söner. İç arayüzler `em` tabanlıdır, ölçü `.heroVisual` kapsayıcısının genişliğinden (`cqw`)
  gelir; kutu her ekranda 128:100 oranındadır. Görünür değilken ve hareket azaltma tercihinde animasyon durur.
  Kişisel/gerçek hesap verisi yoktur.
- **Bölüm üst etiketi yok:** Landing, hizmet, eğitim ve davetli konuşmalar sayfalarında bölüm başlıklarının
  üstünde mavi büyük harf etiket (`.kicker`, ör. “Hizmetler”, “Nasıl çalışır?”) gösterilmez; bölüm doğrudan
  `h2` (hero'da `h1`) ile başlar.
- **Footer (`HomeFooter`)**: tam genişlikte lacivert geçişli blok (`#132b46 → #0d2137`, sol üstte hafif `--blue`
  ışıması); köşe yuvarlatma veya çerçeve kullanılmaz. Solda beyaz logo (`brightness(0) invert(1)`) ve kısa açıklama
  (buton yok); `Keşfet` ve `İletişim` sütunları #83b6d1 büyük harf başlıklarla; altta ince ayraçla
  telif ve yasal bağlantılar.
- **Sizden gelenler (`#yorumlar`)**: SSS'den önce gelir. Solda gerçek oranlı (≈9:19,5) telefon gövdesi (metalik
  çerçeve, yan tuşlar, dinamik ada, alt çubuk) içinde YouTube videosu ekranı doldurur; YouTube kontrolleri ve Shorts
  katmanı gizlenir, ses kendi `Sesi aç/kapat` hap butonuyla IFrame API üzerinden açılır (bölüm %35 görünür olunca sessiz başlar, döngüde oynar), sağda iki sıra zıt yönde akan yorum kartları. Kartlar
  SSS ile aynı çerçeve dilini kullanır (6px açık çerçeve + beyaz iç kart); akış üzerine gelince durur,
  hareket azaltma tercihinde elle kaydırılabilir statik listeye döner. 900px altında tek kolon.
- **SSS**: açık kartta soru satırının alt köşeleri düzleşir, cevap paneliyle tek beyaz kart oluşturur;
  bölüm açık gri zemindedir (yorumlar beyaz) ki ardışık bölümler ayrışsın.
- **Renk birliği (ZORUNLU):** Landing ve tanıtım sayfaları giriş sonrası sistemle aynı paleti kullanır.
  Dolu birincil butonlar ve öne çıkan koyu kartlar (`HomeCta` paneli dahil) `--navy` #132b46, hover `--navy-deep`
  #0d2137; vurgu metni, ikon, çubuk ve tablo başlık bandı `--blue` #1775a9; açık vurgu zemini `--blue-soft`
  #eaf4f8; koyu zeminde açık etiket #83b6d1. İstabot'un açık mavisi (#489cea ve türevleri) kullanılmaz.
- Demo, aynı marka ailesindeki İstabot landing sayfasının açık ve ürün-odaklı kompozisyonunu
  eistatistik'e uyarlar: opak beyaz üst bar, çok açık `--canvas` hero yüzeyi, `--navy` ana metin,
  `--blue` vurgu ve beyaz ürün çerçeveleri kullanılır. Yeni bir ikinci vurgu rengi veya mor “AI
  gradient” kullanılmaz.
- İçerik genişliği `min(1240px, calc(100% - 2rem))`; bölüm aralıkları ferah, hero masaüstünde
  asimetrik iki kolon, mobilde tek kolondur. Hero görseli hayali başarı metriği yerine mevcut hizmet
  sürecini temsil eden, öndeki telefon ve arkadaki masaüstü çalışma alanından oluşan kodla çizilmiş
  ürün kompozisyonudur.
- Navigasyon masaüstünde tam genişlikli beyaz üst bar, mobilde erişilebilir açılır paneldir. Menü düğmesi
  `aria-expanded` ve `aria-controls` taşır; Escape, dış tıklama ve bağlantı seçimi paneli kapatır.
- **Hizmetler (`#hizmetler`)**: bölüm başlığı “Hizmetler”dir. Yedi hizmet 3→2→1 kolonlu kompakt çerçeveli
  kartlardır (6px açık çerçeve + beyaz iç kart). Kartın üstünde `ServiceMock` ile kodla çizilmiş gerçekçi mini
  arayüz bulunur (SPSS katsayı tablosu, G*Power hesabı, görüntülü görüşme, graphical abstract taslağı,
  güvenilirlik/faktör yükleri, proforma belge, iki telefonlu mobil uygulama: anket ekranı + çalışma paneli). Son satırda
  tek kalan kart (`.serviceWide`, Akademik mobil uygulama) tam genişlikte yatay düzendedir. Mini arayüzler `em` tabanlıdır; kartta küçük, detay hero'sunda
  büyük ölçeklenir. Uydurma fiyat gösterilmez (proforma “Teklife özel”). Bütün hizmet adları ve bağlantıları
  üretim landing içeriğinden gelir. Kurum/logolar yalnızca repoda bulunan gerçek varlıklardır; hayali
  müşteri, sayı veya referans üretilmez.
- Hareketler yalnızca `transform` ve `opacity` üzerinden 220–700ms aralığında çalışır. Scroll reveal,
  grafik çizimi ve hover hareketleri `prefers-reduced-motion: reduce` altında kapatılır.
- CTA ve bağlantılar gerçek `/giris`, hizmet, eğitim ve iletişim hedeflerine gider; `#` biçiminde ölü
  bağlantı kullanılmaz. Sayfa semantik `header/main/section/footer` yapısını, görünür focus halkalarını
  ve “İçeriğe geç” bağlantısını korur.
- Sayfanın anlatı sırası İstabot denetimindeki ürün-odaklı ritmi eistatistik içeriğine uyarlar:
  hero ve kurum kanıtı, asimetrik hizmetler, ürün/çalışma alanı kanıtı, dört adımlı süreç,
  geleneksel dağınık iletişim ile eistatistik çalışma alanının karşılaştırması, SSS, final CTA ve
  footer. Sabit fiyat veya doğrulanmamış başarı metriği üretilmez.
- Ürün kanıtı `.demo-proof-grid` içinde bir büyük arayüz paneli ve dört kompakt işlev özeti taşır.
  **Karşılaştırma (`#karsilastirma`)** İstabot landing tablosunun uyarlamasıdır: ortalanmış başlık, beyaz
  24px radius kap içinde semantik `<table>` (`.cmpTable`); `--navy` (#132b46) başlık bandında “Özellik | sistem kabuğundaki gibi tamamen beyaz (`brightness(0) invert(1)`)
  eistatistik logosu | Geleneksel (e-posta, WhatsApp, serbest çalışan)”. Satırlarda solda özellik adı, ortada
  yeşil (`#287a55`) değer + gri alt metin, sağda koyu gri değer + gri alt metin; zebra yok, ince ayraç ve
  hover'da açık mavi satır. 760px altında tablo yatay kayar. İki bölüm de beyaz/açık gri
  yüzey, 21–28px dış radius, daha küçük iç radius ve düşük opaklıklı lacivert gölge sözleşmesini
  kullanır.
- SSS `.demo-faq` içinde gerçek üretim landing sorularından seçilir. Düğmeler `aria-expanded` ve
  `aria-controls` taşır; paneller grid-row + opacity ile açılır, ilk soru başlangıçta açık olabilir.
  Hareket azaltma tercihinde geçişler kapatılır.
- Demo bölümlerinde İstabot denetiminden alınan ritim değerleri eistatistik tokenlarına çevrilir:
  masaüstünde `96px 24px 112px`, mobilde `72px 16px 80px` bölüm boşluğu; dış yüzeylerde 26–28px,
  iç yüzeylerde 18–22px radius; başlıklarda 600–700 ağırlık ve negatif harf aralığı. Renkler yine
  yalnızca §1 eistatistik paletinden gelir.
- Hizmet kartları yalnızca metin kutuları değildir; üretim anasayfasındaki gerçek
  `/service-illustrations/*-v2.png` görsellerini kullanır. İlk kart geniş, diğer kartlar daha kompakt
  görsel oranlarla akar; mobilde tamamı tek kolona iner.
- İstabot fiyatlandırma ritmi sabit fiyat uydurmadan `.demo-engagements` bölümüne çevrilir. Bölüm,
  eistatistik'in gerçek çalışma biçimlerini (analiz ve raporlama, birebir mentörlük, eğitim) üç
  farklı genişlikte yüzeyde anlatır; fiyat yerine kapsamın nasıl belirlendiğini açıklar ve gerçek rotalara gider.
- İstabot blog ritmi `.demo-insights` ile korunur. Repodaki gerçek `blog-research-desk.png` görseli,
  `/blog` rotası ve mevcut blog başlıkları kullanılır; sahte yazar, tarih veya okunma verisi eklenmez.

### 8.10 Hizmet detayı ve tanıtım sayfaları (yeni landing kabuğu)

Hiçbir tanıtım sayfası eski `LandingHeader` / `LandingFooter` / `public-pages.css` kabuğunu kullanmaz; bu
bileşenler kaldırıldı. Tüm sayfalar `HomeHeader` + `HomeFooter` + `HomeCta` ve `useLandingReveal` ile kurulur.

- **Hizmet detayı** (`/hizmetler/{istatistiksel-analiz,power-analizi,danismanlik,graphical-abstract,
  gecerlilik-guvenilirlik,proforma,akademik-mobil-uygulama}`): tek şablon `components/home/ServiceDetail.tsx`, içerik
  `components/home/serviceData.ts`, stil `service.module.css`. Akış: hero (konum yolu, mavi vurgulu
  h1, açıklama, lacivert birincil + beyaz ikincil buton, yeşil onaylı kanıt hapları; sağda çerçeveli
  `ServiceMock size="hero"` ya da YouTube videosu) → üç öne çıkan şeridi → kapsam kart grid(ler)i (2/3/4
  kolon, işaret rozeti, isteğe bağlı nokta listeli etiketler) → süreç (solda yapışkan giriş, sağda numaralı
  adım kartları) → araç/yöntem kutusu (lacivert sol panel + hap listeleri) → teslim paketi kartları → SSS
  (`FaqBlock`) → `HomeCta` (hizmete özel metin). Bölümler #fff / #f4f4f4 dönüşümlüdür; SSS her zaman
  bir önceki bölümün zıt zemininde kalır. SSS metinleri üretim içeriğinden birebir gelir.
- **Bireysel eğitim** (`/egitimler/bireysel`) ve **modül detayı** (`/egitimler/bireysel/[slug]`):
  `components/home/PublicPages.tsx` + `public.module.css`. Video, tıklanana kadar iframe yüklemeyen önizleme
  ile gösterilir. Modül detayında künye kartları, mentörlük notu, hap sekmeler (içerik/materyaller, SSS,
  galeri). Galeri Instagram iframe'i gömmez (CSP dışı); gönderiye giden bağlantı kartlarıdır.
- **Davetli konuşmalar** (`/neler-yaptik/davetli-konusmalar`): ortalanmış hero + 5→3→2 kolon logo kartları
  (`/davet-transparent/*.png`, gri tonlu, hover'da renkli). Logosu repoda olmayan kurum baş harf rozetiyle
  gösterilir; logo uydurulmaz.

### 8.11 Blog — `/blog` ve `/blog/[slug]`

- Yazılar `src/app/blog/posts.ts` içindedir (canlı eistatistik.com WordPress blogundan taşındı; gövde metni birebir,
  yalnızca bariz yazım hataları düzeltildi). İçerik görselleri `/public/blog/*.png`. Yeni yazı bu dosyaya
  `BlogBlock` dizisiyle eklenir; satır içi biçim `**kalın**`, `_italik_`, `[metin](bağlantı)`.
- Landing blog bölümü ve `/blog` listesi en yeni yazıyı öne çıkan kart, diğerlerini kart grid olarak gösterir;
  meta satırı gerçek yayın tarihi + kelime sayısından hesaplanan okuma süresidir. Uydurma yazı, yazar veya tarih eklenmez.
- Yazı detayı `BlogArticle` + `blog.module.css`: konum yolu, kategori çipi, h1, özet, yazar/tarih satırı,
  `InsightCover` kapak, 720px okuma kolonu (h2/h3, liste, mavi sol çizgili alıntı, çerçeveli görsel + açıklama,
  `Kaynaklar` listesi), etiketler, `Diğer yazılar` ve `HomeCta`.
- Eski WordPress adresleri (`/<slug>/`) `next.config.ts` içinde `/blog/<slug>` adresine kalıcı (308) yönlenir.

### 8.1 Anasayfa ayarları — `/admin/anasayfa-ayarlari`

Landing içeriği yönetimi §7.6.2.1 yönetim masası form sözlüğüyle kurulur: `.fav-page` → `.fav-head`
→ `form.stype-layout`. Uzun form tek bir sınırsız yüzey değildir: her içerik ailesi ayrı bir
`.fav-card.stype-section`'dır (başlıkta `.fav-mark` ikon, `h2` ve isteğe bağlı sayaç ipucu); alanlar
`.stype-field` ve `.stype-grid.two|three` ile dizilir. Sağdaki `.fav-card.acct-summary` kayıt/önizleme
paneli masaüstünde yapışkan kalır, 980px altında normal akışa girer. Tekrarlanabilir öğeler (süreç adımı,
eğitim, SSS, yorum) `ol.hs-items` içinde `.hs-item` alt kartlarıdır: başlık satırında `.stype-code` sıra
rozeti, canlı öğe adı ve `.hs-remove` ikonlu destructive buton bulunur. Yorum videoları `.hs-video-row`
satırlarıdır; ekleme aksiyonları `.stype-add`. Bölüm görünürlüğü native checkbox değil `.role-option` +
`.role-switch` anahtarlarıdır.

Hizmet kartları bu ekranda ikinci kez düzenlenmez; ilgili panel yalnızca `/admin/siparis-turleri`
ekranına yönlendirir. Açılır alanların tamamı sistemin `SystemDropdown` bileşenini kullanır. Ayarlar
prototip aşamasında `localStorage` üzerinde saklanır. Kaydetme, gönderme, oluşturma ve güncelleme gibi
geçici işlem sonuçları ortak `ToastProvider` üzerinden ekranın alt-ortasında bildirilir; işlem butonunun
metni, rengi veya ölçüsü başarı durumunda değişmez. Alan doğrulama hataları ilgili formun yanında,
dosya yükleme sonuçları dosya alanında ve tamamlanmış çok adımlı akışların sonuç ekranları kendi
bağlamında kalır. Tarayıcı `alert` kullanılmaz. Önizleme landing sayfasını yeni sekmede açar.
