// Demo eğitim içerik yönetimi verisi (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır
// (docs/api/education.md › İçerik yönetimi).
import type { AdminCourse, AdminLesson, AdminModule, CourseEnrollee, MentorshipSettings } from "../courseAdmin";

const M15 = "MODÜL 15- Bibliyometrik Veri Analizi Eğitimi";
const M14 = "Modül 14 — Veri Kazıma ve Metin Madenciliği";
const M12 = "MODÜL 12 — Graphical Abstract Eğitimi";
const M7 = "MODÜL 7 — Kategorik Veri Analizi";
const M6 = "MODÜL 6 — Meta Analizi Eğitimi";
const M5 = "MODÜL 5 — Microsoft Office ve EndNote";
const M4 = "MODÜL 4 — G*Power ile Güç Analizi";
const M3 = "MODÜL 3 — Ölçek Geliştirme ve YEM";
const M2 = "MODÜL 2 — İleri Düzey Veri Analizi";
const M1 = "MODÜL 1 — Temel Düzey Veri Analizi";

/** Eğitim formundaki modül etiketi önerileri. */
export const demoModuleTags = ["MODÜL 1", "MODÜL 2", "MODÜL 3", "MODÜL 4", "MODÜL 5", "MODÜL 6", "MODÜL 7", "MODÜL 8", "MODÜL 12", "MODÜL 14", "MODÜL 15", "MENTÖRLÜK", "ÖZEL"];

export const demoMentorship: MentorshipSettings = { meetingUrl: "https://meet.google.com/rne-huav-tcx", intervalMinutes: 6, startsAt: "2026-08-12T12:00:00+03:00" };

export const demoAdminCourses: AdminCourse[] = [
  {id: 25, title: "ORYANTASYON EĞİTİMİ 2026", description: "Analizör Oryantasyon Eğitimi", deliveryMode: "offline", quota: 3, enrolledCount: 3, flexibleQuota: false, status: "passive", startsOn: "2026-06-30", endsOn: "2028-06-30", price: {amount: "15000.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/temel-duzey-veri-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 1", "MODÜL 2", "MODÜL 3", "MODÜL 4"], accessMonths: 24, certificate: false},
  {id: 24, title: "Modül 17. Düzenleyici Etki Analizi / Modül 18. Aracı Etki Analizi Eğitimi MAYIS 2026", description: "Düzenleyici / Aracı Etki Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 2, flexibleQuota: false, status: "passive", startsOn: "2026-05-23", endsOn: "2026-05-24", price: {amount: "8500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/bireysel-egitim/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 2"], accessMonths: 12, certificate: false},
  {id: 23, title: "Modül 6. Meta Analizi Eğitimi MAYIS 2026", description: "Meta Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 3, flexibleQuota: false, status: "passive", startsOn: "2026-05-16", endsOn: "2026-05-17", price: {amount: "8500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/meta-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 6"], accessMonths: 12, certificate: false},
  {id: 22, title: "Modül 4. G*Power Uygulamalı Güç Analizi Eğitimi NİSAN 2026", description: "G*Power Uygulamalı Güç Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 0, flexibleQuota: false, status: "passive", startsOn: "2026-04-25", endsOn: "2026-04-26", price: {amount: "8500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/gpower-ile-guc-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 4"], accessMonths: 12, certificate: false},
  {id: 21, title: "Modül 2. İleri Düzey Veri Analizi Eğitimi NİSAN 2026", description: "İleri Düzey Veri Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 2, flexibleQuota: false, status: "passive", startsOn: "2026-04-11", endsOn: "2026-04-12", price: {amount: "8500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/ileri-duzey-veri-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 2"], accessMonths: 12, certificate: false},
  {id: 20, title: "Modül 1. Temel Düzey Veri Analizi Eğitimi NİSAN 2026", description: "Temel Düzey Veri Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 4, flexibleQuota: false, status: "passive", startsOn: "2026-04-04", endsOn: "2026-04-05", price: {amount: "8500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/temel-duzey-veri-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 1"], accessMonths: 12, certificate: false},
  {id: 19, title: "Modül 3. Ölçek Geliştirme ve Yapısal Eşitlik Modellemesi NİSAN 2026", description: "Ölçek Geliştirme ve Yapısal Eşitlik Modellemesi", deliveryMode: "online", quota: 30, enrolledCount: 0, flexibleQuota: false, status: "passive", startsOn: "2026-04-18", endsOn: "2026-04-19", price: {amount: "8500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/yapisal-esitlik-modellemesi-ve-olcek-gelistirme/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 3"], accessMonths: 12, certificate: false},
  {id: 18, title: "Modül 2. İleri Düzey Veri Analizi Eğitimi Kasım 2025", description: "İleri düzey veri analizi eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 9, flexibleQuota: false, status: "passive", startsOn: "2025-11-01", endsOn: "2025-11-02", price: {amount: "7500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/ileri-duzey-veri-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 2"], accessMonths: 12, certificate: false},
  {id: 17, title: "Modül 1. Temel Düzey Veri Analizi Eğitimi Ekim 2025", description: "Temel düzey veri analizi eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 14, flexibleQuota: false, status: "passive", startsOn: "2025-10-04", endsOn: "2025-10-05", price: {amount: "7500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/temel-duzey-veri-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 1"], accessMonths: 12, certificate: false},
  {id: 16, title: "ÖZEL EĞİTİM", description: "10 Yıllık Paket", deliveryMode: "offline", quota: 3, enrolledCount: 3, flexibleQuota: false, status: "passive", startsOn: "2025-08-03", endsOn: "2035-08-17", price: {amount: "20000.00", currency: "TRY"}, siteUrl: "", liveUrl: "", imageUrl: "", moduleTags: ["ÖZEL"], accessMonths: 120, certificate: false},
  {id: 15, title: "Modül 15. Bibliyometrik Veri Analizi Eğitimi Ekim 2025", description: "Bibliyometrik Veri Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 8, flexibleQuota: false, status: "passive", startsOn: "2025-10-15", endsOn: "2025-10-16", price: {amount: "8500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/bibliyometrik-veri-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 15"], accessMonths: 12, certificate: false},
  {id: 14, title: "Modül 3. Ölçek Geliştirme Eylül 2025", description: "Ölçek Geliştirme ve Yapısal Eşitlik Modellemesi", deliveryMode: "online", quota: 30, enrolledCount: 12, flexibleQuota: false, status: "passive", startsOn: "2025-09-20", endsOn: "2025-09-21", price: {amount: "7500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/yapisal-esitlik-modellemesi-ve-olcek-gelistirme/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 3"], accessMonths: 12, certificate: false},
  {id: 13, title: "Modül 4. G*Power Uygulamalı Güç Analizi Ağustos 2025", description: "G*Power Uygulamalı Güç Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 7, flexibleQuota: false, status: "passive", startsOn: "2025-08-16", endsOn: "2025-08-17", price: {amount: "7500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/gpower-ile-guc-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 4"], accessMonths: 12, certificate: false},
  {id: 12, title: "Modül 6. Meta Analizi Eğitimi Ağustos 2025", description: "Meta Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 11, flexibleQuota: false, status: "passive", startsOn: "2025-08-02", endsOn: "2025-08-03", price: {amount: "7500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/meta-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 6"], accessMonths: 12, certificate: false},
  {id: 11, title: "Modül 1. Temel Düzey Veri Analizi Eğitimi Temmuz 2025", description: "Temel Düzey Veri Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 18, flexibleQuota: false, status: "passive", startsOn: "2025-07-05", endsOn: "2025-07-06", price: {amount: "7500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/temel-duzey-veri-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 1"], accessMonths: 12, certificate: false},
  {id: 10, title: "Modül 2. İleri Düzey Veri Analizi Eğitimi Temmuz 2025", description: "İleri Düzey Veri Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 15, flexibleQuota: false, status: "passive", startsOn: "2025-07-12", endsOn: "2025-07-13", price: {amount: "7500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/ileri-duzey-veri-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 2"], accessMonths: 12, certificate: false},
  {id: 9, title: "Modül 15. Bibliyometrik Veri Analizi Eğitimi Haziran 2025", description: "Bibliyometrik Veri Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 22, flexibleQuota: false, status: "passive", startsOn: "2025-06-28", endsOn: "2025-06-29", price: {amount: "7500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/bibliyometrik-veri-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 15"], accessMonths: 12, certificate: false},
  {id: 8, title: "Modül 7. Kategorik Veri Analizi Eğitimi Mayıs 2025", description: "Kategorik Veri Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 19, flexibleQuota: false, status: "active", startsOn: "2025-05-24", endsOn: "2025-05-25", price: {amount: "7500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/bireysel-egitim/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 7"], accessMonths: 12, certificate: false},
  {id: 7, title: "Modül 3. Ölçek Geliştirme Nisan 2025", description: "Ölçek Geliştirme ve Yapısal Eşitlik Modellemesi", deliveryMode: "online", quota: 30, enrolledCount: 16, flexibleQuota: false, status: "active", startsOn: "2025-04-19", endsOn: "2025-04-20", price: {amount: "7500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/yapisal-esitlik-modellemesi-ve-olcek-gelistirme/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 3"], accessMonths: 12, certificate: false},
  {id: 6, title: "Modül 4. G*Power Uygulamalı Güç Analizi Mart 2025", description: "G*Power Uygulamalı Güç Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 20, flexibleQuota: false, status: "active", startsOn: "2025-03-15", endsOn: "2025-03-16", price: {amount: "6500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/gpower-ile-guc-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 4"], accessMonths: 12, certificate: false},
  {id: 5, title: "Modül 1. Temel Düzey Veri Analizi Eğitimi Şubat 2025", description: "Temel Düzey Veri Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 25, flexibleQuota: false, status: "active", startsOn: "2025-02-08", endsOn: "2025-02-09", price: {amount: "6500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/temel-duzey-veri-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 1"], accessMonths: 12, certificate: false},
  {id: 4, title: "Modül 2. İleri Düzey Veri Analizi Eğitimi Şubat 2025", description: "İleri Düzey Veri Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 22, flexibleQuota: false, status: "active", startsOn: "2025-02-22", endsOn: "2025-02-23", price: {amount: "6500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/ileri-duzey-veri-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 2"], accessMonths: 12, certificate: false},
  {id: 3, title: "Modül 6. Meta Analizi Eğitimi Ocak 2025", description: "Meta Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 28, flexibleQuota: false, status: "active", startsOn: "2025-01-18", endsOn: "2025-01-19", price: {amount: "6500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/meta-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 6"], accessMonths: 12, certificate: false},
  {id: 2, title: "BOOTCAMP Ağustos 2024", description: "İstatistik Bootcamp", deliveryMode: "offline", quota: 15, enrolledCount: 15, flexibleQuota: true, status: "active", startsOn: "2024-08-05", endsOn: "2024-08-09", price: {amount: "12000.00", currency: "TRY"}, siteUrl: "", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 1", "MODÜL 2"], accessMonths: 12, certificate: true},
  {id: 1, title: "Modül 1. Temel Düzey Veri Analizi Eğitimi Aralık 2024", description: "Temel Düzey Veri Analizi Eğitimi", deliveryMode: "online", quota: 30, enrolledCount: 30, flexibleQuota: false, status: "active", startsOn: "2024-12-14", endsOn: "2024-12-15", price: {amount: "6500.00", currency: "TRY"}, siteUrl: "https://eistatistik.com/temel-duzey-veri-analizi-egitimi/", liveUrl: "", imageUrl: "", moduleTags: ["MODÜL 1"], accessMonths: 12, certificate: false},
];

export const demoCourseEnrollees: CourseEnrollee[] = [
  {id: 1, name: "KAAN KARAKAYA", purchaseCode: "TR260630019", registeredAt: "2026-06-30T17:20:00+03:00", phone: "5556609884", email: "musteri01@example.com", statusLabel: "Ödeme yapıldı."},
  {id: 2, name: "ESRA ÖZTÜRK", purchaseCode: "TR260630020", registeredAt: "2026-06-30T17:21:00+03:00", phone: "5559243135", email: "musteri02@example.com", statusLabel: "Ödeme yapıldı."},
  {id: 3, name: "YASİN YILDIRIM", purchaseCode: "TR260703006", registeredAt: "2026-07-03T13:13:00+03:00", phone: "5551716038", email: "musteri03@example.com", statusLabel: "Ödeme yapıldı."},
];

export const demoAdminModules: AdminModule[] = [
  {id: 14, name: "MODÜL 15- Bibliyometrik Veri Analizi Eğitimi", siteUrl: "https://eistatistik.com/bibliyometrik-veri-analizi-egitimi/", description: "", documentsUrl: "https://drive.google.com/drive/folders/1IFS2m14YQfjA_6waC34Kmb8Nc1LoUhk5?usp=sharing", lessonNames: null},
  {id: 13, name: "ENDNOTE", siteUrl: "https://eistatistik.com/bireysel-egitim/", description: "", documentsUrl: "", lessonNames: null},
  {id: 12, name: "Modül 14", siteUrl: "https://eistatistik.com/bireysel-egitim/", description: "Veri Kazıma ve Metin Madenciliği", documentsUrl: "", lessonNames: null},
  {id: 11, name: "MODÜL 7", siteUrl: "https://eistatistik.com/bireysel-egitim/", description: "Kategorik Veri Analizi", documentsUrl: "", lessonNames: null},
  {id: 10, name: "ÖZEL", siteUrl: "", description: "Sadece İstatistik Okuluna kayıt yapanlar için", documentsUrl: "", lessonNames: null},
  {id: 9, name: "MODÜL 12", siteUrl: "https://eistatistik.com/bireysel-egitim/", description: "Graphical Abstract Eğitimi", documentsUrl: "", lessonNames: null},
  {id: 8, name: "MODÜL 6", siteUrl: "https://eistatistik.com/meta-analizi-egitimi/", description: "Meta Analizi Eğitimi", documentsUrl: "", lessonNames: null},
  {id: 7, name: "MODÜL 5", siteUrl: "https://eistatistik.com/bilimsel-calismalarda-microsoft-office-uygulamalari-ve-calisma-planlama-sureci/", description: "Bilimsel Araştırmalarda Microsoft Office ve EndNote Uygulamaları", documentsUrl: "", lessonNames: null},
  {id: 6, name: "MODÜL 4", siteUrl: "https://eistatistik.com/gpower-ile-guc-analizi-egitimi/", description: "G*Power ile Güç Analizi Eğitimi", documentsUrl: "", lessonNames: null},
  {id: 5, name: "MODÜL 3", siteUrl: "https://eistatistik.com/yapisal-esitlik-modellemesi-ve-olcek-gelistirme/", description: "Ölçek Geliştirme ve Yapısal Eşitlik Modellemesi", documentsUrl: "", lessonNames: null},
  {id: 4, name: "MODÜL 2", siteUrl: "https://eistatistik.com/ileri-duzey-veri-analizi-egitimi/", description: "İleri Düzey Veri Analizi Eğitimi", documentsUrl: "", lessonNames: null},
  {id: 3, name: "MODÜL 1", siteUrl: "https://eistatistik.com/temel-duzey-veri-analizi-egitimi/", description: "Temel Düzey Veri Analizi Eğitimi", documentsUrl: "", lessonNames: null},
  {id: 2, name: "MODÜL 8", siteUrl: "https://eistatistik.com/bireysel-egitim/", description: "Frekans ve Merkezi Eğilim Ölçüleri", documentsUrl: "", lessonNames: null},
  {id: 1, name: "MENTÖRLÜK", siteUrl: "https://eistatistik.com/bireysel-egitim/", description: "Mentörlük Eğitimi", documentsUrl: "", lessonNames: null},
];

export const demoAdminLessons: AdminLesson[] = [
  {id: 164, title: "VOS21. Makale Performansı", description: "", moduleName: M15, videoUrls: ["https://www.youtube.com/watch?v=bvKNE18FSds"], files: []},
  {id: 163, title: "VOS20. Anahtar Kelime Analizi", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 162, title: "VOS19. VOSviewer Görsellerini Kaydetme ya da Kopyalama", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 161, title: "VOS18. En Potansiyelli Yazarları Bulma", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 160, title: "VOS17. En İşbirlikçi Yazarları Bulma", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 159, title: "VOS16. En Güncel Yayınlara Sahip Yazarları Bulma", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 158, title: "VOS15. En Üretken Yazarları Bulma", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 157, title: "VOS14. En Etkili Yazarları Bulma", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 156, title: "VOS13. Sonuçları Dışa Aktarma ve Excel Üzerinde İşlem Yapma", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 155, title: "VOS12. Normalizasyon Yöntemleri", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 154, title: "VOS11. Ortak Atıf Analizi", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 153, title: "VOS10. Bibliyografik Eşleştirme", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 152, title: "VOS9. Ortak Yazarlık Analizi", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 151, title: "VOS8. Kümeleme Yöntemleri", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 150, title: "VOS7. Görselleştirme Türleri", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 149, title: "VOS6. Web of Science'dan Veri Aktarma", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 148, title: "VOS5. Scopus'tan Veri Aktarma", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 147, title: "VOS4. VOSviewer Arayüzüne Giriş", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 146, title: "VOS3. Bibliyometri Nedir?", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 145, title: "VOS2. VOSviewer Kurulumu", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 144, title: "VOS1. Bibliyometrik Analize Giriş", description: "", moduleName: M15, videoUrls: [], files: []},
  {id: 143, title: "GA8. Şekil Kaydı ve Gönderim Formatları", description: "", moduleName: M12, videoUrls: [], files: []},
  {id: 142, title: "GA7. Renk Teorisi ve Paletler", description: "", moduleName: M12, videoUrls: [], files: []},
  {id: 141, title: "GA6. İnfografik Tasarımı", description: "", moduleName: M12, videoUrls: [], files: []},
  {id: 140, title: "GA5. BioRender Kullanımı", description: "", moduleName: M12, videoUrls: [], files: []},
  {id: 139, title: "GA4. Canva ile Graphical Abstract", description: "", moduleName: M12, videoUrls: [], files: []},
  {id: 138, title: "GA3. Graphical Abstract Örnekleri", description: "", moduleName: M12, videoUrls: [], files: []},
  {id: 137, title: "GA2. Dergi Gereksinimleri", description: "", moduleName: M12, videoUrls: [], files: []},
  {id: 136, title: "GA1. Graphical Abstract Nedir?", description: "", moduleName: M12, videoUrls: [], files: []},
  {id: 135, title: "KV12. Lojistik Regresyon Yorumlama", description: "", moduleName: M7, videoUrls: [], files: []},
  {id: 134, title: "KV11. Lojistik Regresyon Analizi", description: "", moduleName: M7, videoUrls: [], files: []},
  {id: 133, title: "KV10. Ki-kare Bağımsızlık Testi", description: "", moduleName: M7, videoUrls: [], files: []},
  {id: 132, title: "KV9. Ki-kare Uyum İyiliği Testi", description: "", moduleName: M7, videoUrls: [], files: []},
  {id: 131, title: "KV8. Çapraz Tablolar ve Göreceli Risk", description: "", moduleName: M7, videoUrls: [], files: []},
  {id: 130, title: "KV7. Nominal Ölçek Analizi", description: "", moduleName: M7, videoUrls: [], files: []},
  {id: 129, title: "KV6. Ordinal Veri Analizi", description: "", moduleName: M7, videoUrls: [], files: []},
  {id: 128, title: "KV5. Kategorik Değişkenler", description: "", moduleName: M7, videoUrls: [], files: []},
  {id: 127, title: "KV4. Frekans Tabloları", description: "", moduleName: M7, videoUrls: [], files: []},
  {id: 126, title: "KV3. Veri Kodlama", description: "", moduleName: M7, videoUrls: [], files: []},
  {id: 125, title: "KV2. SPSS'te Kategorik Veri Girişi", description: "", moduleName: M7, videoUrls: [], files: []},
  {id: 124, title: "KV1. Kategorik Veriye Giriş", description: "", moduleName: M7, videoUrls: [], files: []},
  {id: 123, title: "META12. Meta-Analiz Raporu Yazımı", description: "", moduleName: M6, videoUrls: [], files: []},
  {id: 122, title: "META11. Yayın Yanlılığı Testleri", description: "", moduleName: M6, videoUrls: [], files: []},
  {id: 121, title: "META10. Forest Plot Yorumlama", description: "", moduleName: M6, videoUrls: [], files: []},
  {id: 120, title: "META9. Heterojenlik Analizi", description: "", moduleName: M6, videoUrls: [], files: []},
  {id: 119, title: "META8. Sabit ve Rastgele Etkiler Modeli", description: "", moduleName: M6, videoUrls: [], files: []},
  {id: 118, title: "META7. Etki Büyüklüğü Hesaplama", description: "", moduleName: M6, videoUrls: [], files: []},
  {id: 117, title: "META6. Sistematik Literatür Tarama", description: "", moduleName: M6, videoUrls: [], files: []},
  {id: 116, title: "META5. PRISMA Akış Diagramı", description: "", moduleName: M6, videoUrls: [], files: []},
  {id: 115, title: "META4. Meta-Analiz Yazılımları", description: "", moduleName: M6, videoUrls: [], files: []},
  {id: 114, title: "META3. Veri Kodlama Formu", description: "", moduleName: M6, videoUrls: [], files: []},
  {id: 113, title: "META2. Dahil Etme ve Dışlama Kriterleri", description: "", moduleName: M6, videoUrls: [], files: []},
  {id: 112, title: "META1. Meta-Analize Giriş", description: "", moduleName: M6, videoUrls: [], files: []},
  {id: 111, title: "YEM15. YEM Raporlama", description: "", moduleName: M3, videoUrls: [], files: []},
  {id: 110, title: "YEM14. Yapısal Model Değerlendirme", description: "", moduleName: M3, videoUrls: [], files: []},
  {id: 109, title: "YEM13. Ölçüm Modeli", description: "", moduleName: M3, videoUrls: [], files: []},
  {id: 108, title: "YEM12. Doğrulayıcı Faktör Analizi", description: "", moduleName: M3, videoUrls: [], files: []},
  {id: 107, title: "YEM11. Açıklayıcı Faktör Analizi", description: "", moduleName: M3, videoUrls: [], files: []},
  {id: 106, title: "YEM10. Ölçek Güvenilirliği", description: "", moduleName: M3, videoUrls: [], files: []},
  {id: 105, title: "YEM9. Ölçek Geçerliliği", description: "", moduleName: M3, videoUrls: [], files: []},
  {id: 104, title: "GP8. G*Power Çoklu Regresyon", description: "", moduleName: M4, videoUrls: [], files: []},
  {id: 103, title: "GP7. G*Power MANOVA Güç", description: "", moduleName: M4, videoUrls: [], files: []},
  {id: 102, title: "GP6. G*Power ANOVA Güç Analizi", description: "", moduleName: M4, videoUrls: [], files: []},
  {id: 101, title: "GP5. G*Power Korelasyon Güç", description: "", moduleName: M4, videoUrls: [], files: []},
  {id: 100, title: "GP4. G*Power t-testi Güç", description: "", moduleName: M4, videoUrls: [], files: []},
  {id: 99, title: "GP3. Etki Büyüklüğü Ölçüleri", description: "", moduleName: M4, videoUrls: [], files: []},
  {id: 98, title: "GP2. G*Power Kurulumu ve Arayüz", description: "", moduleName: M4, videoUrls: [], files: []},
  {id: 97, title: "GP1. Güç Analizine Giriş", description: "", moduleName: M4, videoUrls: [], files: []},
  {id: 96, title: "ID20. İleri Regresyon Analizi", description: "", moduleName: M2, videoUrls: [], files: []},
  {id: 95, title: "ID19. Hiyerarşik Regresyon", description: "", moduleName: M2, videoUrls: [], files: []},
  {id: 94, title: "ID18. MANOVA", description: "", moduleName: M2, videoUrls: [], files: []},
  {id: 93, title: "ID17. ANCOVA", description: "", moduleName: M2, videoUrls: [], files: []},
  {id: 92, title: "ID16. İki Yönlü ANOVA", description: "", moduleName: M2, videoUrls: [], files: []},
  {id: 91, title: "TD15. Tek Örneklem t-testi", description: "", moduleName: M1, videoUrls: [], files: []},
  {id: 90, title: "TD14. Mann-Whitney U Testi", description: "", moduleName: M1, videoUrls: [], files: []},
  {id: 89, title: "TD13. Bağımsız Örneklem t-testi", description: "", moduleName: M1, videoUrls: [], files: []},
  {id: 88, title: "TD12. Normallik Testleri", description: "", moduleName: M1, videoUrls: [], files: []},
  {id: 87, title: "TD11. Merkezi Eğilim ve Dağılım Ölçüleri", description: "", moduleName: M1, videoUrls: [], files: []},
  {id: 86, title: "TD10. Frekans ve Yüzde Tablolar", description: "", moduleName: M1, videoUrls: [], files: []},
];

export const demoLessonModuleOptions = [M15, M14, M12, M7, M6, M5, M4, M3, M2, M1];
