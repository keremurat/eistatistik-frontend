// Demo eğitim verisi (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/education.md).
import type { CatalogCourse, CourseDetail, Enrollment, Money, ThreadItem } from "../education";
import type { ArchivedPurchase, CoursePurchase, CoursePurchaseDetail, CourseRequest, StaffCatalogCourse } from "../coursePurchases";

const tl = (amount: number): Money => ({ amount: amount.toFixed(2), currency: "TRY" });
/** Bugünün (İstanbul) belirli saati — demo yazışmalarının "Bugün" grubunda görünmesi için. */
const todayAt = (time: string) => `${new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" })}T${time}:00+03:00`;

/** Prototipteki istemci tarafı indirim kodu (gerçekte sunucu doğrular). */
export const DEMO_DISCOUNT = { code: "EISTATISTIK10", rate: 0.1 };

/* ── Katalog ─────────────────────────────────────────────────────────────── */

export const demoCatalogCourses: CatalogCourse[] = [
  { id: 1, slug: "5li-bir-arada", title: "5’i Bir Arada", description: "Temel veri analizinden meta analize uzanan kapsamlı eğitim paketi.", format: "self_paced", level: "Başlangıç–İleri", tone: "blue", accessLabel: "12 ay", moduleLabel: "5 modül", durationLabel: "41 saat", viewerState: "payment", price: tl(9000) },
  { id: 2, slug: "istatistigin-her-seyi", title: "İstatistiğin Her Şeyi", description: "Araştırma tasarımından raporlamaya kadar bütünlüklü istatistik programı.", format: "self_paced", level: "Tüm seviyeler", tone: "navy", accessLabel: "36 ay", moduleLabel: "14 modül", durationLabel: "68 saat", viewerState: "available", price: tl(15000) },
  { id: 3, slug: "makale-destek", title: "Makale Destek", description: "Makalenizi yöntem, analiz ve raporlama adımlarında uzmanla geliştirin.", format: "self_paced", level: "Araştırmacılar", tone: "sand", accessLabel: "36 ay", moduleLabel: "6 görüşme", durationLabel: "Doküman destekli", viewerState: "owned", price: tl(10000) },
  { id: 4, slug: "temel-duzey-veri-analizi", title: "Temel Düzey Veri Analizi", description: "SPSS ile veri hazırlama, betimsel istatistik ve temel testler.", format: "self_paced", level: "Başlangıç", tone: "green", accessLabel: "12 ay", moduleLabel: "8 modül", durationLabel: "16 saat", viewerState: "available", price: tl(4000) },
  { id: 5, slug: "ileri-duzey-veri-analizi", title: "İleri Düzey Veri Analizi", description: "Regresyon, çok değişkenli analiz ve ileri modelleme teknikleri.", format: "self_paced", level: "İleri", tone: "purple", accessLabel: "12 ay", moduleLabel: "9 modül", durationLabel: "19 saat", viewerState: "available", price: tl(4000) },
  { id: 6, slug: "olcek-gelistirme-ve-yem", title: "Ölçek Geliştirme ve YEM", description: "Ölçek geliştirme, doğrulayıcı faktör analizi ve yapısal eşitlik.", format: "self_paced", level: "Orta–İleri", tone: "orange", accessLabel: "12 ay", moduleLabel: "7 modül", durationLabel: "15 saat", viewerState: "available", price: tl(4000) },
];

export const demoCourseDetails: CourseDetail[] = [{
  ...demoCatalogCourses[0],
  cover: { value: "5", caption: "eğitim bir arada" },
  description: "Temel veri analizinden meta analize kadar araştırmanızda ihtiyaç duyacağınız beş kapsamlı program.",
  lessonCount: 45,
  videoHours: 41,
  moduleCount: 5,
  certificate: "Katılım sertifikası",
  overview: {
    headline: "Araştırmanızın her aşaması için tek program",
    body: "Beş eğitimi tek bir öğrenme yolunda birleştiren bu paket; veri hazırlama, temel ve ileri analizler, ölçek geliştirme, güç analizi ve meta analiz konularını uygulamalı olarak ele alır.",
    audience: ["Lisansüstü tez hazırlayan araştırmacılar", "Makale analizlerini kendisi yürütmek isteyen akademisyenler", "İstatistik bilgisini sistemli biçimde geliştirmek isteyenler"],
  },
  modules: [
    { position: 1, title: "Temel düzey veri analizi", lessonCount: 8, hours: 7 },
    { position: 2, title: "İleri düzey veri analizi", lessonCount: 10, hours: 9 },
    { position: 3, title: "Ölçek geliştirme ve yapısal eşitlik modellemesi", lessonCount: 9, hours: 8 },
    { position: 4, title: "G*Power ile güç analizi", lessonCount: 6, hours: 5 },
    { position: 5, title: "Meta analiz eğitimi", lessonCount: 12, hours: 12 },
  ],
  enrollment: { code: "TR260723010", status: "payment_pending", statusLabel: "Ödeme bekleniyor", accessNote: "Ödeme onayından sonra başlar" },
}];

/* ── Kayıtlarım (müşteri: Kerem Murat) ───────────────────────────────────── */

export const demoMyEnrollments: Enrollment[] = [
  { code: "TR260612004", position: 1, course: { slug: "spss-uygulamali-veri-analizi", title: "SPSS ile uygulamalı veri analizi", kindLabel: "Kendi hızında", tone: "blue", coverLines: ["VERİ", "ANALİZİ"], summary: "12 modül · 18 saat · 12 ay erişim" }, progress: { percent: 64, completedLessons: 8, totalLessons: 12 }, progressLabel: "8 / 12 ders tamamlandı", actionLabel: "Devam et", nextLesson: { id: 9, title: "Çoklu regresyon ve model kontrolü" }, lastStudiedAt: todayAt("10:24") },
  { code: "TR260701002", position: 2, course: { slug: "makale-destek", title: "Akademik makale destek programı", kindLabel: "Mentörlük paketi", tone: "sand", coverLines: ["MAKALE", "DESTEK"], summary: "6 görüşme · Dokümanlar · 36 ay erişim" }, progress: { percent: 15, completedLessons: 0, totalLessons: 6 }, progressLabel: "Başlangıç görüşmesi planlanıyor", actionLabel: "Programı görüntüle", nextLesson: null, lastStudiedAt: null },
];

export const demoEnrollmentThreads: Record<string, ThreadItem[]> = {
  TR260723010: [
    { id: 2, kind: "message", author: { name: "Naci Yılmaz", initials: "NY", side: "staff" }, body: "Merhaba Kerem Bey, eğitiminizle ilgili tüm sorularınızı bu alan üzerinden bize iletebilirsiniz.", sentAt: todayAt("09:21") },
    { id: 1, kind: "event", title: "Eğitim kaydı oluşturuldu", occurredAt: "2026-07-23T23:09:00+03:00", details: [{ label: "Eğitim", value: "5’i Bir Arada" }, { label: "Durum", value: "Ödeme bekleniyor" }, { label: "Erişim süresi", value: "12 ay" }] },
  ],
};

/* ── Personel: satın alınan eğitimler ────────────────────────────────────── */

const course = (id: number, title: string) => ({ id, title, formatLabel: "Kendi hızında eğitim" });
const student = (id: number, name: string, email: string) => ({ id, name, email });

export const demoPurchases: CoursePurchase[] = [
  { code: "TR260731004", student: student(101, "Bora Rona", "beyza.can@example.com"), course: course(23, "Modül 6. Meta Analizi Eğitimi"), registeredAt: "2026-07-31T12:36:00+03:00", draft: false, status: "pending", price: tl(4000), accessLabel: "12 ay" },
  { code: "TR260730009", student: student(102, "Arda Akın", "ahmet.yalniz@example.com"), course: course(2, "İstatistiğin Her Şeyi"), registeredAt: "2026-07-30T23:18:00+03:00", draft: false, status: "active", price: tl(15000), accessLabel: "36 ay" },
  { code: "TR260730002", student: student(103, "Mert Nalbant", "ezgi.sonkaya@example.com"), course: course(3, "Makale Destek"), registeredAt: "2026-07-30T11:25:00+03:00", draft: false, status: "pending", price: tl(10000), accessLabel: "36 ay" },
  { code: "TR260723004", student: student(104, "Mert Hızır", "mustafa.cobaner@example.com"), course: course(2, "İstatistiğin Her Şeyi"), registeredAt: "2026-07-23T10:09:00+03:00", draft: false, status: "pending", price: tl(15000), accessLabel: "36 ay" },
  { code: "TR260716007", student: student(105, "Oğuz Karaca", "gizem.aydin@example.com"), course: course(15, "Bibliyometrik Veri Analizi"), registeredAt: "2026-07-16T12:26:00+03:00", draft: false, status: "cancelled", price: tl(4000), accessLabel: "12 ay" },
  { code: "TR260712003", student: student(106, "İpek Nalbant", "suheda.cifci@example.com"), course: course(2, "İstatistiğin Her Şeyi"), registeredAt: "2026-07-12T09:52:00+03:00", draft: false, status: "cancelled", price: tl(15000), accessLabel: "36 ay" },
  { code: "TR260706003", student: student(107, "Ela Erol", "nilufer.yanik@example.com"), course: course(15, "Bibliyometrik Veri Analizi"), registeredAt: "2026-07-06T01:00:00+03:00", draft: false, status: "cancelled", price: tl(4000), accessLabel: "12 ay" },
  { code: "TR260703006", student: student(108, "Yasin Yıldırım", "yasin.yildirim@example.com"), course: course(25, "Oryantasyon Eğitimi 2026"), registeredAt: "2026-07-03T13:13:00+03:00", draft: false, status: "active", price: tl(0), accessLabel: "Süresiz" },
  { code: "TR260702013", student: student(109, "Nazlı Cebeci", "busra.zeybek@example.com"), course: course(2, "İstatistiğin Her Şeyi"), registeredAt: "2026-07-02T16:50:00+03:00", draft: false, status: "cancelled", price: tl(15000), accessLabel: "36 ay" },
  { code: "TR260702003", student: student(110, "Sena Yalçın", "betul.ozer@example.com"), course: course(1, "5’i Bir Arada"), registeredAt: "2026-07-02T09:21:00+03:00", draft: false, status: "active", price: tl(9000), accessLabel: "12 ay" },
];

/** Listede görünmeyen ama detayı açılabilen kayıtlar: personel kataloğundan açılan taslaklar ve arşiv kayıtları. */
const draft = (code: string, courseId: number, title: string, price: number, access: string): CoursePurchase => ({ code, student: null, course: course(courseId, title), registeredAt: "2026-08-04T00:00:00+03:00", draft: true, status: "pending", price: tl(price), accessLabel: access });
const archived = (code: string, name: string, email: string, title: string, at: string, price: number, status: "active" | "cancelled"): CoursePurchase => ({ code, student: student(200, name, email), course: course(0, title), registeredAt: at, draft: false, status, price: tl(price), accessLabel: "Sona erdi" });

const detailOnly: CoursePurchase[] = [
  draft("TR260802001", 1, "5’i Bir Arada", 9000, "12 ay"),
  draft("TR260802002", 2, "İstatistiğin Her Şeyi", 15000, "36 ay"),
  draft("TR260802003", 3, "Makale Destek", 10000, "36 ay"),
  draft("TR260802004", 4, "Temel Düzey Veri Analizi", 4000, "12 ay"),
  draft("TR260802005", 5, "İleri Düzey Veri Analizi", 4000, "12 ay"),
  draft("TR260802006", 6, "Ölçek Geliştirme ve YEM", 4000, "12 ay"),
  archived("TR180914002", "Irmak Coşkun", "cagri.g@example.com", "Modül 1", "2018-09-14T11:14:00+03:00", 550, "cancelled"),
  archived("TR180626001", "Bora Fırat", "figen.c@example.com", "Modül 2", "2018-06-26T09:37:00+03:00", 500, "cancelled"),
  archived("TR170623003", "Melis Pınar", "asli.k@example.com", "Modül 1", "2017-06-23T17:04:00+03:00", 500, "active"),
  archived("TR181221009", "Oğuz Bilgin", "melek.e@example.com", "Modül 2", "2018-12-21T19:14:00+03:00", 650, "cancelled"),
  archived("TR180504005", "Gaye Pınar", "dogan.k@example.com", "Modül 1", "2018-05-04T20:57:00+03:00", 500, "cancelled"),
  archived("TR180626005", "Tolga Oral", "elcin.i@example.com", "Modül 5", "2018-06-26T17:07:00+03:00", 600, "cancelled"),
  archived("TR180506001", "Hande Aydemir", "fatih.y@example.com", "Modül 1", "2018-05-06T21:23:00+03:00", 1000, "cancelled"),
  archived("TR180629001", "Zeren Ünal", "guven.s@example.com", "Modül 2", "2018-06-29T11:57:00+03:00", 500, "cancelled"),
  archived("TR180629002", "Sinan Uysal", "ozge.o@example.com", "Modül 2", "2018-06-29T11:57:00+03:00", 500, "active"),
  archived("TR180831021", "Efe Saygın", "ozgur.c@example.com", "Modül 1", "2018-08-31T14:47:00+03:00", 700, "cancelled"),
];

const statusLabel = { pending: "Ödeme bekliyor", active: "Erişim aktif", cancelled: "İptal edildi" } as const;

const findPurchase = (code: string) => demoPurchases.find(item => item.code === code) ?? detailOnly.find(item => item.code === code) ?? demoPurchases[0];

export function demoPurchaseDetail(code: string): CoursePurchaseDetail {
  const base = findPurchase(code);
  return {
    ...base,
    code,
    certificateNote: "Eğitim tamamlandığında verilecek",
    modules: ["Meta analize giriş ve araştırma sorusu", "Etki büyüklüğü hesaplama", "Heterojenlik ve model seçimi", "Yayın yanlılığı", "Sonuçların raporlanması"].map((title, index) => ({ position: index + 1, title, lessonCount: index + 5 })),
    payment: { method: null, discount: tl(0), discountNote: "Tanımlı indirim kodu yok" },
    contents: [
      { id: 1, title: "Meta Analizi Eğitim Dokümanları", kind: "document", count: 6 },
      { id: 2, title: "Temel kavramlar ve veri hazırlığı", kind: "video", count: 3, durationMinutes: 47 },
      { id: 3, title: "Etki büyüklüklerinin hesaplanması", kind: "video", count: 4, durationMinutes: 59 },
      { id: 4, title: "CMA uygulamaları ve raporlama", kind: "video", count: 5, durationMinutes: 71 },
    ],
    invoice: null,
    tasks: [
      { id: 1, title: "Ödeme hatırlatması gönder", assignee: "eistatistik Analizör", dueAt: "2026-08-01T18:00:00+03:00", done: true },
      { id: 2, title: "Erişim tanımını kontrol et", note: "Ödeme onayından sonra", done: false },
    ],
    activity: [
      { id: 1, title: "Eğitim kaydı oluşturuldu", occurredAt: base.registeredAt },
      { id: 2, title: "Ücret tanımlandı", occurredAt: "2026-07-31T12:41:00+03:00" },
      { id: 3, title: "Ödeme hatırlatması gönderildi", occurredAt: "2026-08-01T18:00:00+03:00" },
    ],
    products: [],
  };
}

export function demoPurchaseThread(code: string): ThreadItem[] {
  const base = findPurchase(code);
  const name = base.student?.name ?? "Yeni kursiyer seçilecek";
  return [
    { id: 3, kind: "message", author: { name, initials: name.slice(0, 2).toLocaleUpperCase("tr"), side: "customer" }, body: "Merhaba, ödeme süreciyle ilgili bilgi rica ediyorum.", sentAt: todayAt("10:24") },
    { id: 2, kind: "message", author: { name: "Naci Yılmaz", initials: "NY", side: "staff" }, body: "Merhaba, ödeme adımlarıyla ilgili bilgilendirme kursiyere iletildi.", sentAt: todayAt("10:31") },
    { id: 1, kind: "event", title: "Eğitim kaydı oluşturuldu", occurredAt: base.registeredAt, details: [{ label: "Eğitim", value: base.course.title }, { label: "Durum", value: statusLabel[base.status] }, { label: "Erişim süresi", value: base.accessLabel }] },
  ];
}

/** Personelin yeni kayıt kataloğu: müşteri kataloğu + açılacak taslak kaydın kodu. */
export const demoStaffCatalog: StaffCatalogCourse[] = demoCatalogCourses.map((item, index) => ({ ...item, draftPurchaseCode: `TR26080200${index + 1}` }));

/* ── Arşiv ───────────────────────────────────────────────────────────────── */

const arch = (code: string, name: string, email: string, title: string, at: string, starts: string, ends: string, status: ArchivedPurchase["status"], price: number): ArchivedPurchase =>
  ({ code, student: student(200, name, email), course: course(0, title), registeredAt: at, accessStartsOn: starts, accessEndsOn: ends, status, price: tl(price) });

export const demoArchivedPurchases: ArchivedPurchase[] = [
  arch("TR180914002", "Irmak Coşkun", "cagri.g@example.com", "Modül 1", "2018-09-14T11:14:00+03:00", "2016-01-01", "2022-01-14", "cancelled", 550),
  arch("TR180626001", "Bora Fırat", "figen.c@example.com", "Modül 2", "2018-06-26T09:37:00+03:00", "2016-01-01", "2022-02-14", "cancelled", 500),
  arch("TR170623003", "Melis Pınar", "asli.k@example.com", "Modül 1", "2017-06-23T17:04:00+03:00", "2016-01-01", "2022-01-14", "completed", 500),
  arch("TR181221009", "Oğuz Bilgin", "melek.e@example.com", "Modül 2", "2018-12-21T19:14:00+03:00", "2016-01-01", "2022-01-14", "cancelled", 650),
  arch("TR180504005", "Gaye Pınar", "dogan.k@example.com", "Modül 1", "2018-05-04T20:57:00+03:00", "2016-01-01", "2022-01-14", "cancelled", 500),
  arch("TR180626005", "Tolga Oral", "elcin.i@example.com", "Modül 5", "2018-06-26T17:07:00+03:00", "2022-02-21", "2022-08-21", "expired", 600),
  arch("TR180506001", "Hande Aydemir", "fatih.y@example.com", "Modül 1", "2018-05-06T21:23:00+03:00", "2016-01-01", "2022-01-14", "expired", 1000),
  arch("TR180629001", "Zeren Ünal", "guven.s@example.com", "Modül 2", "2018-06-29T11:57:00+03:00", "2016-01-01", "2022-02-14", "cancelled", 500),
  arch("TR180629002", "Sinan Uysal", "ozge.o@example.com", "Modül 2", "2018-06-29T11:57:00+03:00", "2016-01-01", "2022-02-14", "completed", 500),
  arch("TR180831021", "Efe Saygın", "ozgur.c@example.com", "Modül 1", "2018-08-31T14:47:00+03:00", "2016-01-01", "2022-01-14", "expired", 700),
];

/* ── Eğitim istekleri ────────────────────────────────────────────────────── */

const requester = (id: number, name: string, email: string) => ({ id, name, email });
const aylin = requester(311, "Aylin Yeşilgöz", "aylin.yesilgoz@example.com");

export const demoCourseRequests: CourseRequest[] = [
  { id: 13, user: requester(313, "Gül Dural", "gul.dural@example.com"), ownedCourses: [], body: "R programlama ile ileri istatistik ve veri görselleştirme eğitimi talep ediyorum.", createdAt: "2022-09-07T13:02:00+03:00", status: "new" },
  { id: 12, user: requester(312, "Ülkü Saygılı", "ulku.saygili@example.com"), ownedCourses: ["Modül 1"], body: "Temel eğitimin devamı olarak çok değişkenli analiz eğitimi eklenebilir mi?", createdAt: "2022-09-07T10:20:00+03:00", status: "reviewing" },
  { id: 11, user: aylin, ownedCourses: ["Modül 6"], body: "Meta analiz eğitimi için uygulamalı ileri düzey yeni bir modül istiyorum.", createdAt: "2022-09-06T22:03:00+03:00", status: "new" },
  { id: 10, user: aylin, ownedCourses: ["Modül 5"], body: "Bibliyometrik veri analizi ve VOSviewer uygulamaları eğitimi talep ediyorum.", createdAt: "2022-09-06T22:03:00+03:00", status: "reviewing" },
  { id: 9, user: aylin, ownedCourses: ["Modül 4"], body: "G*Power içerisinde tekrarlı ölçümler için örnek uygulamalar eklenmesini istiyorum.", createdAt: "2022-09-06T22:03:00+03:00", status: "completed" },
  { id: 8, user: aylin, ownedCourses: ["Modül 3"], body: "Yapısal eşitlik modellemesinde aracılık ve düzenleyicilik analizi eğitimi.", createdAt: "2022-09-06T22:03:00+03:00", status: "completed" },
  { id: 7, user: aylin, ownedCourses: ["Modül 2"], body: "İleri regresyon varsayımları ve model karşılaştırma uygulamaları eklenebilir.", createdAt: "2022-09-06T22:03:00+03:00", status: "completed" },
];
