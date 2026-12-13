// Demo toplu mesaj verisi (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/bulk-messages.md).
import type { AudienceOrder, BulkMessageOptions } from "../bulkMessages";

export const demoBulkMessageOptions: BulkMessageOptions = {
  orderTypes: [
    { value: "graphical-abstract", label: "Graphical Abstract" },
    { value: "kampanyali-power", label: "Kampanyalı Power Analizi" },
    { value: "kampanya-online", label: "Kampanya Online Danışmanlık" },
    { value: "veri-isleme", label: "Veri İşleme" },
    { value: "raporlama", label: "Raporlama" },
    { value: "online-mentorluk", label: "Online Mentörlük" },
    { value: "spss", label: "SPSS Analizi" },
    { value: "r-analizi", label: "R Analizi" },
    { value: "python-analizi", label: "Python Analizi" },
    { value: "olcek-gelistirme", label: "Ölçek Geliştirme" },
    { value: "regresyon", label: "Regresyon Analizi" },
    { value: "anket", label: "Anket Değerlendirme" },
  ],
  orderStatuses: [
    { value: "siparis-verildi", label: "Sipariş Verildi" },
    { value: "ucret-belirlendi", label: "Ücret Belirlendi" },
    { value: "odeme-yapildi", label: "Ödeme Yapıldı" },
    { value: "yapiliyor", label: "Yapılıyor" },
    { value: "yapildi", label: "Yapıldı" },
    { value: "ek-ucret", label: "Ek Ücret Bekleniyor" },
    { value: "teslim", label: "Teslim Edildi" },
    { value: "iptal", label: "İptal" },
  ],
};

/** `GET /bulk_messages/audience` kaynağı. */
export const demoAudienceOrders: AudienceOrder[] = [
  { code: "DS120325001", customerName: "Bora Yalçın", orderType: "spss", status: "teslim" },
  { code: "DS120325002", customerName: "Bora Yalçın", orderType: "anket", status: "yapiliyor" },
  { code: "DS050225001", customerName: "Nazlı Tekin", orderType: "r-analizi", status: "teslim" },
  { code: "DS221124001", customerName: "Cansu Kalkan", orderType: "python-analizi", status: "teslim" },
  { code: "DS221124002", customerName: "Cansu Kalkan", orderType: "raporlama", status: "iptal" },
  { code: "DS140924001", customerName: "Arda Duman", orderType: "olcek-gelistirme", status: "teslim" },
  { code: "DS280624001", customerName: "Zeren Coşkun", orderType: "regresyon", status: "teslim" },
  { code: "DS220424001", customerName: "İlker Aydemir", orderType: "spss", status: "teslim" },
];
