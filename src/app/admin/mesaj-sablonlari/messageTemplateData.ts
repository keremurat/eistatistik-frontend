// Mesaj şablonu ekranlarının yardımcıları (değişken listesi, önizleme). Veri `src/lib/api/messageTemplates.ts`
// üzerinden gelir (docs/api/message-templates.md).
export type { MessageTemplate } from "@/lib/api/messageTemplates";

export const MESSAGE_VARIABLES = [
  { token: "{musteri_adi}", label: "Müşteri adı" },
  { token: "{siparis_kodu}", label: "Sipariş kodu" },
  { token: "{tarih}", label: "Tarih" },
] as const;

const SAMPLE_VALUES: Record<string, string> = {
  musteri_adi: "Kerem Murat",
  siparis_kodu: "ES-2041",
  tarih: "12 Kasım 2026",
  ek_ucret: "1.250",
  ucret: "4.800",
  tutar: "4.800",
  link: "meet.eistatistik.com/gorusme",
  ozet: "Kapsam netleştirildi, teslim 12 Kasım.",
  belge: "etik kurul formu",
  bilgi: "Analiz kapsamı onaylandı.",
  saat: "14:30",
  anket_linki: "eistatistik.com/anket",
  eksik_belgeler: "etik kurul, veri seti",
  adimlar: "Veri setini yükleyin.",
  ornek_buyuklugu: "128",
  etki_buyuklugu: "0,35",
  silinen_satir: "14",
  duzeltilen_deger: "6",
  fatura_no: "EIS20260041",
  guncelleme: "Grafikler rapora eklendi.",
  bitis_saati: "18:00",
  indirim_orani: "15",
  indirim_kodu: "EI15",
  egitim_adi: "SPSS ile Temel Analiz",
  sure: "2 saat",
  konu: "Güç analizi",
  form_linki: "eistatistik.com/geri-bildirim",
  referans_linki: "eistatistik.com/r/kerem",
  dogrulama_linki: "eistatistik.com/dogrula",
  email: "kerem@eistatistik.com",
};

export function previewMessage(body: string) {
  return body.replace(/\{([a-z0-9_]+)\}/g, (token, name: string) => SAMPLE_VALUES[name] ?? token);
}

export function templateSnippet(body: string) {
  return body.split("\n").map((line) => line.trim()).find(Boolean) ?? "";
}
