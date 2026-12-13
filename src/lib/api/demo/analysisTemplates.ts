// Demo analiz şablonu verisi (backend bağlanınca kullanılmaz). Alanlar docs/api/analysis-templates.md ile aynıdır.
import type { AnalysisTemplate } from "../analysisTemplates";

export const analysisTemplateSeed: AnalysisTemplate[] = [
  { id: 1, position: 1, title: "SPSS Çıktı Raporlama Şablonu", description: "Analiz çıktılarının akademik raporda nasıl sunulacağını gösteren örnek şablon.", videoUrl: "https://www.youtube.com/watch?v=xrNzkArvkdc", file: { name: "SPSS-Rapor-Sablonu.docx", url: "" }, published: true },
  { id: 2, position: 2, title: "APA Tablo Formatı Şablonu", description: "APA 7 standardına uygun tablo ve şekil düzeni için hazır şablon.", videoUrl: "", file: { name: "APA-Tablo-Sablonu.docx", url: "" }, published: true },
  { id: 3, position: 3, title: "Power Analizi Sunum Şablonu", description: "G*Power çıktılarının müşteriye sunumu için örnek video anlatım.", videoUrl: "https://www.youtube.com/watch?v=abc", file: null, published: false },
];
