import type { ServiceMockKind } from "./ServiceMock";

export type ServiceCardItem = { mark?: string; title: string; copy: string; tags?: readonly string[] };
export type ServiceScope = { kicker: string; title: string; copy: string; items: readonly ServiceCardItem[] };

export type ServiceDetailData = {
  slug: string;
  name: string;
  metaDescription: string;
  visual: ServiceMockKind;
  video?: { src: string; title: string };
  eyebrow: string;
  title: string;
  accent: string;
  lead: string;
  ctaLabel: string;
  proof: readonly string[];
  highlights: readonly [string, string, string][];
  scopes: readonly ServiceScope[];
  process?: { title: string; copy: string; steps: readonly [string, string][] };
  toolkit?: { kicker: string; title: string; copy: string; groups: readonly { title: string; items: readonly string[] }[] };
  deliverables?: { title: string; copy: string; items: readonly { format: string; title: string; copy: string }[] };
  faqTitle: string;
  faqCopy: string;
  contactSubject: string;
  faqs: Array<[string, string]>;
  cta: { title: string; copy: string; label: string };
};

export const serviceDetails = {
  "istatistiksel-analiz": {
    slug: "istatistiksel-analiz",
    name: "İstatistiksel Veri Analizi",
    metaDescription: "Planlamadan akademik raporlamaya kadar istatistiksel veri analizi sürecinizi alanınıza uygun uzmanla yönetin.",
    visual: "analysis",
    eyebrow: "İstatistiksel veri analizi",
    title: "Verinizi doğru yöntemle",
    accent: "anlama dönüştürün.",
    lead: "Planlamadan akademik raporlamaya kadar tüm analiz sürecini alanınıza uygun uzmanla, şeffaf biçimde yönetin.",
    ctaLabel: "Analiz talebi oluştur",
    proof: ["15+ yıl deneyim", "Alan uzmanı eşleşmesi", "Güvenli dosya paylaşımı"],
    highlights: [
      ["01", "İhtiyaca özel kapsam", "Standart paket yerine çalışmanıza özel plan"],
      ["02", "Şeffaf çalışma alanı", "Süreç, mesajlar ve teslimler tek ekranda"],
      ["03", "Yayın odaklı çıktı", "Akademik standartlara uygun raporlama"],
    ],
    scopes: [
      {
        kicker: "Hizmet kapsamı",
        title: "Analiz yalnızca bir test çalıştırmak değildir.",
        copy: "Doğru sonuç; doğru plan, doğru yöntem ve doğru akademik anlatının birlikte kurulmasıyla ortaya çıkar.",
        items: [
          { mark: "01", title: "Araştırmanızı doğru zeminde planlayın.", copy: "Analize başlamadan önce araştırma sorusunu, hipotezleri ve veri toplama planını birlikte netleştiriyoruz.", tags: ["Güç ve örneklem büyüklüğü analizi", "Araştırma deseni ve hipotezlerin kontrolü", "Etik kurul ve veri toplama planı", "Veri giriş şablonlarının hazırlanması"] },
          { mark: "02", title: "Verinize uygun yöntemi seçin.", copy: "Hazır bir test listesi uygulamıyoruz. Varsayımları inceliyor, araştırma sorunuza ve veri yapınıza uygun yöntemi belirliyoruz.", tags: ["Normallik ve varsayım kontrolleri", "Parametrik ve parametrik olmayan testler", "Regresyon, ANOVA ve çok değişkenli analizler", "Geçerlilik ve güvenilirlik incelemeleri"] },
          { mark: "03", title: "Sonuçları akademik bir anlatıya dönüştürün.", copy: "Bulguları yalnızca çıktı olarak teslim etmiyor; tez, makale ve yayın standartlarına uygun biçimde raporluyoruz.", tags: ["Akademik sonuç tabloları", "Bulguların istatistiksel yorumlanması", "Yayın kalitesinde grafikler", "Video anlatım ve uzman görüşmesi"] },
        ],
      },
    ],
    toolkit: {
      kicker: "Yöntemler",
      title: "Çalışmanızın ihtiyacı hangi yöntemse.",
      copy: "Yöntem seçimi araştırma sorusu, veri türü ve varsayım kontrolleri birlikte değerlendirilerek yapılır.",
      groups: [{ title: "Sık kullanılan analizler", items: ["Tanımlayıcı istatistikler", "Bağımsız / eşli örneklem testleri", "ANOVA ve MANOVA", "Regresyon analizi", "Korelasyon analizi", "Ki-kare testleri", "Mann–Whitney U", "Wilcoxon ve Kruskal–Wallis", "Ölçek analizi", "Yapısal eşitlik modellemesi", "Power analizi", "Veri görselleştirme"] }],
    },
    deliverables: {
      title: "Sadece sonuç değil, kullanılabilir bir çalışma teslim alın.",
      copy: "Grafikler EPS, TIFF, JPG ve PNG gibi yayın süreçlerinde ihtiyaç duyulan formatlarda hazırlanabilir.",
      items: [
        { format: "PDF / DOCX", title: "Akademik analiz raporu", copy: "Yöntem, bulgular ve yorumlarıyla tez veya makalenize aktarabileceğiniz düzenli rapor." },
        { format: "XLSX", title: "Düzenlenebilir tablolar", copy: "Sonuçlarınızı tekrar kullanabileceğiniz temiz tablolar." },
        { format: "PNG / TIFF / EPS", title: "Yayın kalitesinde grafikler", copy: "Dergi ve enstitü standartlarına uygun görseller." },
        { format: "Video", title: "Videolu anlatım", copy: "Analizin ne söylediğini adım adım açıklayan uzman anlatımı." },
      ],
    },
    faqTitle: "Analiz hizmeti hakkında merak ettikleriniz.",
    faqCopy: "Kapsamınız farklıysa talebinizi iletin; uzman ekibimiz çalışmanızı inceleyerek yanıtlasın.",
    contactSubject: "İstatistiksel Veri Analizi",
    faqs: [
      ["Süreç Nasıl İşliyor?", "Talep oluşturduğunuzda hipotezlerinizi, isteklerinizi ve verilerinizi inceleyerek size ulaşıyoruz. Önceliğimiz, isteklerinizden yola çıkarak önerilerde bulunmak ve çalışmanızı daha güçlü hale getirebilmek için nihai kapsamı birlikte belirlemektir. İstekler netleştiğinde fiyat teklifini gönderiyoruz; kabul ettiğiniz anda süreç başlıyor. Seçtiğiniz analiz süresi içinde sonuçlar iletiliyor. Sonuçları inceledikten sonra farklı bir analiz isterseniz ücretsiz ek analiz talebinde bulunabilirsiniz."],
      ["Bu Süreçte Nasıl İletişim Kurabilirim?", "İstatistiksel veri analizi öncesinde, süreç boyunca ve sonrasında bize dilediğiniz zaman ulaşabilirsiniz. 0 (850) 885 12 56 numaralı hattımızdan bilgi alabilir, soru sorabilir ve analizinizi yöneten uzmanla görüşebilirsiniz. Ayrıca siparişinize ait yazışma alanından uzmanınıza doğrudan mesaj iletebilirsiniz."],
      ["Benim Çalıştığım Alan İle İlgili (Tıp, Diş Hekimliği Vb.) Benim Dilimden Anlayabilecek Hocalar İle Mi Çalışacağım?", "Talebinizi oluşturduğunuzda çalışmanız alanına göre uygun uzmanımıza yönlendirilir. Böylece alanınızdaki terminolojiyi, analiz türlerini ve kullanılan yöntemleri bilen bir istatistik uzmanıyla iletişim kurmanın rahatlığını yaşarsınız."],
      ["Analizler İçin Teslimat Süresi Nedir?", "Süreyi siz belirlersiniz. 12 saat ile 30 gün arasında değişen seçeneklerden çalışmanıza uygun olanı seçebilirsiniz. Ortalama teslimat için 7 gün, acil analiz ihtiyacında ise 12 saat seçeneğini kullanabilirsiniz."],
      ["Sonuçları Hangi Formatta Alacağım?", "Sonuçlarınızı üç farklı biçimde alabilirsiniz: tablo ve yorum içeren ayrıntılı akademik rapor, istediğiniz formatta düzenlenebilir sonuç tabloları ve analizlerden elde edilen orijinal program ya da Excel çıktı dosyaları. Çalışmanın başında farklı bir tablo veya teslim formatı da talep edebilirsiniz."],
      ["Analiz Raporumu İnceledim, Birkaç Analiz Daha Yapılmasını İstiyorum Ne Yapmalıyım?", "Raporunuz teslim edildikten sonra hesabınızda görünen ek analiz hakkını kullanarak yeni isteklerinizi ücretsiz biçimde gönderebilirsiniz. Uzmanınız raporu güncelleyerek yeniden çalışma alanınıza iletir."],
      ["Sesli Rapor Desteği", "Evet. Veri analizi raporunuz için sesli veya videolu anlatım talep edebilirsiniz. Sonuçlarınız uzmanınız tarafından adım adım açıklanır ve anlatıma çalışma alanınızdan dilediğiniz zaman erişebilirsiniz."],
    ],
    cta: { title: "Veriniz hazırsa, doğru analizle başlayalım.", copy: "Dosyalarınızı güvenle yükleyin. Uzman ekibimiz kapsamı ve teslim planını sizinle paylaşsın.", label: "Analiz talebi oluştur" },
  },
  "power-analizi": {
    slug: "power-analizi",
    name: "Power ve Örneklem Analizi",
    metaDescription: "Araştırmanız için gereken örneklem büyüklüğünü bilimsel, gerekçelendirilebilir ve etik kurul standartlarına uygun biçimde hesaplayın.",
    visual: "power",
    eyebrow: "Power ve örneklem analizi",
    title: "Örneklemi tahminle değil,",
    accent: "kanıtla belirleyin.",
    lead: "Araştırmanız için gereken örneklem büyüklüğünü bilimsel, gerekçelendirilebilir ve etik kurul standartlarına uygun biçimde hesaplayın.",
    ctaLabel: "Power analizi talebi oluştur",
    proof: ["A priori ve post hoc analiz", "Etik kurul uyumlu rapor", "Uzman yöntem desteği"],
    highlights: [
      ["α", "Tip I hata kontrolü", "Yanlış pozitif sonuç riskini sınırlandırın"],
      ["β", "Tip II hata kontrolü", "Gerçek etkiyi kaçırma riskini azaltın"],
      ["1−β", "Yeterli test gücü", "Çalışmayı en az %80 güçle planlayın"],
    ],
    scopes: [
      {
        kicker: "Neden önemli?",
        title: "Ne eksik ne fazla. Araştırmanız için gereken kadar.",
        copy: "Yetersiz örneklem gerçek bir farkı kaçırabilir; gereğinden fazla örneklem ise zaman, bütçe ve etik kaynakları gereksiz tüketir.",
        items: [
          { mark: "01", title: "Bilimsel doğruluk ile kaynak verimliliğini dengeleyin.", copy: "Güç analizi, araştırmanın bir farkı saptayabilecek yeterlilikte olmasını sağlarken gereksiz katılımcı ve maliyet kullanımını önler." },
          { mark: "02", title: "Başvurunuzu sayısal gerekçeyle destekleyin.", copy: "Klinik araştırma ve hayvan deneylerinde örneklem sayısının neden yeterli olduğunu açıkça raporlayın.", tags: ["Etik kurul"] },
          { mark: "03", title: "Yöntem bölümünüzü güçlendirin.", copy: "Hakemlerin örneklem yeterliliği sorusuna tekrarlanabilir bir hesaplamayla yanıt verin.", tags: ["Yayın süreci"] },
        ],
      },
      {
        kicker: "Temel kavramlar",
        title: "Hesabın arkasındaki dört temel kavram.",
        copy: "Power raporunda yer alan her değer, araştırmanızın hata toleransını ve gerçek etkiyi yakalama kapasitesini tanımlar.",
        items: [
          { mark: "α", title: "Tip I hata", copy: "Gerçekte olmayan bir farkı varmış gibi kabul etme olasılığı.", tags: ["Genellikle 0.05"] },
          { mark: "β", title: "Tip II hata", copy: "Gerçekte var olan etkiyi istatistiksel olarak kaçırma olasılığı.", tags: ["En fazla 0.20"] },
          { mark: "1−β", title: "Testin gücü", copy: "Araştırmanın gerçek bir etkiyi doğru biçimde saptama olasılığı.", tags: ["En az %80"] },
          { mark: "d", title: "Etki büyüklüğü", copy: "Gruplar veya değişkenler arasındaki farkın standartlaştırılmış ölçüsü.", tags: ["Veriye özel"] },
        ],
      },
    ],
    process: {
      title: "Beş adımda savunulabilir bir örneklem planı.",
      copy: "Hesaplama, yalnızca programa birkaç sayı girmek değildir. Her parametrenin araştırmanız içinde bilimsel bir karşılığı olmalıdır.",
      steps: [
        ["Hipotezi netleştirin", "Primer çıktıyı ve araştırmada sınanacak temel hipotezi birlikte belirleyelim."],
        ["Literatürü değerlendirin", "Benzer çalışmalardaki ortalama, standart sapma ve beklenen etkiyi inceleyelim."],
        ["Pilot veriyi kullanın", "Uygun kaynak yoksa pilot çalışmanızdan güvenilir bir etki büyüklüğü üretelim."],
        ["Örneklemi hesaplayın", "Test türü, alfa, güç ve beklenen kayıplarla gerekli minimum örneklemi belirleyelim."],
        ["Sonucu raporlayın", "Etik kurul, tez veya makalenizde kullanabileceğiniz yöntem açıklamasını hazırlayalım."],
      ],
    },
    toolkit: {
      kicker: "Hesaplama araçları",
      title: "Doğru araç, doğru parametre ve uzman kontrolü.",
      copy: "Hesaplamalarda araştırmanın ihtiyacına göre lisanslı ve bilimsel olarak kabul gören yazılımlar kullanılır.",
      groups: [{ title: "Kullanılan yazılımlar", items: ["G*Power", "IBM SPSS SamplePower", "PASS", "STATA", "R Project", "Minitab", "MedCalc", "OpenEpi"] }],
    },
    faqTitle: "Power analizi hakkında merak ettikleriniz.",
    faqCopy: "Araştırma tasarımınız standart örneklere uymuyorsa talebinizi iletin; yöntem ekibimiz kapsamı değerlendirsin.",
    contactSubject: "Power Analizi",
    faqs: [
      ["Süreç Nasıl İşliyor?", "Power analizi talebinde bulunduğunuzda seçtiğiniz süreye göre ücret otomatik olarak karşınıza çıkacaktır. Ödeme yaptığınız andan itibaren seçtiğiniz süre (12 saat – 7 gün) sonucunda raporunuz sizlere iletilecektir. Raporunuzu sistem üzerinde ilgili sipariş numaranıza ait “teslimat dosyası” sekmesinden indirebilirsiniz."],
      ["Bu Süreçte Nasıl İletişim Kurabilirim?", "Power analizi öncesi, süreç ve sonrasında bizlere dilediğiniz zaman ulaşabilirsiniz. 08508851256 numaralı hattımızı arayarak bilgi alabilir, soru sorabilir, istatistik analiz sürecinizi yöneten hocanız ile görüşebilirsiniz. Aynı zamanda siparişinize ait “yazışma” sekmesi ile hocanıza sorularınızı ileterek aktif olarak yazışma sekmesini kullanabilirsiniz."],
      ["Benim Çalıştığım Alan İle İlgili (Tıp, Diş Hekimliği Vb.) Benim Dilimden Anlayabilecek Hocalar İle Mi Çalışacağım?", "Çalışmanız için talep oluşturduğunuzda sizlerin alanına göre hocalarımızı yönlendiriyoruz. Bu sayede alanınızdaki terimleri, yapılan analiz türlerini, kullanılan yöntemleri bilen bir istatistik uzmanı ile iletişime geçmenin konforunu yaşayabilirsiniz."],
      ["Power Analizi İçin Teslimat Süresi Nedir?", "Süreyi tamamen siz belirliyorsunuz. 12 saat – 7 gün arasında değişen seçeneklerden size uygun olan süreyi seçebilirsiniz."],
      ["Power Analizi Raporumu İnceledim, Farklı Bir Örnek Çalışma İle Tekrar Analiz Yapılmasını İstiyorum Ne Yapmalıyım?", "Raporunuzu incelediğinizde yeni bir hesaplama için, raporunuzun sizlere teslim edildiği andan itibaren görecek olduğunuz “ek analiz” hakkınızı kullanarak örnek yeni bir çalışma gönderebilirsiniz. Raporunuz güncellenerek sizlere tekrar iletilecektir."],
    ],
    cta: { title: "Araştırmanıza doğru sayıyla başlayın.", copy: "Hipotezinizi ve çalışma planınızı iletin. Uzman ekibimiz gerekli parametreleri birlikte netleştirsin.", label: "Power analizi talebi" },
  },
  danismanlik: {
    slug: "danismanlik",
    name: "Online Akademik Danışmanlık",
    metaDescription: "Yöntemden yayına kadar akademik sürecinizi alanınızı bilen bir danışmanla güvenle yönetin.",
    visual: "mentor",
    eyebrow: "Online akademik danışmanlık",
    title: "Araştırmanızın her kararında",
    accent: "uzmanınız yanınızda.",
    lead: "Yöntemden yayına kadar akademik sürecinizi alanınızı bilen bir danışmanla güvenle yönetin.",
    ctaLabel: "Danışmanlık talebi oluştur",
    proof: ["Birebir uzman görüşmesi", "Alanınıza özel yol haritası", "Çevrim içi çalışma"],
    highlights: [
      ["01", "Alan uzmanı eşleşmesi", "Çalışmanızın terminolojisini bilen danışman"],
      ["02", "Uçtan uca yöntem desteği", "Araştırma sorusundan yayına kadar rehberlik"],
      ["03", "Güvenli çalışma alanı", "Dosya, görüşme ve teslimler tek sistemde"],
    ],
    scopes: [
      {
        kicker: "Hizmet kapsamı",
        title: "İhtiyacınız olan desteği, doğru aşamada alın.",
        copy: "Danışmanlık kapsamı hazır bir paket değildir. Araştırmanızın bulunduğu noktaya göre gereken yöntem, araç ve çıktı birlikte belirlenir.",
        items: [
          { mark: "01", title: "Araştırma tasarımı", copy: "Araştırma sorusunu, hipotezleri ve doğru istatistiksel yöntemi çalışmanızın başında birlikte netleştirin.", tags: ["Tez ve makale yöntem planı", "Hipotez oluşturma", "Etik kurul yöntem metni"] },
          { mark: "02", title: "Veri ve analiz hazırlığı", copy: "Veri toplamadan analiz aracına kadar bütün teknik kararları tek bir yöntem planında bir araya getirin.", tags: ["Veri toplama araçları", "Excel ve SPSS şablonları", "Power ve örneklem planı"] },
          { mark: "03", title: "İstatistiksel analiz desteği", copy: "Veri yapınıza uygun testi seçin, analiz sonuçlarını uzman kontrolüyle değerlendirin.", tags: ["SPSS, R, Minitab, Jamovi, AMOS ve PASS", "Test seçimi", "Sonuç kontrolü"] },
          { mark: "04", title: "Yayın ve sunum", copy: "Bulgularınızı akademik standartlara uygun, açık ve yayınlanabilir bir anlatıma dönüştürün.", tags: ["Tablo ve veri görselleştirme", "Microsoft Office ve EndNote", "JAMA, The Lancet ve BioRender yaklaşımı"] },
        ],
      },
      {
        kicker: "Neden eistatistik?",
        title: "Tek bir programa değil, araştırma probleminize odaklanıyoruz.",
        copy: "Yazılım seçimi yöntemin sonucudur. Danışmanınız veri yapınıza ve yayın hedefinize göre uygun aracı belirler.",
        items: [
          { title: "Uzman kadro", copy: "Sağlık, eğitim ve sosyal bilimler dahil farklı alanlarda yöntem deneyimi." },
          { title: "Size özel destek", copy: "Genel reçeteler yerine araştırmanızın ihtiyacına göre şekillenen yol haritası." },
          { title: "Gizlilik", copy: "Verileriniz, yazışmalarınız ve çalışma çıktılarınız güvenli sistem içinde tutulur." },
          { title: "Coğrafi sınır olmadan", copy: "Bulunduğunuz yerden alanınıza uygun uzmanla çevrim içi çalışma olanağı." },
        ],
      },
    ],
    process: {
      title: "Belirsizliği net bir çalışma planına dönüştürün.",
      copy: "Her görüşme bir sonraki kararı açık hale getirir. Sürecin nerede olduğunu ve sizden ne beklendiğini her aşamada bilirsiniz.",
      steps: [
        ["İhtiyacı tanımlayın", "Çalışmanızın aşamasını, araştırma sorusunu ve karşılaştığınız problemi birlikte belirleyelim."],
        ["Uzmanınızla eşleşin", "Alanınızdaki terminolojiyi ve yöntemleri bilen danışmanla doğrudan çalışın."],
        ["Yol haritasını kurun", "Öncelikleri, kullanılacak araçları ve teslim hedeflerini net bir plana dönüştürelim."],
        ["Birlikte ilerleyin", "Kararları uygularken sorularınızı iletin, çıktıları kontrol edin ve planı gerektiğinde güncelleyin."],
      ],
    },
    toolkit: {
      kicker: "Uzmanlık alanları",
      title: "Yöntemden yayına, ihtiyaç duyduğunuz araçlarla.",
      copy: "Danışmanınız çalışmanızın aşamasına göre aşağıdaki alanlarda yanınızdadır.",
      groups: [
        { title: "Yöntem ve hipotez", items: ["Hipotez", "Test seçimi", "Örneklem"] },
        { title: "Veri yönetimi", items: ["Excel", "SPSS", "Veri şablonları"] },
        { title: "Analiz ve kontrol", items: ["R", "Minitab", "Jamovi", "AMOS", "PASS"] },
        { title: "Yayın hazırlığı", items: ["Office", "EndNote", "BioRender"] },
      ],
    },
    faqTitle: "Danışmanlık hakkında merak ettikleriniz.",
    faqCopy: "Kapsamınız bu örneklerin dışında kalıyorsa çalışmanızı paylaşın, uygun danışmanlık planını birlikte belirleyelim.",
    contactSubject: "Online Akademik Danışmanlık",
    faqs: [
      ["Süreç Nasıl İşliyor?", "Talep oluşturduğunuzda hipotezlerinizi, isteklerinizi ve dosyalarınızı inceleyerek size ulaşıyoruz. Önceliğimiz, ihtiyacınızı doğru tanımlamak ve çalışmanızı güçlendirecek kapsamı birlikte belirlemektir. Kapsam netleştiğinde fiyat teklifini iletiyor, onayınızdan sonra danışmanlık sürecini başlatıyoruz."],
      ["Bu Süreçte Nasıl İletişim Kurabilirim?", "Danışmanlık öncesinde, süreç boyunca ve sonrasında bize dilediğiniz zaman ulaşabilirsiniz. 08508851256 numaralı hattımızdan bilgi alabilir, soru sorabilir ve çalışmanızı yöneten uzmanla görüşebilirsiniz. Siparişinize ait yazışma alanından uzmanınıza doğrudan mesaj da iletebilirsiniz."],
      ["Benim Çalıştığım Alan İle İlgili (Tıp, Diş Hekimliği Vb.) Benim Dilimden Anlayabilecek Hocalar İle Mi Çalışacağım?", "Talebinizi oluşturduğunuzda çalışmanız, alanınıza uygun uzmanımıza yönlendirilir. Böylece terminolojinizi, araştırma yaklaşımınızı ve kullanılan yöntemleri bilen bir istatistik uzmanıyla çalışırsınız."],
      ["Analizler İçin Teslimat Süresi Nedir?", "Süreyi çalışmanızın kapsamına göre siz belirlersiniz. 12 saat ile 30 gün arasında değişen seçeneklerden ihtiyacınıza uygun olanı seçebilirsiniz. Danışmanlık görüşmelerinin takvimi uzmanınızla birlikte planlanır."],
      ["Sonuçları Hangi Formatta Alacağım?", "Danışmanlık kapsamına göre yöntem planı, düzenlenebilir tablolar, analiz çıktıları, görseller ve uzman notları çalışma alanınıza yüklenir. Görüşme veya videolu anlatım içeren teslimler de sipariş kapsamına göre sunulabilir."],
      ["Analiz Raporumu İnceledim, Birkaç Analiz Daha Yapılmasını İstiyorum Ne Yapmalıyım?", "Teslim sonrasında çalışma alanınızda görünen ek analiz hakkını kullanarak yeni isteklerinizi iletebilirsiniz. Uzmanınız kapsamı değerlendirir, uygun istekleri raporunuza ekleyerek güncel çıktıları yeniden paylaşır."],
      ["Sesli Rapor Desteği", "Sonuçlarınızın ve yöntem kararlarının adım adım anlatıldığı sesli veya videolu rapor desteği talep edebilirsiniz. Açıklamaya çalışma alanınızdan dilediğiniz zaman erişebilirsiniz."],
    ],
    cta: { title: "Bir sonraki kararınızı uzmanınızla verin.", copy: "Araştırma aşamanızı ve ihtiyaç duyduğunuz desteği iletin. Size uygun danışmanlık kapsamını birlikte netleştirelim.", label: "Danışmanlık talebi" },
  },
  "graphical-abstract": {
    slug: "graphical-abstract",
    name: "Graphical Abstract",
    metaDescription: "Yönteminizi ve temel bulgularınızı hedef derginizin standartlarına uygun, yayın kalitesinde bir görsel anlatıya dönüştürün.",
    visual: "figure",
    video: { src: "https://www.youtube.com/embed/gwgd7eehFc0?rel=0&modestbranding=1&playsinline=1", title: "Graphical Abstract hizmeti tanıtım videosu" },
    eyebrow: "Graphical abstract tasarımı",
    title: "Araştırmanızı tek bakışta",
    accent: "anlaşılır kılın.",
    lead: "Yönteminizi ve temel bulgularınızı, hedef derginizin teknik standartlarına uygun, yayın kalitesinde bir görsel anlatıya dönüştürelim.",
    ctaLabel: "Graphical Abstract talebi oluştur",
    proof: ["7 iş günü teslim", "PowerPoint kaynak dosyası", "Uzman revizyonu"],
    highlights: [
      ["01", "Bilimsel doğruluk", "Mesajınız uzman kontrolüyle sadeleştirilir"],
      ["02", "Görsel hiyerarşi", "Karmaşık süreçler anlaşılır bir akışa dönüşür"],
      ["03", "Yayın uyumu", "Çıktılar hedef derginin kriterlerine hazırlanır"],
    ],
    scopes: [
      {
        kicker: "Neden graphical abstract?",
        title: "Okuyucuyu makalenize taşıyan güçlü bir ilk temas.",
        copy: "İyi tasarlanmış bir Graphical Abstract yalnızca estetik bir özet değildir. Araştırmanın mantığını görünür kılar, temel sonucu öne çıkarır ve çalışmanızın dijital platformlarda daha hızlı anlaşılmasına yardımcı olur.",
        items: [
          { mark: "01", title: "Karmaşık yöntemi sadeleştirin.", copy: "Değişkenler, gruplar ve analiz akışı tek bir görsel rota üzerinde okunur." },
          { mark: "02", title: "Ana bulguyu görünür kılın.", copy: "Okuyucunun hatırlaması gereken sonuç, gereksiz ayrıntılardan ayrıştırılır." },
          { mark: "03", title: "Yayın etkisini güçlendirin.", copy: "Makaleniz web, sunum ve sosyal bilim iletişiminde paylaşılabilir bir materyal kazanır." },
        ],
      },
    ],
    process: {
      title: "Bilimsel içerikten yayın kalitesinde görsele.",
      copy: "Her adım çalışma alanınızda şeffaf biçimde ilerler. Dosyalar, görüşmeler, taslak ve revizyon aynı sipariş altında tutulur.",
      steps: [
        ["Çalışmanızı paylaşın", "Makale özeti, yöntem, ana bulgular, hedef dergi ve varsa görsel yönlendirmelerinizi güvenli çalışma alanına yükleyin."],
        ["Bilimsel hikâyeyi çıkaralım", "Uzmanımız çalışmanızın problem, yöntem, bulgu ve sonuç akışını sadeleştirerek görselin bilgi mimarisini kurar."],
        ["Tasarım hazırlansın", "Akış, ikonografi, renk ve tipografi; akademik yayın standartlarına uygun tek bir kompozisyonda birleştirilir."],
        ["Kontrol edin ve teslim alın", "Taslağı çalışma alanınızdan inceleyin, revizyonunuzu iletin ve onaylanan dosyaları düzenlenebilir formatta indirin."],
      ],
    },
    deliverables: {
      title: "Sadece bir görsel değil, eksiksiz bir yayın paketi.",
      copy: "Teslim paketi PowerPoint kaynak dosyasıyla birlikte yüksek çözünürlüklü PNG ve PDF çıktıları içerir.",
      items: [
        { format: "Tasarım", title: "Yayın kalitesinde tasarım", copy: "Makalenizin yöntemini ve temel bulgularını tek bakışta anlaşılır, dengeli bir görsel anlatıya dönüştürüyoruz." },
        { format: "Ölçü", title: "Dergiye uygun ölçüler", copy: "Hedef derginin boyut, oran, çözünürlük ve dosya formatı gereksinimlerine göre çıktı hazırlıyoruz." },
        { format: "PPTX · PNG · PDF", title: "Düzenlenebilir kaynak dosya", copy: "Teslim paketi PowerPoint kaynak dosyasıyla birlikte yüksek çözünürlüklü PNG ve PDF çıktıları içerir." },
        { format: "Revizyon", title: "Uzman revizyonu", copy: "Bilimsel doğruluk, metin yoğunluğu ve görsel hiyerarşi uzman kontrolünden geçirilir; geri bildiriminizle son düzenleme yapılır." },
      ],
    },
    faqTitle: "Graphical Abstract hakkında merak ettikleriniz.",
    faqCopy: "Hedef derginizin farklı bir teknik şartı varsa çalışmanızla birlikte iletin; tasarım ekibimiz kapsamı değerlendirsin.",
    contactSubject: "Graphical Abstract",
    faqs: [
      ["Graphical Abstract nedir?", "Graphical Abstract, bir bilimsel çalışmanın araştırma sorusunu, yöntemini ve temel sonuçlarını tek bir görsel akışta özetleyen yayın materyalidir. Okuyucunun çalışmanın ana mesajını kısa sürede anlamasını sağlar."],
      ["Hangi dosyaları göndermeliyim?", "Makalenizin güncel metni veya özeti, yöntem ve temel bulgular, kullanılmasını istediğiniz görseller ile hedef derginin Graphical Abstract kurallarını paylaşmanız yeterlidir."],
      ["Teslim paketinde hangi dosyalar bulunur?", "Onaylanan tasarım düzenlenebilir PowerPoint kaynak dosyasıyla birlikte yüksek çözünürlüklü PNG ve PDF formatlarında teslim edilir."],
      ["Teslim süresi ne kadardır?", "Graphical Abstract hizmetinin standart teslim süresi 7 iş günüdür. Süre, gerekli materyallerin eksiksiz iletilmesiyle başlar."],
      ["Revizyon yapılıyor mu?", "Evet. İlk taslağın ardından içerik doğruluğu ve görsel düzenle ilgili geri bildiriminizi çalışma alanınızdan iletebilir, kapsam içindeki revizyonunuzu talep edebilirsiniz."],
      ["Tasarım hedef derginin kurallarına uyarlanabilir mi?", "Evet. Derginin ölçü, çözünürlük, yazı boyutu ve dosya formatı kriterlerini ilettiğinizde teslim dosyaları bu teknik gereksinimlere göre hazırlanır."],
    ],
    cta: { title: "Bilimsel mesajınızı tek karede anlatın.", copy: "Makalenizi ve hedef dergi bilgilerini paylaşın. Uzman ekibimiz içeriğinizi yayın kalitesinde bir Graphical Abstract’a dönüştürsün.", label: "Graphical Abstract talebi" },
  },
  "gecerlilik-guvenilirlik": {
    slug: "gecerlilik-guvenilirlik",
    name: "Geçerlilik ve Güvenilirlik Analizi",
    metaDescription: "Ölçek geliştirme ve uyarlama çalışmalarınızda madde yapısını, ölçüm kararlılığını ve geçerlilik kanıtlarını uzman desteğiyle inceleyin.",
    visual: "scale",
    eyebrow: "Geçerlilik ve güvenilirlik analizi",
    title: "Ölçümünüz tutarlıysa,",
    accent: "sonucunuz güven verir.",
    lead: "Ölçek geliştirme ve uyarlama çalışmalarınızda madde yapısını, ölçüm kararlılığını ve geçerlilik kanıtlarını uzman desteğiyle inceleyin.",
    ctaLabel: "Analiz talebi oluştur",
    proof: ["Ölçek geliştirme", "Ölçek uyarlama", "Akademik raporlama"],
    highlights: [
      ["01", "Güvenilirlik", "Aynı koşullarda benzer sonuç üretir mi? Ölçümün kararlılığını, iç tutarlılığını ve tekrarlanabilirliğini test edin."],
      ["02", "Geçerlilik", "Gerçekten ölçmek istediğiniz yapıyı ölçüyor mu? Kapsam, yapı ve ölçüt kanıtlarıyla amaca uygunluğu gösterin."],
      ["03", "Akademik rapor", "Madde kararları, katsayılar ve yöntem gerekçesi tek anlatıda"],
    ],
    scopes: [
      {
        kicker: "Analiz kapsamı",
        title: "Tek bir katsayı değil, bütünlüklü ölçüm kanıtı.",
        copy: "Her araştırmada aynı analiz setini uygulamak yerine ölçeğin türüne, geliştirme aşamasına ve veri yapısına uygun kanıtları seçiyoruz.",
        items: [
          { mark: "α / ω", title: "İç tutarlılık", copy: "Cronbach Alfa, Omega ve madde–toplam korelasyonlarıyla ölçeğin kendi içindeki uyumunu değerlendirin." },
          { mark: "EFA / CFA", title: "Yapı geçerliliği", copy: "Açımlayıcı ve doğrulayıcı faktör analizleriyle maddelerin kuramsal yapıyı temsil edip etmediğini inceleyin." },
          { mark: "r", title: "Ölçüt geçerliliği", copy: "Ölçeğinizi kabul görmüş bir dış ölçütle karşılaştırarak eş zamanlı veya yordayıcı kanıt üretin." },
          { mark: "ICC", title: "Zamana karşı kararlılık", copy: "Test–tekrar test ve gözlemciler arası uyum ölçümleriyle sonuçların tekrarlanabilirliğini gösterin." },
        ],
      },
    ],
    process: {
      title: "Ham maddelerden savunulabilir bir ölçme aracına.",
      copy: "Analiz kararları görünür, gerekçeli ve tez ya da makalenizde açıklanabilir biçimde ilerler.",
      steps: [
        ["Ölçme aracını tanıyın", "Ölçeğin amacı, hedef kitlesi, madde yapısı ve varsa uyarlama süreci değerlendirilir."],
        ["Veriyi hazırlayın", "Eksik gözlemler, ters maddeler, aykırı değerler ve analiz varsayımları kontrol edilir."],
        ["Yapıyı test edin", "Araştırma tasarımına göre EFA, CFA ve ilgili uyum indeksleri uygulanır."],
        ["Tutarlılığı ölçün", "Alfa, Omega, KR-20, split-half veya ICC gibi uygun katsayılar hesaplanır."],
        ["Kanıtları raporlayın", "Madde kararları, katsayılar, faktör yapısı ve yöntem açıklaması akademik biçimde sunulur."],
      ],
    },
    toolkit: {
      kicker: "Analiz teknikleri",
      title: "Çalışmanızın ihtiyacına göre doğru test seti.",
      copy: "IBM SPSS, AMOS, R Project ve Minitab gibi araçlarla sonuçlar uzman kontrolünde hazırlanır.",
      groups: [
        { title: "Güvenilirlik", items: ["Cronbach Alfa ve Omega", "Split-half", "Kuder–Richardson 20", "Test–tekrar test", "ICC ve gözlemciler arası uyum"] },
        { title: "Geçerlilik", items: ["Kapsam geçerliliği", "Açımlayıcı faktör analizi", "Doğrulayıcı faktör analizi", "Ölçüt ve uyum geçerliliği", "Yakınsak ve ayrışan geçerlilik"] },
      ],
    },
    deliverables: {
      title: "Yalnızca “güvenilir” demekle kalmayan bir rapor.",
      copy: "Madde kararları, faktör yükleri, uyum indeksleri ve kullanılan yöntemin gerekçesi tek bir akademik anlatıda bir araya gelir.",
      items: [
        { format: "PDF / DOCX", title: "Analiz ve yöntem raporu", copy: "Kullanılan yöntemin gerekçesi ve bulguların akademik anlatımı." },
        { format: "XLSX", title: "Madde ve faktör tabloları", copy: "Faktör yükleri, katsayılar ve uyum indeksleri düzenli tablolarda." },
        { format: "PNG", title: "Model görselleri", copy: "Faktör yapısını ve ölçüm modelini gösteren görseller." },
        { format: "Video", title: "Videolu uzman anlatımı", copy: "Program çıktılarıyla birlikte sonuçların adım adım açıklaması." },
      ],
    },
    faqTitle: "Ölçek analizi hakkında merak ettikleriniz.",
    faqCopy: "Ölçeğiniz geliştirme, uyarlama veya tekrar doğrulama aşamasındaysa kapsamı birlikte netleştirebiliriz.",
    contactSubject: "Geçerlilik ve Güvenilirlik Analizi",
    faqs: [
      ["Süreç Nasıl İşliyor?", "Talep oluşturduğunuzda hipotezlerinizi, isteklerinizi, verilerinizi inceleyerek sizlere ulaşıyoruz. Önceliğimiz sizin isteklerinizden yola çıkarak, önerilerde bulunarak çalışmalarınızı daha güçlü hale getirebilmek için sizlerle iletişim kurarak nihai istekleri belirlemek. İstekler netleştiğinde sizlere fiyat teklifi gönderiyoruz ve kabul ettiğiniz andan itibaren süreç başlıyor. Örneğin 7 gün olarak seçtiğiniz analiz süresi için, 7 gün içinde sonuçlar sizlere iletiliyor. Sonuçları inceledikten sonra farklı bir analiz yapılmasını isterseniz “ek analiz” talebinde bulunabilirsiniz. Bu tamamen ücretsizdir."],
      ["Bu Süreçte Nasıl İletişim Kurabilirim?", "İstatistiksel veri analizi süreci öncesi, süreç ve sonrasında bizlere dilediğiniz zaman ulaşabilirsiniz. 08508851256 numaralı hattımızı arayarak bilgi alabilir, soru sorabilir, istatistiksel veri analiz sürecinizi yöneten hocanız ile görüşebilirsiniz. Aynı zamanda siparişinize ait “yazışma” sekmesi ile hocanıza sorularınızı ileterek aktif olarak yazışma sekmesini kullanabilirsiniz."],
      ["Benim Çalıştığım Alan İle İlgili (Tıp, Diş Hekimliği Vb.) Benim Dilimden Anlayabilecek Hocalar İle Mi Çalışacağım?", "Çalışmanız için talep oluşturduğunuzda sizlerin alanına göre hocalarımızı yönlendiriyoruz. Bu sayede alanınızdaki terimleri, yapılan analiz türlerini, kullanılan yöntemleri bilen bir istatistik uzmanı ile iletişime geçmenin konforunu yaşayabilirsiniz."],
      ["Analizler İçin Teslimat Süresi Nedir?", "Süreyi tamamen siz belirliyorsunuz. 12 saat – 30 gün arasında değişen seçeneklerden size uygun olan süreyi seçebilirsiniz. Ortalama bir süre için 7 gün seçebilir, acil bir analiz durumunda 12 saat içinde teslimat isteyebilirsiniz."],
      ["Sonuçları Hangi Formatta Alacağım?", "Sonuçlarınızı 3 farklı formatta alabilirsiniz.\n\n1. Tablo ve Yorum: Bu teslimat şeklinde analiz sonuçlarınız tablo, yorum ve grafikler halinde teslim edilir. Yorumlar istatistiksel olarak tüm detayları ile birlikte hazırlanır. Tablolar APA formatına uygundur. Eğer istediğiniz farklı bir tablo formatı olursa çalışmanın başında bize iletebilirsiniz.\n\n2. Tablo: Bu teslimat şeklinde analiz sonuçları tablo olarak istediğiniz formatta talep edebilirsiniz. Tabloları gördüğünde yorumları yapabilen kişiler için uygun bir formattır. Dilerseniz örnek yorumlama tablo altına eklenir.\n\n3. Program çıktısı: Bu teslimat şeklinde analizlerden elde edilen sonuçlar program çıktı dosyası veya Excel dosyası içinde teslim edilir. Program çıktısını gördüğünde tablo şekline dönüştürebilen ve yorumlayabilen kişiler için uygundur."],
      ["Analiz Raporumu İnceledim, Birkaç Analiz Daha Yapılmasını İstiyorum Ne Yapmalıyım?", "Raporunuzu incelediğinizde eklenmesini istediğiniz yeni analizler için, raporunuzun sizlere teslim edildiği andan itibaren görecek olduğunuz “ek analiz” hakkınızı kullanarak ücretsiz olarak yeni isteklerinizi gönderebilirsiniz. Raporunuz güncellenerek sizlere tekrar iletilecektir."],
      ["Sesli Rapor Desteği", "Veri analizi raporunuz için bizlerden sesli rapor talep edebilirsiniz. Sonuçlarınız video olarak adım adım anlatılacak ve sizler de dilediğiniz zaman video açıklamaya ulaşıyor olabileceksiniz."],
    ],
    cta: { title: "Sonuçlarınızdan önce ölçümünüze güvenin.", copy: "Ölçek formunuzu ve veri setinizi yükleyin. Uzman ekibimiz uygun analiz kapsamını sizinle paylaşsın.", label: "Analiz talebi oluştur" },
  },
  proforma: {
    slug: "proforma",
    name: "Proforma Fatura",
    metaDescription: "Bilimsel araştırma süreçlerinizde ihtiyaç duyacağınız proforma talepleriniz birkaç saat içinde yanıtlanır.",
    visual: "proforma",
    eyebrow: "Proforma fatura",
    title: "Kurumsal başvurularınız için",
    accent: "hazır proforma.",
    lead: "Bilimsel araştırma süreçlerinizde ihtiyaç duyacağınız proforma talepleriniz birkaç saat içinde yanıtlanır. Sağlıklı bir süreç yönetimi ve kesin fiyatlandırma için gereken bilgileri iletmeniz yeterlidir.",
    ctaLabel: "Proforma talebi oluştur",
    proof: ["Birkaç saatte yanıt", "PDF fiyat teklifi", "Online e-fatura"],
    highlights: [
      ["01", "Hızlı geri dönüş", "Talebiniz birkaç saat içinde yanıtlanır"],
      ["02", "Kesin fiyatlandırma", "Kapsama göre net, gerekçeli teklif"],
      ["03", "Kuruma uygun belge", "Başvuru biriminin istediği formata uyum"],
    ],
    scopes: [
      {
        kicker: "Gerekli bilgiler",
        title: "Kesin bir teklif için ihtiyaç duyduğumuz bilgiler.",
        copy: "Aşağıdaki bilgileri talep aşamasında sistem üzerinden ilettiğinizde, uzman ekibimiz kapsamı doğru değerlendirip proformanızı hazırlar.",
        items: [
          { mark: "01", title: "Proje yürütücüsüne ait bilgiler", copy: "Ad soyad ve iletişim bilgileri — faturanın kime düzenleneceğini belirler." },
          { mark: "02", title: "Proje adı", copy: "Çalışmanızın resmi başlığı, teklif ve belge üzerinde bu şekilde yer alır." },
          { mark: "03", title: "Proje numarası", copy: "Varsa kurum, enstitü veya destek programına ait proje numarası." },
          { mark: "04", title: "Projenin amacı", copy: "Kapsamı doğru fiyatlandırabilmemiz için çalışmanın hedefi." },
          { mark: "05", title: "Test edilecek hipotezler", copy: "Projeye ait hipotezler, gerekli analiz kapsamını netleştirir." },
        ],
      },
    ],
    process: {
      title: "Talepten e-faturaya kadar tek akış.",
      copy: "Proforma sürecinin her adımı çalışma alanınıza işlenir; teklif, onay ve fatura aynı yerden ilerler.",
      steps: [
        ["Talebiniz uzmanca değerlendirilir", "Bilgiler tarafımıza ulaştıktan sonra alan uzmanı hocalarımız kapsamı inceler; ilgili fiyat teklifi PDF olarak hazırlanıp sistem üzerinden sizlere iletilir."],
        ["Kuruma özel bilgiler eklenir", "Başvuru yapılacak kuruma göre bilgi talepleri değişebilir. Proforma faturada bulunması gereken özel bilgiler varsa talep aşamasında bunları ayrıntılı biçimde iletmeniz yeterlidir."],
        ["Hizmet e-fatura ile tamamlanır", "Hizmet alımı firmamızdan yapılacaksa tüm analiz süreçleriniz online yürütülür; hizmet bedeline ait fatura e-fatura olarak düzenlenip tarafınıza online gönderilir."],
      ],
    },
    faqTitle: "Proforma hakkında merak ettikleriniz.",
    faqCopy: "Başvuru biriminizin farklı bir bilgi talebi varsa iletin; uzman ekibimiz süreci sizinle birlikte netleştirsin.",
    contactSubject: "Proforma",
    faqs: [
      ["Süreç Nasıl İşliyor?", "Gerekli bilgileri sistem üzerinden ilettikten sonra talebiniz alan uzmanımızca değerlendirilir. Kapsam netleştiğinde fiyat teklifi PDF olarak hazırlanır ve aynı ekrandan tarafınıza iletilir; onayınızın ardından süreç başlar."],
      ["Bu Süreçte Nasıl İletişim Kurabilirim?", "Talebinize özel yazışma alanını kullanabilir, ek bilgi ve belgeleri buradan paylaşabilirsiniz. Gerektiğinde sistem üzerinden çevrim içi görüşme de planlanabilir."],
      ["Benim Çalıştığım Alan İle İlgili (Tıp, Diş Hekimliği Vb.) Benim Dilimden Anlayabilecek Hocalar İle Mi Çalışacağım?", "Evet. Tıp, diş hekimliği, sağlık, sosyal ve eğitim bilimleri gibi farklı alanlardaki çalışmalar, konu ve yöntem ihtiyacına göre o alanı bilen uzmana yönlendirilir."],
      ["Analizler İçin Teslimat Süresi Nedir?", "Teslim süresi çalışmanın kapsamına ve seçtiğiniz hizmete göre belirlenir. Talep aşamasında size uygun teslim seçeneğini görebilir ve seçebilirsiniz."],
      ["Sonuçları Hangi Formatta Alacağım?", "Kapsama göre analiz raporu, düzenlenebilir tablolar, yayın kalitesinde grafikler, program çıktıları ve videolu anlatım çalışma alanınıza yüklenir."],
      ["Analiz Raporumu İnceledim, Birkaç Analiz Daha Yapılmasını İstiyorum Ne Yapmalıyım?", "Uygun siparişlerde teslim sonrasında Ek Analiz talebi açabilirsiniz. Yeni ihtiyacınızı mevcut çalışma üzerinden iletmeniz yeterlidir."],
      ["Sesli Rapor Desteği", "Analiz sonuçlarınız, bulguların nasıl yorumlanacağını adım adım açıklayan videolu ve sesli uzman anlatımıyla birlikte sunulabilir. Böylece raporu kendi çalışmanıza güvenle aktarabilirsiniz."],
    ],
    cta: { title: "Başvuru sürecinize doğru belgeyle başlayın.", copy: "Proje bilgilerinizi iletin. Uzman ekibimiz kapsamı değerlendirip fiyat teklifinizi hazırlasın.", label: "Proforma talebi oluştur" },
  },
  "akademik-mobil-uygulama": {
    slug: "akademik-mobil-uygulama",
    name: "Akademik Mobil Uygulama",
    metaDescription: "Araştırmanıza özel iOS, Android veya cross-platform mobil uygulamayı ihtiyaç analizinden yayına kadar birlikte planlayın.",
    visual: "app",
    eyebrow: "Akademik mobil uygulama",
    title: "Araştırmanız için",
    accent: "kendi mobil uygulamanız.",
    lead: "Veri toplama, takip veya eğitim amaçlı mobil uygulama ihtiyacınızı paylaşın; kapsam, teknik değerlendirme ve geliştirme planını araştırmanızın sorusuna göre birlikte oluşturalım.",
    ctaLabel: "Mobil uygulama talebi oluştur",
    proof: ["iOS, Android veya cross-platform", "İhtiyaç analizinden yayına", "Akademik dokümantasyon"],
    highlights: [
      ["01", "Araştırmaya özel kapsam", "Hazır şablon yerine çalışmanızın sorusuna göre planlanan uygulama"],
      ["02", "Platform seçimi", "iOS, Android ya da tek kod tabanıyla iki platform birden"],
      ["03", "Akademik çıktı", "Yöntem bölümünüze aktarılabilir dokümantasyon seçeneği"],
    ],
    scopes: [
      {
        kicker: "Kullanım alanları",
        title: "Araştırmanızın ihtiyacı neyse, uygulama onun için.",
        copy: "Uygulamanın amacı, kullanıcı kitlesi ve toplanacak veri ihtiyaç analizi aşamasında netleştirilir; geliştirme bu plana göre ilerler.",
        items: [
          { mark: "01", title: "Veri toplama", copy: "Anket ve ölçekleri katılımcının telefonuna taşıyın; yanıtlar tek merkezde düzenli biçimde toplansın.", tags: ["Anket ve ölçek formları", "Tekrarlı ölçümler", "Çevrim dışı yanıt"] },
          { mark: "02", title: "Takip ve müdahale", copy: "Müdahale çalışmalarında katılımcıyı hatırlatmalar ve günlük kayıtlarla süreç boyunca izleyin.", tags: ["Hatırlatma bildirimleri", "Günlük ve kayıt ekranları", "İlerleme takibi"] },
          { mark: "03", title: "Eğitim ve bilgilendirme", copy: "Araştırma kapsamındaki eğitim içeriğini katılımcıya düzenli, ölçülebilir bir akışla ulaştırın.", tags: ["Modüler içerik", "Tamamlanma takibi", "Bilgi testleri"] },
        ],
      },
    ],
    process: {
      title: "Fikirden yayınlanabilir bir uygulamaya.",
      copy: "Her aşamanın çıktısı çalışma alanınızda paylaşılır; bir sonraki adıma birlikte karar verilir.",
      steps: [
        ["İhtiyaç analizi", "Araştırma sorusu, hedef kullanıcı, toplanacak veri ve platform ihtiyacı birlikte netleştirilir."],
        ["Kapsam ve tasarım", "Ekran akışı ve kapsam planı hazırlanır; teknik değerlendirme ile geliştirme süresi belirlenir."],
        ["Geliştirme", "Uygulama seçilen platform için geliştirilir; ara sürümler çalışma alanınızdan incelenir."],
        ["Teslim ve yayın", "Uygulama teslim edilir; seçtiğiniz pakete göre akademik dokümantasyon ve mağaza yayını eklenir."],
      ],
    },
    toolkit: {
      kicker: "Seçenekler",
      title: "Platform ve paket, çalışmanıza göre.",
      copy: "Talep aşamasında platformu ve teslim paketini seçersiniz; süre kapsamına göre 3 iş gününden 6 aya kadar planlanır.",
      groups: [
        { title: "Platform", items: ["iOS (iPhone / iPad)", "Android", "Cross-platform"] },
        { title: "Teslim paketi", items: ["İhtiyaç analizi ve tasarım", "Mobil uygulama", "Uygulama + akademik dokümantasyon", "Uygulama + mağaza yayını", "Tam araştırma paketi"] },
      ],
    },
    deliverables: {
      title: "Kapsamı net, takip edilebilir bir teslim.",
      copy: "Teslim içeriği seçtiğiniz pakete göre belirlenir ve sipariş çalışma alanınızda toplanır.",
      items: [
        { format: "PDF", title: "İhtiyaç analizi", copy: "Amaç, kullanıcı, veri ve platform kararlarının yazılı özeti." },
        { format: "Plan", title: "Kapsam planı", copy: "Ekran akışı, modüller ve geliştirme adımlarının planı." },
        { format: "Rapor", title: "Teknik değerlendirme", copy: "Seçilen platform ve kapsam için uygulanabilirlik ve süre değerlendirmesi." },
        { format: "iOS · Android", title: "Uygulama ve yayın", copy: "Pakete göre teslim edilen uygulama, dokümantasyon ve mağaza yayını." },
      ],
    },
    faqTitle: "Akademik mobil uygulama hakkında merak ettikleriniz.",
    faqCopy: "Projeniz bu örneklerin dışındaysa fikrinizi paylaşın; kapsamı birlikte değerlendirelim.",
    contactSubject: "Akademik Mobil Uygulama",
    faqs: [
      ["Hangi platformlar için uygulama geliştiriyorsunuz?", "Talebinizde iOS (iPhone/iPad), Android veya iki platformda birden çalışan cross-platform seçeneklerinden birini seçebilirsiniz. Platform kararı ihtiyaç analizinde kullanıcı kitlenize göre birlikte değerlendirilir."],
      ["Hangi teslim paketleri var?", "İhtiyaç analizi ve tasarım, mobil uygulama, mobil uygulama ile akademik dokümantasyon, mobil uygulama ile mağaza yayını ve tam araştırma paketi seçenekleri bulunur. Paket, talep formunda seçilir."],
      ["Teslim süresi ne kadar?", "Süre kapsamına göre değişir. Talep formunda 3 iş gününden 6 aya kadar uzanan seçeneklerden çalışmanıza uygun olanı seçebilirsiniz; kesin plan teknik değerlendirmeden sonra paylaşılır."],
      ["Ücret nasıl belirleniyor?", "Ücret kapsam netleştikten sonra belirlenir. İhtiyaç analizi ve teknik değerlendirmenin ardından teklif çalışma alanınıza iletilir."],
      ["Katılımcı verileri nasıl ele alınıyor?", "Hangi verinin toplanacağı, nerede saklanacağı ve katılımcı onamının nasıl alınacağı ihtiyaç analizi aşamasında sizinle birlikte netleştirilir ve kapsam planına yazılır."],
      ["Sadece fikir aşamasındayım, yine de talep oluşturabilir miyim?", "Evet. İhtiyaç analizi ve tasarım paketi tam olarak bu aşama içindir; araştırma sorunuzdan yola çıkarak uygulamanın kapsamını birlikte çıkarırız."],
    ],
    cta: { title: "Araştırmanızı katılımcının cebine taşıyın.", copy: "Uygulama fikrinizi ve araştırma amacınızı paylaşın; kapsamı ve planı birlikte netleştirelim.", label: "Mobil uygulama talebi" },
  },
} satisfies Record<string, ServiceDetailData>;

export type ServiceSlug = keyof typeof serviceDetails;
