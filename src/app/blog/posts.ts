// Canlı eistatistik.com blogundan taşınan yazılar. Gövde metinleri yazıdan birebir alınmıştır; yalnızca bariz
// yazım hataları düzeltilmiş, eski site bağlantıları yeni rotalara çevrilmiştir. Görseller /public/blog altındadır.
// Satır içi biçim: **kalın**, _italik_, [metin](bağlantı).

export type BlogBlock =
  | { type: "p" | "h2" | "h3" | "quote"; text: string }
  | { type: "ul" | "ol" | "refs"; items: string[] }
  | { type: "img"; src: string; width: number; height: number; alt: string; caption: string };

export type BlogPost = {
  slug: string;
  title: string;
  date: string;
  category: string;
  cover: "method" | "table" | "power" | "report";
  summary: string;
  readingMinutes: number;
  tags: string[];
  blocks: BlogBlock[];
};

export const blogPosts: BlogPost[] = [
  {
    "slug": "varyans-analizinde-coklu-karsilastirma-testleri",
    "title": "Varyans Analizinde Çoklu Karşılaştırma Testleri",
    "date": "2022-02-27",
    "category": "Bilimsel çalışma",
    "cover": "method",
    "summary": "Üç ve üzeri gruplara göre normal dağılan nicel verilerin karşılaştırılmasında varyans analizi (ANOVA) kullanılmaktadır.",
    "readingMinutes": 5,
    "tags": [
      "Bınferroni",
      "Çoklu Karşılaştırma",
      "Duncan",
      "Dunnett’s T3",
      "Fisher",
      "Gabriel",
      "Games-Howell Ve Dunnett’s C",
      "Harflendirme",
      "Hcohbergs’s GT2",
      "IBM SPSS",
      "Levene Testi",
      "Örneklem Sayısı",
      "Post Hoc",
      "R-E-G-W-F",
      "R-E-G-W-Q",
      "S-N-K",
      "Scheffe",
      "Sidak",
      "Tamhane’s T2",
      "Tip I hata",
      "Tukey",
      "Varyans Analizi",
      "Varyanslar Eşit",
      "Waller-Duncan"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "Üç ve üzeri gruplara göre normal dağılan nicel verilerin karşılaştırılmasında [varyans analizi (ANOVA)](https://www.youtube.com/watch?v=UL0IismWQUE&ab_channel=eistatistik) kullanılmaktadır. Varyans analizi sonucu bize sadece gruplar arasında [istatistiksel](/blog/istatistiksel-veri-analizi-nedir) olarak anlamlı bir farkın olup olmadığını sunmaktadır. Ancak anlamlı bir fark sonucunda bu farkın hangi ikili gruplar arasında olduğu sonucunu bize sunmamaktadır. Örneğin [diş hekimliğinde](/blog/etik-kurul-ornek-genisligi-ve-guc-analizi) 5 materyal grubuna göre yüzey pürüzlülük değerlerini karşılaştırdığımızda veya bireylerin eğitim durumuna göre ortalama aylık gelirlerini karşılaştırdığımızda tek yönlü [varyans analizi (ANOVA)](https://www.youtube.com/watch?v=UL0IismWQUE&ab_channel=eistatistik) sonucu genel olarak gruplar arasında bir farkın olup olmadığı sonucunu verecektir. Bu farkın yüzey pürüzlülüğü açısından hangi ikili gruplar arasında olduğunu veya ortalama aylık gelir açısından hangi ikili eğitim düzeyleri arasında olduğu sonucunu vermeyecektir. Bu farklılığın hangi ikili gruplar arasında olduğu sonucunu elde etmek için çoklu karşılaştırma (post-hoc) testleri kullanılmaktadır."
      },
      {
        "type": "p",
        "text": "Çoklu karşılaştırma testlerinin kullanılmasındaki en önemli amaç I. Tip hatayı korumaktır. I. tip hata oranı uygulanan test sayısına göre yükselir. Bu istenilen bir durum değildir. Örneğin anlamlı elde edilen 5 gruplu bir yapı ikişerli olarak karşılaştırılmak istenildiğinde 10 farklı karşılaştırma yapılabilir ve I. Tip hata oranı 0.05 yerine 0.40 oranına yükselmiş olur. Bu istenilen bir durum değildir. Bu problemi ortadan kaldırmak, I. Tip hata düzeyini korumak için birçok çoklu karşılaştırma testleri geliştirilmiştir. Çoklu karşılaştırma testlerin seçiminde gruplar arası varyansların homojenliği ve gruplardaki örneklem sayılarının eşitliği önemlidir."
      },
      {
        "type": "p",
        "text": "Gruplar arası varyansların eşit olduğu durumlarda LSD, Bonferroni, Sidak, Scheffe, R-E-G-W-F, R-E-G-W-Q, S-N-K, Tukey, Tukey’s-b, Duncan, Hochberg’s GT2, Gabriel, Waller-Duncan ve Dunnett gibi testler kullanılacağı gibi varyansların eşit olmadığı durumlarda ise Tamhane’s T2, Dunnett’s T3, Games-Howell ve Dunnett’s C testleri kullanılabilir. Kullanılacak olan testi zayıf ve güçlü yanlarını iyi bilmek gerekir. Varyansların eşit olduğu durumlarda en çok kullanılan testler Tukey, Scheffe ve Duncan testleri iken varyansların eşit olmadığı durumlarda ise en çok Tamhane’s T2 testi tercih edilmektedir."
      },
      {
        "type": "p",
        "text": "Tukey testinin kullanılabilmesi için gruplardaki örneklem sayılarının eşit olması gerekmektedir. İkili gruplar arası ortalama değerleri kıyaslarken F değeri yerine Studentized aralık [istatistiklerini](/blog/istatistiksel-veri-analizi-nedir) kullanmaktadır. Duncan testinin kullanılabilmesi için gruplardaki örneklem sayılarının eşit olması gibi bir zorunluluk yoktur. Hassas ölçümler için daha duyarlıdır. Scheffe testinde de gruplardaki örneklem sayılarının eşit olmasına gerek yoktur. Grup sayısının fazla olması durumunda I. Tip hatayı kontrol altında tutabilen güvenilir bir testtir. Ancak Tukey testi kadar güçlü değildir. Dunnett testinde ise belirlenen kontrol grubuna göre diğer gruplar karşılaştırılır. Tamhane’s T2 testi student t dağılımını esas alan ve varyansların eşit olmadığı durumlarda çok tercih edilen bir testtir. Gruplardaki örneklem sayısının eşit olması gerekmez."
      },
      {
        "type": "h2",
        "text": "1. Çoklu Karşılaştırma Testlerinin Kullanım Aşaması"
      },
      {
        "type": "p",
        "text": "Bu bölümde sizlere tek yönlü varyans analizinde çoklu karşılaştırma testlerinin nasıl kullanılacağından kısaca sizlere bahsetmek istiyorum. Örneğin sağlık bilimleri alanından bir araştırmacı uygulanan yöntemlere göre crp, sistolik/diyastolik, nötrofil, glikoz gibi laboratuvar parametrelerinin farklılık göstereceğini araştırmak istesin. Bu amaca yönelik ana hipotez test edilmeli ve anlamlı bir sonuç çıkarsa yani alternatif hipotez kabul edilirse farkın hangi ikili gruplar arasında olduğunu belirlemek için çoklu karşılaştırma testlerine başvurmalıdır. Araştırmacı ise amacına yönelik hipotezini aşağıdaki gibi kurabilir;"
      },
      {
        "type": "p",
        "text": "**H1: Uygulanan yöntemlerden en az birinin CRP ortalaması diğerlerinden farklıdır.**"
      },
      {
        "type": "p",
        "text": "Hipotez kurulduktan sonra “uygulanan yöntemler” **faktör değişkeni** olarak tanımlanırken CRP parametresi de **bağımlı değişken** olarak tanımlanır. Analiz sürecinde kullanılacak olan programa göre hangi çoklu karşılaştırma testinin kullanılacağına karar verilmelidir. [IBM SPSS](https://www.ibm.com/tr-tr/products/spss-statistics) programında post-hoc menüsünde yer alan çoklu karşılaştırma testleri Şekil 1’de gösterilmiştir."
      },
      {
        "type": "img",
        "src": "/blog/spss-post-hoc.png",
        "width": 664,
        "height": 437,
        "alt": "Şekil 1. IBM SPSS post-hoc ekranı",
        "caption": "Şekil 1. IBM SPSS post-hoc ekranı"
      },
      {
        "type": "p",
        "text": "Bir sonraki aşama ise hangi testin kullanılacağının karar verilmesidir. İlk başta da belirtildiği gibi kullanılan yöntemlerinin gözlem sayısının eşit olup olmadığına dikkat edilmelidir. Varyansların eşit olduğu durumlarda hangi testin ve varyansların eşit olmadığı varsayımında hangi testin kullanılacağının seçilmesi gerekir. Analiz sonuçlarında ilk olarak varyansların homojenliğinin incelenmesi gereklidir. Levene testine göre varyanslar homojense ANOVA testi sonuçları ve varyanslar homojen değilse Welch testi sonuçları incelenir. Elde edilen ANOVA veya Welch testi sonucunda elde edilen p değeri 0,05’ten düşük ise uygulanan yöntemlere göre CRP ortalamasının farklılık gösterdiği tespit edilmiş olur. Bu farklılığın hangi ikili yöntemler arasında kaynaklandığını bulmak için çoklu karşılaştırma testlerinde yardım alınır."
      },
      {
        "type": "h2",
        "text": "2. Çoklu karşılaştırma sonuçlarının raporlanması"
      },
      {
        "type": "p",
        "text": "Uygulanan yöntemlere göre CRP ortalama değerlerinin farklılık gösterdiğinin bulmuş olalım. İlk olarak her bir uygulanan yönteme ait ortalama±s. sapma değerlerinin, ardında ise varyans analizi [test istatistiğinin](/blog/istatistiksel-veri-analizi-nedir) ve p değerinin sunulması gerekir. Son olarak ise farklılığın hangi yöntemler arasında kaynaklandığını göstermek için çoklu karşılaştırma sonuçları harflendirme yöntemi ile sunulur. Elde edilen sonuçlar Tablo 1’deki gibi sunulabilir;"
      },
      {
        "type": "img",
        "src": "/blog/anova-tablo-1.png",
        "width": 2064,
        "height": 440,
        "alt": "Tablo 1",
        "caption": "Tablo 1"
      },
      {
        "type": "p",
        "text": "Tablo 1’e ait yorumlama ise **_“Yöntemlere göre CRP ortalama değerleri farklılık göstermektedir (p=0,002). Bu farklılık yöntem 3’ün ortalama CRP değerinin kontrol ve yöntem 2 gruplarının ortalama CRP değerlerinden yüksek olarak elde edilmesinden kaynaklanmaktadır. Yöntem 3’ün ortalaması 20,8 iken yöntem 2’nin ortalaması 3,1 ve kontrol grubunun ortalaması 1,1 olarak elde edilmiştir.”_** şeklinde yapılabilir."
      },
      {
        "type": "p",
        "text": "Örnek olarak sunulan tabloda da olduğu gibi çoklu karşılaştırmada önemli olan elde edilen farklılığı okuyucunun anlayabileceği sadelikte sunmaktır. Bunun içinde elde edilen sonuçları harflendirme yöntemi ile sunmak çok önemlidir. Sadece gruplar arası bir karşılaştırma varsa çoklu karşılaştırmalar küçük harf ile gösterilebilir. Hem gruplar arası hem de gruplar içi karşılaştırma sonuçlarının birlikte sunulacağı tek bir tabloda gruplar arası karşılaştırma sonuçları küçük harf ile sunulmalı ve grup içi karşılaştırma sonuçları ise büyük harf ile sunulmalıdır. Oluşturulan harflendirmeler aynı harfe sahip gruplar arasında bir farklılığın olmadığını gösterirken farklı harfler ise gruplar arasında bir farklılığın olduğunu göstermektedir. Burada dikkat edilecek önemli nokta gruplar arasında bir harf ortak olsa bile farklılığın olmayacağıdır. Örneğin bir grup **“ab”** diğer gruplar **“b”, “bc”** ise bu üç grup arasında bir farklılık yoktur. Çünkü her grupta **“b”** harfi ortaktır. Çoklu karşılaştırma sonuçlarının akademik çalışmalarda sunuma yönelik birkaç örnek çalışma Şekil 2 ve Şekil 3’te sunulmuştur."
      },
      {
        "type": "img",
        "src": "/blog/coklu-karsilastirma-ornek-1.png",
        "width": 945,
        "height": 206,
        "alt": "Şekil 2. Örnek çalışma 1 [1]",
        "caption": "Şekil 2. Örnek çalışma 1 [1]"
      },
      {
        "type": "img",
        "src": "/blog/coklu-karsilastirma-ornek-2.png",
        "width": 945,
        "height": 308,
        "alt": "Şekil 3. Örnek çalışma 2 [2]",
        "caption": "Şekil 3. Örnek çalışma 2 [2]"
      },
      {
        "type": "h2",
        "text": "3. Varyans analizinde çoklu karşılaştırmalar için programlar"
      },
      {
        "type": "p",
        "text": "Varyans analizi ve varyans analizine ait çoklu karşılaştırma testleri için kullanılabilecek çok fazla program vardır. Sıklıkla IBM SPSS kullanılmaktadır. SPSS programı Tukey, Duncan çoklu karşılaştırma sonuçlarının harflendirmesini otomatik olarak vermektedir. Minitab programı da kullanılabilir. Minitab Tukey, Bonferroni, Fisher ve Sidak testlerinin sonuçlarının otomatik harflendirme yaparak sunmaktadır. Ayrıca bunların dışında Jamovi, R, NCSS, GraphPad, SAS gibi programlar kullanılabilir."
      },
      {
        "type": "refs",
        "items": [
          "[1] Petropoulou A, Dimitriadi M, Zinelis S, Sarafianou A, Eliades G. Surface Characteristics and Color Stability of Gingiva-Colored Resin Composites. Materials (Basel). 2020 Jun 3;13(11):2540. doi: 10.3390/ma13112540. PMID: 32503174; PMCID: PMC7321486. [Kaynağa git](https://pubmed.ncbi.nlm.nih.gov/32503174/)",
          "[2] Chang YH, Lee CY, Hsu MS, DU JK, Chen KK, Wu JH. Effect of toothbrush/dentifrice abrasion on weight variation, surface roughness, surface morphology and hardness of conventional and CAD/CAM denture base materials. Dent Mater J. 2021 Jan 31;40(1):220-227. doi: 10.4012/dmj.2019-226. Epub 2020 Oct 8. PMID: 33028789. [Kaynağa git](https://pubmed.ncbi.nlm.nih.gov/33028789/)"
        ]
      }
    ]
  },
  {
    "slug": "etik-kurul-ornek-genisligi-ve-guc-analizi",
    "title": "Örnek Genişliği ve Güç Analizi",
    "date": "2021-05-07",
    "category": "Bilimsel çalışma",
    "cover": "power",
    "summary": "Bilimsel çalışmaların planlama aşamasında en önemli sorulardan biri de testin gücünün ve çalışmaya dahil edilmesi gereken denek sayısının kaç olacağıdır.",
    "readingMinutes": 8,
    "tags": [
      "etik kurul",
      "Evreni Bilinen Örneklem Formülü",
      "G*Power",
      "güç analizi",
      "Literatür Taraması",
      "Minitab",
      "NCSS PASS",
      "Örnek Sayısı",
      "Örneklem",
      "Paket Programlar",
      "Pilot Çalışma",
      "Power Analizi",
      "Testin Gücü",
      "Tip I hata",
      "Tip II hata"
    ],
    "blocks": [
      {
        "type": "h2",
        "text": "Güç Analizinin (Power Analizi) Önemi"
      },
      {
        "type": "p",
        "text": "Bilimsel çalışmaların planlama aşamasında en önemli sorulardan biri de testin gücünün ve çalışmaya dahil edilmesi gereken denek sayısının kaç olacağıdır. Klinik Araştırmalar Etik Kurulu ve Hayvan Deneyleri Etik Kurulu onay süreçlerinde güç analizinin zorunlu kılınması önemini daha da fazla ortaya çıkarmıştır. Başvuru formlarında yer alan özel alanlarda “kullanılan ön **istatistik analiz** (**power analiz**) yöntemi ve hangi istatistiksel güç beklentinize göre n sayısını belirlediğinizi açıklayınız” ifadeleri yer almaktadır. Artık güç analizi yöntemleri ile hipotezler ve araştırmada kullanılacak istatistiksel veri analizi yöntemlerini (ANOVA, Kruskal Wallis, Mann Whitney U, kikare testi, Pearson/Spearman’s rho korelasyonu, t testi, vb.) belirtmeniz gerekmektedir. Literatür taraması ya da pilot çalışma sonucu elde edilen bilgiler G*Power, PASS, Minitab gibi programlar kullanılarak analiz edilmektedir. Bu noktada alanında uzman, akademik çalışma süreçlerinde yer almış ve özellikle akademisyen olan **biyoistatistik** alanında tecrübeli bir istatistikçiden destek alınması son derece önemlidir."
      },
      {
        "type": "h3",
        "text": "1. Referans çalışmaların rehber alınması"
      },
      {
        "type": "p",
        "text": "**Alternatif** **hipotez** olarak isimlendirdiğimiz araştırmacı hipotezi olarak da bilinen hipotezin oluşturulması referans çalışma araştırma sürecinde son derece önemlidir. Bu süreç için farklı alanlardan örnekler ile konuyu detaylandıralım."
      },
      {
        "type": "h3",
        "text": "1.1. Diş hekimliği için güç analizi örneği (power analizi)"
      },
      {
        "type": "p",
        "text": "**Diş hekimliği** alanında bir araştırmacı 4 farklı grupta (materyal, yüzey işlemi, siman, solüsyon gibi) bağlanım dayanımı (**bond strength**), renklenme (Delta E, DeltaE00), yüzey pürüzlülüğü (surface roughness) gibi bir parametrenin karşılaştırmasını yapmak istesin. Araştırmacı hipotezi ya da alternatif hipotez aşağıdaki gibi kurulmalıdır;"
      },
      {
        "type": "p",
        "text": "H1: Ortalama/ortanca bağlanım dayanımları gruplara göre farklılık göstermektedir"
      },
      {
        "type": "p",
        "text": "İlgili hipotezler için detaylı literatür taraması yapılmalıdır. Literatürde yer alacak olan bilgi araştırmacının inceleyecek olduğu 4 farklı gruptan en az ikisini içermelidir. İki farklı grup arasındaki etki büyüklüğü (effect size) referans alınarak 4 grup için gerekli olan örnek büyüklüğüne ulaşılması gerekmektedir. Şekil 1’de araştırmacının 4 farklı grubu ile benzer 3 farklı grupta elde edilmiş ortalama (s. sapma) bağlanım dayanımı değerleri sunulmuştur [1]. Not: literatürden elde etmiş olduğunuz ve sizlerin çalışmasındaki parametreler ile örtüşen değerleri Şekil 1’de sunulduğu gibi sarıya boyamanızdır."
      },
      {
        "type": "img",
        "src": "/blog/guc-analizi-1.png",
        "width": 1071,
        "height": 476,
        "alt": "Şekil 1. Literatür taraması sonucu güç analizinde (power analizi) kullanılacak 3 farklı grup için bağlanma dayanımı ortalama değerleri [1]",
        "caption": "Şekil 1. Literatür taraması sonucu güç analizinde (power analizi) kullanılacak 3 farklı grup için bağlanma dayanımı ortalama değerleri [1]"
      },
      {
        "type": "h3",
        "text": "1.2. Tıp fakültesi için güç analizi örneği (power analizi)"
      },
      {
        "type": "p",
        "text": "**Tıp fakültesi**nde görevli bir araştırmacının **prognoz** ya da **mortaliteye** etki eden risk faktörlerini belirlemek istediğini varsayalım. Mekanik ventilasyon ve SOFA skoru yanında kronik hastalık varlığının etkisini ortaya koymak için yine öncelikle literatür taraması yapılır ve elde edilen bilgiler doğrultusunda ikili lojistik regresyon (**Binary Logistic Regression**) analizi için güç analizi yöntemini kullanmak gerekecektir. Bundan dolayı araştırmacı hipotezi ya da alternatif hipotez aşağıdaki gibi kurulmalıdır;"
      },
      {
        "type": "p",
        "text": "H1: Kronik hastalık varlığı mortalite için bağımsız risk faktörüdür."
      },
      {
        "type": "p",
        "text": "İlgili alternatif hipotezi test etmek için Şekil 2’de yer alan literatür taraması sonucu elde edilen bilgi kullanılarak güç analizi ile örnek sayısı belirlenebilir."
      },
      {
        "type": "img",
        "src": "/blog/guc-analizi-2.png",
        "width": 762,
        "height": 441,
        "alt": "Şekil 2.Güç analizi için (power analizi) literatür taraması sonucu elde edilen mortaliteye etki eden risk faktörleri [2]",
        "caption": "Şekil 2.Güç analizi için (power analizi) literatür taraması sonucu elde edilen mortaliteye etki eden risk faktörleri [2]"
      },
      {
        "type": "h3",
        "text": "1.3. Sağlık bilimleri için güç analizi örneği (power analizi)"
      },
      {
        "type": "p",
        "text": "**Sağlık Bilimleri Fakültesinde** görevli (**hemşirelik**, **ebelik**, **beslenme** **ve diyetetik**, vb) bir araştırmacı tedavi grubunda yer alan bireylerin tedavi öncesi anksiyete değerinin tedavi sonrasından daha yüksek olacağını iddia etmektedir. Bu nedenle araştırmacı hipotezi ya da alternatif hipotez aşağıdaki gibi kurulmalıdır;"
      },
      {
        "type": "p",
        "text": "H1: Tedavi sonrası ortalama anksiyete değeri tedavi öncesinden daha düşüktür"
      },
      {
        "type": "p",
        "text": "İlgili hipotez için öncelikli olarak eğer varsa ilgili tedavi grubu için literatür taraması yapılmalıdır. Tedavi öncesi ve sonrası ortalama ve s. sapma değerlerin yer aldığı çalışmalar bulunmalıdır. Örneğin; literatür taraması sonucu Şekil 3’te yer alan tabloda hem tedavi grubu hem de kontrol grubunun pre ve post test anksiyete sonuçları sunulmuştur [3]. Fakat ilgili literatür çalışmasında primer amacın deney ve kontrol gruplarının karşılaştırılmasıdır. Oysa araştırmacının planlamış olduğu çalışmadaki primer amaç deney grubunun kendi içinde değişiminin incelenmesidir. Bu nedenle burada da elde edilen tanımlayıcı istatistik tablosunda kullanılacak olan değerlerin sarıya boyanmasının son derece önemli olduğunu hatırlatmak isteriz."
      },
      {
        "type": "img",
        "src": "/blog/guc-analizi-3.png",
        "width": 1581,
        "height": 375,
        "alt": "Şekil 3. Güç analizinde (power analizi) kullanılacak literatür taraması sonucu deney grubunda pre ve post değerlere ait tanımlayıcı istatistikler",
        "caption": "Şekil 3. Güç analizinde (power analizi) kullanılacak literatür taraması sonucu deney grubunda pre ve post değerlere ait tanımlayıcı istatistikler"
      },
      {
        "type": "h3",
        "text": "2. Pilot çalışma"
      },
      {
        "type": "p",
        "text": "Detaylı bir literatür taraması sonucunda çalışmanız ile uyuşan bir literatür elde edememiş olabilirsiniz. Literatürde yer alan tedavi grupları ile aşağıdaki uyuşmazlıklar yaşanabilir."
      },
      {
        "type": "ul",
        "items": [
          "sizin uygulayacak olduğunuz tedavilerin birbiri ile örtüşen yapılarının olmaması,",
          "kullanılacak ilaç içeriği ile literatürde yer alan ilaç içeriklerinin benzer olmaması,",
          "literatürde uygulama yapılan gruplar ile uygulama yapacak olduğunuz grupların kültürel ve sosyo ekonomik yapılarının benzer olmaması"
        ]
      },
      {
        "type": "p",
        "text": "gibi durumlarda ikinci seçenek olan pilot çalışma devreye girmektedir."
      },
      {
        "type": "p",
        "text": "Genellikle literatürde referans makale bulunamaması durumunda evreni bilinen örneklem kavramı ile yola çıkılmaktadır. Benim evrenim belli! sloganıyla güç analizi sürecine başlanmamalıdır. Çünkü sizlerin gerçekte bir evreninin olup olmadığına karar verecek olan tek merci kurmuş olduğunuz hipotezlerdir."
      },
      {
        "type": "p",
        "text": "Pilot çalışma için kaçar kişi üzerinde inceleme yapılacak olduğu literatürce önerilmektedir [4]. Şekil 4’te pilot çalışma için önerilen örnek genişlikleri yer almaktadır. Bu konu çok özel ve uzun olduğu için başka bir yazıda daha detaylı ele alınacaktır."
      },
      {
        "type": "img",
        "src": "/blog/guc-analizi-4.png",
        "width": 1140,
        "height": 474,
        "alt": "Şekil 4. Güç analizinde (power analizi) pilot çalışma için önerilen örnek genişlikleri [4]",
        "caption": "Şekil 4. [Güç analizi](/egitimler/bireysel/gpower-guc-analizi)nde (power analizi) pilot çalışma için önerilen örnek genişlikleri [4]"
      },
      {
        "type": "p",
        "text": "Pilot çalışma sonucunda elde edilecek olan değerler ile güç analizi sürecine başlanmış olacaktır. Bu süreçte yine çalışmanın başında belirlenen istatistiksel yöntemlere ait güç analizi teknikleri kullanılacaktır. Örneğin; eğer sizler çalışmanın başında lineer regresyon analizi yapmayı planladıysanız pilot çalışma sonucunda lineer regresyon için güç analizi uygulayarak örnek sayısını elde etmelisiniz. Eğer iki farklı grup karşılaştırması yapmayı planlıyorsanız bağımsız örnekler t testi ya da Mann Whitney U testi güç analizi yöntemleri ile örnek sayısı belirlemelisiniz. Pilot çalışma sonucu elde edilen veriler öncelikli olarak IBM SPSS, Minitab, Jamovi, Medcalc, GraphPad Prism vb paket programlar ile analiz edilmelidir. Böylelikle elde edilen değerler güç analizi programlarında (G*Power, PASS vb) kullanılmalıdır."
      },
      {
        "type": "h2",
        "text": "Güç Analizi İçin Önemli Kavramlar"
      },
      {
        "type": "p",
        "text": "Güç analizi için her araştırmacı tarafından bilinmesi gereken çok önemli kavramlar vardır."
      },
      {
        "type": "ul",
        "items": [
          "Tip I Hata (α),",
          "Güven Düzeyi (1-α),",
          "Tip II hata (β),",
          "Testin Gücü (1-β)",
          "Etki Büyüklüğü (Effect Size)."
        ]
      },
      {
        "type": "p",
        "text": "Bu temel kavramlar çalışmanın başında belirlenmelidir. Tip I Hata; gerçekte H0 hipotezi doğru iken bu hipotezin reddedilme olasılığıdır ve bu değer genellikle 0,05 olarak alınır. Güven Düzeyi (1-α) ise Tip I hataya göre belirlenecek değerdir. Tip II Hata (β) ise gerçekte H0 hipotezi yanlış iken bu hipotezin kabul edilme olasılığıdır ve bu değer en fazla 0,20 olarak alınır. Testin Gücü (1-β) ise Tip II Hata ile belirlenecek bir değer olarak karşımıza çıkmaktadır ve en az %80 olarak alınmalıdır. %80 test gücü alınarak belirlenen örnek sayısı minimum örnek sayısıdır. Çalışma sonunda örnek sayısında kayıplar söz konusu ise (cevaplayıcının anketi doldurmayı kabul etmemesi, materyalin kırılması, hastanın tedaviyi reddetmesi gibi) örnek sayısının %10 fazlası ile çalışma başlatılmalıdır."
      },
      {
        "type": "h2",
        "text": "Güç Analizi (Power analizi) İçin Paket Programlar"
      },
      {
        "type": "p",
        "text": "Güç analizi için pek çok paket program mevcuttur. Bunların en başında kuşkusuz ücretsiz ve kolay kullanımından dolayı G*Power programı gelmektedir. G*Power programında korelasyon ve regresyon analizleri (lineer regresyon, lojistik regresyon, Pearson korelasyonu, point biserial, tetrachoric, poisson regresyon vb), ortalamalar (t testi, ANOVA, MANOVA, ANCOVA, wilcoxon vb), oran testleri (tek oran testi, iki oran testi, McNemar, Fisher’s exact, z testi vb) gibi testleri barındırmaktadır. Minitab programı ile de güç analizi yapılabilmektedir. Benzer şekilde GraphPad, Medcalc, Jamovi gibi paket programlar ile de güç analizi yapılabilmektedir. Ama güç analizi için eğer bir amiralden bahsedecek olursak o da kuşkusuz PASS programı olacaktır. Literatür taraması ya da pilot çalışma sonucu elde edilen tanımlayıcı bilgileri kullanarak güç analizi yaptırmak için bizlere [ulaşabilirsiniz](/giris?mod=kayit&talep=power-analysis)."
      },
      {
        "type": "h2",
        "text": "Güç Analizi Sonuçlarının Raporlanması"
      },
      {
        "type": "p",
        "text": "Güç analizi sonuçlarının raporlanması son derece kritik bir süreçtir. Aşağıda yer alan bilgilerin tamamı güç analizi raporunda yer almalıdır:"
      },
      {
        "type": "ol",
        "items": [
          "Literatür taraması ya da pilot çalışma sonucu elde edilen tanımlayıcı istatistikler ya da test istatistikleri",
          "Tip I hata (α)",
          "Tip II hata (β)",
          "Testin gücü (1-β)",
          "Güç analizinin hangi teste göre yapıldığı"
        ]
      },
      {
        "type": "p",
        "text": "Tip I hata genellikle çalışmalarda 0,05 olarak alınmaktadır. Bu hata araştırmacı tarafından çalışmanın başında belirlenmelidir. Testin gücü (1-β) çalışmalarda genellikle %95 olarak alınmaktadır. Testin gücünün minimum olarak %80 alınması gerekmektedir. %80 test gücü ile belirlenen örnek sayılarında vaka kaybı söz konusu olmamalıdır. Post hoc güç analizinde eğer vaka kayıplarınız varsa testin gücü %80’in altına düşecektir. Bu tür durumlarda vaka kaybı oranı (**dropout**) dikkate alınarak örnek sayısı belirlenmelidir. Çalışmadan çalışmaya farklılık göstermekle beraber vaka kaybı oranı %20 alınmaktadır. G*Power, PASS gibi programlarda analiz sonuçları bir protokol olarak sunulmaktadır. Sizlerin de bu protokolde yazan ifadeleri bilimsel metne çevirmelisiniz. G*Power programında elde edilen protokollerin tezlerin son sayfalarında ek olarak eklenmesi uygun olacaktır."
      },
      {
        "type": "h3",
        "text": "Örnek Etik Kurul Güç Analizi Raporu (Tez ve Türkçe Yayın İçin):"
      },
      {
        "type": "p",
        "text": "G*Power programı kullanılarak %95 güven (1-α), %95 test gücü (1-β) ve d=0.5 etki büyüklüğü tek kuyruklu bağımsız örnekler t testi (independent samples t test) analizine göre her bir grupta alınması gereken örnek sayısı 88 olarak belirlenmiştir [1]."
      },
      {
        "type": "p",
        "text": "[1] Referans"
      },
      {
        "type": "h3",
        "text": "Örnek Etik Kurul Güç Analizi Raporu (Yabancı Dil Yayın İçin):"
      },
      {
        "type": "p",
        "text": "The study population was determined as 190 with G*Power program by taking impact size 0.362, α=0.05, power (1-β) =0.80 at a confidence level of 95% and a substitute group composing of 10 individuals was added [1]."
      },
      {
        "type": "p",
        "text": "[1] Referans"
      },
      {
        "type": "refs",
        "items": [
          "[1] Hobson, R. S., Ledvinka, J., & Meechan, J. G. (2001). The effect of moisture and blood contamination on bond strength of a new orthodontic bonding material. _American Journal of Orthodontics and Dentofacial Orthopedics_, _120_(1), 54-57.",
          "[2] Akın, S., Gündoğan, K., Coşkun, R., Yüksel, R. C., Topaloğlu, U. S., Öztürk, F., … & Sungur, M. (2014). Yoğun Bakımda Yaşlı Hasta Mortalitesi: Yaş Risk Faktörü Mü?. _Turkish Journal of Medical & Surgical Intensive Care Medicine/Dahili ve Cerrahi Bilimler Yogun Bakim Dergisi_, _5_(2).",
          "[3] Tarhan, A., Karaman, M. A., & Nalbant, A. (2020). The effect of counseling on anxiety level from the perspective of ecological systems theory: A quasi-experimental pre-test-post-test control group study. _International Journal of Psychology and Educational Studies_, _7_(3), 58-69.",
          "[4] Whitehead, A. L., Julious, S. A., Cooper, C. L., & Campbell, M. J. (2016). Estimating the sample size for a pilot randomised trial to minimise the overall trial sample size for the external pilot and main trial for a continuous outcome variable. _Statistical methods in medical research_, _25_(3), 1057-1073."
        ]
      }
    ]
  },
  {
    "slug": "gecerlilik-ve-guvenilirlik-analizi-nedir",
    "title": "Geçerlilik ve Güvenilirlik Analizi",
    "date": "2021-05-06",
    "category": "İstatistiksel analiz",
    "cover": "table",
    "summary": "Anket yöntemi akademik hayat başta olmak üzere pek çok alanda yaygın olarak kullanılmaktadır. Son yıllarda özellikle de pandemi dönemiyle birlikte anketler online olarak yapılmaya başlanmıştır.",
    "readingMinutes": 2,
    "tags": [
      "Analiz",
      "Geçerlilik",
      "Güvenilirlik"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "Anket yöntemi akademik hayat başta olmak üzere pek çok alanda yaygın olarak kullanılmaktadır. Son yıllarda özellikle de pandemi dönemiyle birlikte anketler online olarak yapılmaya başlanmıştır. Online anket uygulamalarının yanında yüz yüze görüşme teknikleri, bilgisayar destekli kişisel görüşme tekniği (CAPI), bilgisayar destekli telefonla görüşme tekniği (CATI), gizli müşteri ya da gölge müşteri çalışmaları, odak görüşme teknikleri gibi farklı teknikler ile yürütülmektedir."
      },
      {
        "type": "quote",
        "text": "Güvenilirlik, geçerlik için bir ön koşuldur."
      },
      {
        "type": "p",
        "text": "Araştırmacılar çalışmalarında daha önceden geliştirilmiş olan hazır ölçekleri kullanma eğilimindedirler. Sayıları azımsanmayacak düzeyde kendi ölçeğini geliştiren araştırmacılar da literatüre ciddi katkıda bulunmaktadırlar. Hazır ölçek kullanan araştırmacıların sıklıkla başvurdukları kaynak Türkiye Ölçme Araçları Dizinidir (TOAD)."
      },
      {
        "type": "p",
        "text": "Güvenilirlik, geçerlik için bir ön koşuldur. Bir ölçme aracının güvenilir olması her zaman geçerli olduğu anlamına gelmez. Geçerlilik, güvenirliği kapsayan bir kavramdır. Geçerlilik ise ölçmek istenen, amaçlanan şeyin gerçekten ölçülüp ölçülmediği ile ilgilidir yani kesinlik (accuracy) ölçüsüdür."
      },
      {
        "type": "p",
        "text": "Bu kavramları daha iyi anlayabilmek için doğrudan (izomor) ve dolaylı (homomorf) ölçme kavramlarını bilmek gerekmektedir. Doğrudan ölçümlerde “ölçülen özellikle ölçme aracının niteliği aynıdır”."
      },
      {
        "type": "p",
        "text": "Metre ile boyun ölçülmesi, eşit kollu terazi ile kilonun ölçümlesi doğrudan ölçmeye örnek olarak verilebilir. Dolaylı ölçümde ise “ölçülen özellikle ölçme aracının niteliğinin farklı olmasıdır”. İşte burada elde edilen ölçümlerde ölçülemeyen yani gizil (latent) bir yapı ortaya çıkmaktadır."
      },
      {
        "type": "p",
        "text": "Geçerlilik ile güvenilirlik arasındaki gerçek fark bir tanım meselesidir. Güvenilirlik yapılan ölçümün kararlılığını (consistency) veya daha basit olarak aynı şartlarda, aynı nesneler, değişik zamanlarda veya kişilerce ölçüldüğünde benzer sonuçların bulunması hadisesidir. Geçerlilik ise ölçmek istenen, amaçlanan şeyin gerçekten ölçülüp ölçülmediği ile ilgilidir yani kesinlik (accuracy) ölçüsüdür."
      },
      {
        "type": "p",
        "text": "IBM SPSS, Minitab, R Project gibi veri analizi çözümlemeleri ile iç tutarlılık için güvenirliği ölçme adına kullanılan teknikler;"
      },
      {
        "type": "ul",
        "items": [
          "Cronbach Alfa katsayısı (Alpha),",
          "İkiye Bölme (Split-half),",
          "Kuder-Richardson 20 (KR-20),",
          "Guttman,",
          "Paralel ve Katı paralel ( Parallel, Strict Parallel),",
          "Teta ve Omega Güvenirlik Katsayıları teknikler olarak karşımıza çıkmaktadır."
        ]
      },
      {
        "type": "p",
        "text": "Geçerlik için; Kapsam Geçerliği (Content Validity), Ölçüt Geçerliği (Criterion validity), Yapı Geçerliği (Construct Validity), Kriter Geçerliği (Criterion Validity), Uyum Geçerliği (Concurrent Validity), Görünüş Geçerliği (Face Validity) gibi teknikler kullanılmaktadır."
      },
      {
        "type": "p",
        "text": "Tez ve makale aşamasındaki bilimsel çalışmalarınızda yer alan anket uygulamaları ve ölçek geliştirme süreçlerinizde profesyonel destek ile yanınızdayız. Veri setinize uygun modern istatistik tekniklerinin tamamını inceliyoruz. İncelemelerimiz sonucunda analiz sürecinizi eksiksiz bir şekilde tamamlayıp yayınınız yayınımızdır ilkesi ile tüm süreçlerinizde profesyonel desteğimiz ile yanınızda yer alıyoruz."
      }
    ]
  },
  {
    "slug": "istatistiksel-veri-analizi-nedir",
    "title": "İstatistiksel Veri Analizi",
    "date": "2021-05-06",
    "category": "İstatistiksel analiz",
    "cover": "report",
    "summary": "Makale ve tez yazım sürecinde araştırmacıların en çok ihtiyaç duyduğu hizmet istatistiksel veri analizi danışmanlık hizmetidir.",
    "readingMinutes": 2,
    "tags": [],
    "blocks": [
      {
        "type": "p",
        "text": "Makale ve tez yazım sürecinde araştırmacıların en çok ihtiyaç duyduğu hizmet istatistiksel veri analizi danışmanlık hizmetidir. İstatistiksel veri analizi hizmetimiz 3 kategoriden oluşmaktadır."
      },
      {
        "type": "h2",
        "text": "1. Planlama Süreci Danışmanlık Hizmeti"
      },
      {
        "type": "p",
        "text": "Bilimsel çalışmalarınızın planlama aşamasında eistatistik ekibi olarak sizlerin yanında yer alarak tüm süreçleri birlikte yönetmekteyiz. Araştırma sorularının ve hipotezlerinin oluşturulması sürecinde, güç analizi (power analizi) ile örnek genişliğinin belirlenmesinde, etik kurul raporlarının oluşturulmasında, veri toplama, veri girişi ve veri analizi süreçlerinde sizlere profesyonel hizmet sunmaktayız."
      },
      {
        "type": "p",
        "text": "Planlama süreci araştırmacıların en çok yardıma ihtiyaç duyduğu süreçlerin başında gelmektedir. Örnek genişliği belirleme, belirlenen örnek genişliğine göre gruplarda yer alacak olan deneklerin rastgele gruplara atanması (randomizasyon teknikleri) sürecinde sizlere çözüm ortağı olarak hizmet vermekteyiz."
      },
      {
        "type": "p",
        "text": "Veri toplama formları ve anketlerin tasarımı (survey monkey, Google form vb) ile veri giriş şablonlarının [IBM SPSS(.sav), Minitab (.mwx), Excel (.xlsx) vb] oluşturulması süreçlerinizi yürütmekteyiz. Veri analizi sürecinin en önemli ayağı olan verilerin toplanması ve veri girişlerinin yapılması ne kadar kusursuz ise analiz süreci de o oranda kusursuz gerçekleşecektir. Unutmayalım ki veri girişi çöp ise çıktı da çöp olacaktır!"
      },
      {
        "type": "h2",
        "text": "2. Veri Analizi Süreci Danışmanlık Hizmeti"
      },
      {
        "type": "p",
        "text": "Veri toplama ve veri girişi sürecinden sonra en önemli adım hipotezlerin test edilmesidir. Veri analizi sürecinde kullanılacak istatistiksel yönteme ait tüm varsayımlar (normallik testi, varyansların homojenliği, çoklu bağlantı problemi gibi) büyük bir titizlik ile incelenir. İncelenen varsayımların ardından parametrik yöntemler (ANOVA, bağımsız örnekler t testi, eşli örnekler t testi, Univariate, Multivariate gibi) ile parametrik olmayan yöntemler (Mann Whitney U testi, Runs testi, Wilcoxon testi, Kruskal Wallis testi, Friedman testi gibi) büyük bir titizlik ile uygulanır."
      },
      {
        "type": "p",
        "text": "Veri analizi süreci içerisinde en sık karşılaşılan hatalardan biri de araştırmacı tarafından gerçekleştirilen literatür taraması sonucunda literatürde yer alan benzer çalışmalardaki istatistiksel analiz yöntemlerinin kendi veri setine uygulanmasıdır. Bu süreç içerisinde bizler sizlerin verilerine en uygun istatistiksel yöntemi seçip kusursuzca uygulamaktayız. Literatürde uygulanan ve üzülerek belirtmeliyiz ki hatalı istatistiksel teknikleri uygulamanızın önüne geçerek yayınınızın istatistiksel yöntem kısmının hakem sürecinden kusursuzca geçmesini sağlıyoruz."
      },
      {
        "type": "p",
        "text": "Veri analizi sürecinde sizlerin isteklerinin yanında 15 yıllık tecrübemiz ile isteklerinize ilave olarak başka hangi testlerin yapılacağı noktasında da sizlere danışmanlık hizmeti vermekteyiz."
      },
      {
        "type": "h2",
        "text": "3. Raporlama ve Veri Görselleştirme Danışmanlık Hizmeti"
      },
      {
        "type": "p",
        "text": "Veri analizi sürecinden sonra en önemli adım raporlamadır. Veri analizi sonuçlarının (IBM SPSS, Minitab, R Project, IBM SPSS AMOS, LISREL, GPower vb) tez formatı ve makale formatına uygun olarak hazırlıyoruz. Uluslararası akademik camia tarafından kabul görmüş ileri düzey raporlama teknikleri ile sunmuş olduğumuz bu danışmanlık hizmeti içerisinde veri görselleştirme de önemli bir yer tutmaktadır."
      },
      {
        "type": "p",
        "text": "Veri analizi sürecinde en önemli noktalardan biri de kuşkusuz veri görselleştirme sürecidir. Verileriniz makale ve tez formatlarına göre sizlerden gelecek olan dergi adı ve enstitü bilgisine göre formata uygun olarak hazırlanmaktadır. Hazırlanan grafikler dergilerin istediği formatta (EPS, TIFF, JPG, PNG) ve yüksek çözünürlükte sunulmaktadır. Veri görselleştirme süreçlerinde modern grafik çizim araçları kullanılmaktadır. Minitab, IBM SPSS, Swiff Chart, R Project, GapMinder, infografik görselleştirme vb. araçlar kullanılmaktadır."
      },
      {
        "type": "p",
        "text": "Veri analizi süreci tamamlandıktan sonra her bir çalışmanıza ait bir ek analiz talep hakkınız olmaktadır. Veri analizi sürecinde kullandığımız lisanslı programlarımız IBM SPSS, Minitab, LISREL programları ile sizlere profesyonel hizmet sunmaktayız."
      },
      {
        "type": "quote",
        "text": "Tez ve makaleniz yayınlanana kadar tezimiz ve makalemizdir."
      }
    ]
  }
];

export const getBlogPost = (slug: string) => blogPosts.find((post) => post.slug === slug);

export const formatBlogDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
