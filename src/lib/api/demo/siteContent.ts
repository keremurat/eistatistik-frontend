// Demo site içeriği (backend bağlanınca kullanılmaz): landing hizmetleri, anasayfa ayarları. Rehber adımlarının tohumu
// boştur. Alanlar docs/api/site-content.md ile aynıdır.
import type { HomeSettings, LandingService } from "../siteContent";

export const landingServiceSeed: LandingService[] = [
  {
    id: 1, position: 1,
    title: "İstatistiksel Veri Analizi ve Akademik Danışmanlık",
    slug: "istatistiksel-veri-analizi",
    summary: "Tez, makale ve projeler için SPSS, R ve güncel yazılımlarla akademik standartlarda veri analizi ve danışmanlık.",
    body: "Bilimsel araştırmaların başarısı yalnızca veri toplamakla değil, doğru planlama, doğru analiz ve doğru raporlama süreçlerinin yürütülmesiyle mümkündür.\n\nAraştırmanızın ilk aşamasından yayın sürecine kadar ihtiyaç duyduğunuz tüm istatistiksel destekleri tek çatı altında sunuyoruz.",
    icon: "bar-chart-2",
    videoUrl: "https://www.youtube.com/embed/Oqz",
    seoDescription: "Yüksek lisans, doktora ve uzmanlık tezleri ile akademik makaleler için profesyonel istatistiksel veri analizi, raporlama ve danışmanlık hizmeti.",
    active: true,
  },
  {
    id: 2, position: 2,
    title: "Güç Analizi (Power Analizi) ve Örneklem Büyüklüğü Hesaplama",
    slug: "guc-analizi-power-analizi",
    summary: "Araştırmanızın ihtiyaç duyduğu örneklem büyüklüğünü ve istatistiksel gücü güvenle planlayın.",
    body: "Örneklem büyüklüğü ve istatistiksel güç, araştırma tasarımının en kritik parçalarındandır.",
    icon: "target",
    videoUrl: "https://www.youtube.com/embed/abc",
    seoDescription: "G*Power ile güç analizi ve örneklem büyüklüğü hesaplama; araştırma planlaması için profesyonel danışmanlık.",
    active: true,
  },
  {
    id: 3, position: 3,
    title: "Proforma Fatura ve Akademik Proje Bütçe Teklifi",
    slug: "proforma-fatura",
    summary: "Kurumsal satın alma ve akademik bütçe süreçleri için gerekli proforma belgelerinizi oluşturun.",
    body: "Kurumsal satın alma ve bütçe onay süreçleri için proforma fatura ve bütçe teklifleri hazırlıyoruz.",
    icon: "file-text",
    videoUrl: "https://www.youtube.com/embed/def",
    seoDescription: "Akademik proje bütçe teklifi ve proforma fatura hizmeti.",
    active: true,
  },
  {
    id: 4, position: 4,
    title: "Online İstatistik Danışmanlığı ve Akademik Araştırma Danışmanlığı",
    slug: "online-istatistik-danismanligi",
    summary: "Yöntem, bulgular ve akademik süreç boyunca alanında deneyimli bir uzmanla birebir çalışın.",
    body: "Araştırma yöntemi, bulgular ve yayın süreci boyunca birebir online danışmanlık.",
    icon: "activity",
    videoUrl: "https://www.youtube.com/embed/ghi",
    seoDescription: "Online istatistik ve akademik araştırma danışmanlığı; birebir uzman desteği.",
    active: true,
  },
];

const id = (prefix:string,index:number) => `${prefix}-${index + 1}`;
const faqPairs:Array<[string,string]> = [
  ["İstatistik analizi hizmeti ne kadar sürer?","Analiz süresi veri seti büyüklüğüne ve analiz türüne göre değişir. Standart SPSS veya R analizleri genellikle 1–3 iş günü içinde teslim edilir. Acil siparişlerde 24 saat içinde teslimat seçeneği de mevcuttur."],
  ["Hangi istatistik programlarıyla analiz yapıyorsunuz?","SPSS, R, Python, STATA, AMOS, LISREL ve Minitab başta olmak üzere tüm yaygın istatistik yazılımlarıyla analiz gerçekleştiriyoruz. Danışmanınızın talep ettiği program hangisi olursa olsun destek sağlayabiliriz."],
  ["Tez analizi için hangi dosyaları göndermem gerekir?","Ham veri dosyanızı (Excel, SPSS .sav, CSV vb.), anket formunuzu ve tez konunuzu/araştırma sorularınızı paylaşmanız yeterlidir. Sipariş sonrası sistem üzerinden güvenli biçimde yükleyebilirsiniz."],
  ["Fiyatlandırma nasıl belirleniyor?","Fiyat; analiz türü, değişken sayısı ve teslimat süresine göre otomatik olarak hesaplanır. Sipariş formunu doldurduğunuzda fiyat teklifinizi hesabınızdan takip edebilirsiniz. Gizli ek ücret yoktur."],
  ["Analiz sonuçları nasıl teslim edilir?","Analiz çıktıları, yorumlu rapor ve orijinal program çıktıları (SPSS output, R Markdown vb.) ile birlikte platform üzerinden iletilir. Bulguların tez yazımına aktarılması konusunda da destek sunuyoruz."],
  ["Hangi analiz türlerini yapabiliyorsunuz?","Güvenilirlik ve geçerlilik, faktör analizi, regresyon, ANOVA, MANOVA, kümeleme, SEM/YEM, survival analizi, meta-analiz ve daha pek çok yöntem sunulmaktadır."],
  ["Analizin doğruluğu garanti ediliyor mu?","Evet. Tüm analizler alanında uzman istatistikçiler tarafından gerçekleştirilir ve kalite kontrolden geçirilir. Teslim sonrası makul süre içinde revizyon talep etme hakkınız bulunmaktadır."],
  ["İstatistik eğitimi de veriliyor mu?","Evet. Bireysel ve kurumsal istatistik eğitimleri düzenlenmektedir. SPSS, R, Python ve STATA için temel–orta–ileri düzey canlı eğitimler mevcuttur."],
];
const reviewRows = [
  ["Zeynep K.","Yüksek Lisans Öğrencisi","Hacettepe Üniversitesi","SPSS analizlerimi eksiksiz teslim ettiler. Danışmanım sonuçlardan çok memnun kaldı, kesinlikle tavsiye ederim."],
  ["Mehmet A.","Doktora Adayı","İstanbul Üniversitesi","Regresyon ve faktör analizimi iki günde hallettiler. Açıklamalar çok anlaşılır, tez savunmasında sıkıntı yaşamadım."],
  ["Elif S.","Araştırmacı","Marmara Üniversitesi","Kurumsal eğitim programı harika hazırlanmıştı. Ekibimiz SPSS'e hızlıca adapte oldu; pratik ve kaliteli içerik."],
  ["Burak T.","Lisans Öğrencisi","Ege Üniversitesi","Bitirme projem için anket verilerimi yorumlamam gerekiyordu. Detaylı rapor ve yorumlu çıktılar çok işime yaradı."],
  ["Selin Ö.","Yüksek Lisans Öğrencisi","ODTÜ","SEM analizini başka firmalar yapamadı; eistatistik birkaç günde tamamladı. Fiyat performans açısından benzersiz."],
  ["Ahmet D.","Akademisyen","Ankara Üniversitesi","Makale için meta-analiz yaptırdım. Hakemler metodoloji konusunda hiç soru sormadı, süreç tamamen sorunsuz geçti."],
];

export const homeSettingsSeed: HomeSettings = {
  hero:{ badge:"Türkiye’nin lider analiz platformu",title:"Araştırmanızın her adımında netlik.",description:"Uzman desteği, güvenli dosya paylaşımı ve şeffaf süreç yönetimi tek çalışma alanında.",primaryText:"Analiz talebi oluştur",primaryUrl:"/giris",secondaryText:"Platformu görün",secondaryUrl:"#platform" },
  introVideoUrl:"https://www.youtube.com/watch?v=HN2KNjCArLA",
  process:{ title:"Talebinizden teslimata, görünür bir süreç.",intro:"Her adım kayıt altında; siz her zaman nerede olduğunuzu bilirsiniz.",steps:[
    ["file-plus","Talep et","Size uygun analiz türünü seçip talebinizi ve dosyalarınızı güvenle iletin."],
    ["video","Ön inceleme ve online görüşme","Uzman ekibimiz kapsamı incelesin, ihtiyaçlarınızı görüşmede netleştirsin."],
    ["credit-card","Ücretlendirme ve onay","Hazırlanan teklifi hesabınızdan inceleyip onaylayın."],
    ["bar-chart-2","Analiz süreci ve raporlama","Çalışmanız alanında uzman ekip tarafından yürütülsün ve raporlansın."],
    ["package-check","Teslimat ve sonuçların yorumlanması","Rapor, tablo ve çıktılarınız çalışma alanınıza teslim edilsin."],
    ["life-buoy","Ek analiz ve sürekli destek","Teslim sonrasında ek analiz ve iletişim araçlarından yararlanın."],
  ].map((row,index) => ({ id:id("step",index),icon:row[0],title:row[1],description:row[2],videoUrl:"" }))},
  educations:[
    { id:"education-1",title:"Temel Düzey İstatistiksel Veri Analizi",format:"online",duration:"3 Gün",price:"",level:"Başlangıç",coverUrl:"",description:"İstatistiğe giriş, merkezi eğilim ve dağılım ölçüleri, temel hipotez testleri." },
    { id:"education-2",title:"SPSS ile İstatistiksel Analiz",format:"online",duration:"2 Gün",price:"",level:"Orta",coverUrl:"",description:"SPSS ortamında veri girişi, frekans tabloları, parametrik ve non-parametrik testler." },
  ],
  corporate:{ title:"Kurumsal Eğitim",description:"Kurumunuzun ihtiyaçlarına özel, esnek zamanlı ve yüz yüze / online seçenekleriyle sunulan istatistik eğitimleri.",benefits:"İhtiyaç analizine göre özelleştirilmiş müfredat\nOnline veya yüz yüze esnek seçenekler\nSertifikalı eğitim programları\nKurumsal fatura ve KDV’li ödeme",buttonText:"Teklif alın",email:"info@eistatistik.com" },
  contact:{ email:"info@eistatistik.com",phone:"+90 850 885 12 56",address:"Ondokuz Mayıs Üniversitesi, Teknopark, Kurupelit Yerleşkesi, 55139 Atakum/Samsun",instagram:"https://www.instagram.com/eistatistik/",linkedin:"",x:"https://x.com/naci_murat",facebook:"",googleReview:"" },
  visibility:{ services:true,blog:true,faq:true,reviews:true },
  faqs:faqPairs.map(([question,answer],index) => ({ id:id("faq",index),question,answer })),
  videos:["https://www.youtube.com/watch?v=HN2KNjCArLA"],
  reviews:reviewRows.map(([name,role,institution,quote],index) => ({ id:id("review",index),name,role,institution,quote,rating:"5",avatarUrl:"" })),
};

