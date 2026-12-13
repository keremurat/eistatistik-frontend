// Demo duyuru verisi (backend bağlanınca kullanılmaz). Alanlar docs/api/announcements.md ile aynıdır.
import type { Announcement } from "../announcements";
import { isoFromStampText } from "../contentDates";

type SeedRow = { id: number; title: string; body: string; createdAt: string; publishAt: string; status: "Aktif" | "Pasif"; showAsModal: boolean };

const toAnnouncement = (row: SeedRow): Announcement => ({
  ...row,
  createdAt: isoFromStampText(row.createdAt),
  publishAt: isoFromStampText(row.publishAt),
  status: row.status === "Aktif" ? "active" : "passive",
  imageUrl: null,
});

export const announcementSeed: Announcement[] = ([
  {
    id: 42,
    title: "15 TEMMUZ RESMİ TATİL DUYURUSU",
    body: `**SİPARİŞLERİN TESLİMİ**

Değerli Hocalarımız,

15 Temmuz resmi tatil dolayısıyla, bu tarihi kapsayan tüm analizlerin teslimat sürelerinde, ilgili resmi tatil gün sayısı kadar (**1 iş günü**) ertelenme yaşanacaktır.

Bilgilerinize sunar, anlayışınız için teşekkür ederiz.

Saygılarımızla`,
    createdAt: "21.04.2026 08:29",
    publishAt: "13.07.2026 09:00",
    status: "Aktif",
    showAsModal: true,
  },
  {
    id: 41,
    title: "BAYRAM TATİLİ",
    body: `**SİPARİŞLERİN TESLİMİ**

Değerli Hocalarımız,

Sevdiklerinizle birlikte sağlıklı, huzurlu ve mutlu bir Ramazan Bayramı geçirmenizi diler, bayramın bereketi ve huzurunun tüm yıl boyunca sizinle olmasını temenni ederiz.

**ÖNEMLİ BİLGİLENDİRME**

Bayram tatili nedeniyle, teslimatı resmi tatil gününe denk gelen siparişlerimizin teslimat süresi, resmi tatil gün sayısı kadar **{1,5 gün}** uzayacaktır.

Bilgilerinize sunar, anlayışınız için teşekkür ederiz.

Saygılarımızla`,
    createdAt: "18.03.2026 11:38",
    publishAt: "18.03.2026 11:00",
    status: "Pasif",
    showAsModal: false,
  },
  {
    id: 40,
    title: "Ramazan Ayı Çalışma Saatleri Duyurusu",
    body: `Değerli Hocalarımız,

Ramazan ayı boyunca çalışma saatlerimiz ***08:00 – 17:00*** olarak düzenlenmiştir. Bu saatler içerisinde sizlere hizmet vermeye devam edeceğiz.

Anlayışınız için teşekkür eder, hayırlı ve bereketli bir Ramazan ayı dileriz.

Saygılarımızla`,
    createdAt: "14.02.2026 12:05",
    publishAt: "16.02.2026 10:00",
    status: "Pasif",
    showAsModal: false,
  },
  {
    id: 39,
    title: "Yılbaşı Resmi Tatil Duyurusu",
    body: `**SİPARİŞLERİN TESLİMİ**

Değerli Hocalarımız,

1 Ocak resmi tatil nedeniyle; 1 Ocak gününe denk gelen analizlerin teslimat süreleri **1 iş günü** uzayacaktır.

Bilgilerinize sunar, sağlıklı ve huzurlu bir yıl geçirmenizi dileriz.`,
    createdAt: "29.12.2025 09:13",
    publishAt: "29.12.2025 09:00",
    status: "Pasif",
    showAsModal: false,
  },
  {
    id: 38,
    title: "RESMİ TATİL",
    body: `**BİLGİLENDİRME**

***30 Ağustos Zafer Bayramı***, resmi tatil kapsamında olduğundan dolayı, 30 Ağustos cumartesi günü kurumumuzda mesai yapılmayacaktır.

Çalışmalarımız 1 Eylül tarihinde kaldığı yerden devam edecektir.

Saygılarımızla`,
    createdAt: "29.08.2025 14:48",
    publishAt: "29.08.2025 15:00",
    status: "Pasif",
    showAsModal: false,
  },
  {
    id: 37,
    title: "29 EKİM RESMİ TATİL",
    body: `**Duyuru: 29 Ekim Cumhuriyet Bayramı Teslimat Bilgilendirmesi**

Değerli Hocalarımız, 29 Ekim Cumhuriyet Bayramı nedeniyle 28 Ekim Salı günü yarım gün, 29 Ekim Çarşamba günü ise tam gün resmi tatil olacaktır.

Bu kapsamda, **29 Ekim Çarşamba gününe denk gelen gönderilerinizin teslimat süreleri 1 iş günü uzayacaktır.**

Teslimatlar, resmi tatil sonrasında planlanan sırayla gerçekleştirilecektir.

Anlayışınız için teşekkür eder, Cumhuriyet Bayramınızı kutlarız.

Saygılarımızla`,
    createdAt: "01.05.2025 15:33",
    publishAt: "23.10.2025 17:00",
    status: "Pasif",
    showAsModal: false,
  },
  {
    id: 36,
    title: "Kurban Bayramı Teslimat Bilgilendirmesi",
    body: `**SİPARİŞLERİN TESLİMİ**

Değerli Hocalarımız,

Kurban Bayramı resmi tatili kapsamında, bayram günlerine denk gelen analizlerin teslimat süreleri resmi tatil gün sayısı kadar uzayacaktır.

Bilgilerinize sunar, hayırlı bayramlar dileriz.`,
    createdAt: "12.04.2025 10:12",
    publishAt: "05.06.2025 09:00",
    status: "Pasif",
    showAsModal: false,
  },
  {
    id: 35,
    title: "Yeni Eğitim Modülleri Yayında",
    body: `Değerli Hocalarımız,

Bibliyometrik Veri Analizi ve Meta Analizi eğitim modüllerimiz güncellenmiştir. Detaylara Eğitimler sekmesinden ulaşabilirsiniz.

Saygılarımızla`,
    createdAt: "03.03.2025 16:40",
    publishAt: "04.03.2025 08:00",
    status: "Aktif",
    showAsModal: false,
  },
  {
    id: 34,
    title: "Sistem Bakım Çalışması",
    body: `**BİLGİLENDİRME**

Platformumuzda planlı bakım çalışması nedeniyle, 22 Şubat gecesi 00:00 – 03:00 saatleri arasında kısa süreli erişim kesintileri yaşanabilir.

Anlayışınız için teşekkür ederiz.`,
    createdAt: "18.02.2025 09:05",
    publishAt: "20.02.2025 12:00",
    status: "Pasif",
    showAsModal: false,
  },
  {
    id: 33,
    title: "Sömestr Yoğunluğu Hakkında",
    body: `Değerli Hocalarımız,

Sömestr dönemindeki yoğunluk nedeniyle analiz teslim sürelerinde kısa gecikmeler olabilir. Planlamalarınızı buna göre yapmanızı rica ederiz.

Saygılarımızla`,
    createdAt: "20.01.2025 13:22",
    publishAt: "22.01.2025 10:00",
    status: "Pasif",
    showAsModal: false,
  },
  {
    id: 32,
    title: "İndirim Kampanyası Başladı",
    body: `**KAMPANYA**

Yıl sonuna özel istatistiksel analiz siparişlerinde geçerli indirim kodlarımız aktif edilmiştir. Sipariş oluştururken ilgili kodu girmeyi unutmayın.

Saygılarımızla`,
    createdAt: "10.12.2024 11:00",
    publishAt: "11.12.2024 09:00",
    status: "Aktif",
    showAsModal: true,
  },
  {
    id: 31,
    title: "Çalışma Saatleri Güncellemesi",
    body: `Değerli Hocalarımız,

Hafta içi çalışma saatlerimiz 09:00 – 18:00 olarak güncellenmiştir. Hafta sonu talepleriniz ilk iş günü değerlendirmeye alınacaktır.

Saygılarımızla`,
    createdAt: "25.11.2024 15:15",
    publishAt: "26.11.2024 08:30",
    status: "Pasif",
    showAsModal: false,
  },
  {
    id: 30,
    title: "Yeni Ödeme Yöntemleri",
    body: `**BİLGİLENDİRME**

Havale/EFT'ye ek olarak kredi kartı ile 3D Secure ödeme seçeneği devreye alınmıştır. Ödeme adımında tercih edebilirsiniz.

Saygılarımızla`,
    createdAt: "05.11.2024 10:48",
    publishAt: "06.11.2024 09:00",
    status: "Pasif",
    showAsModal: false,
  },
] as SeedRow[]).map(toAnnouncement);
