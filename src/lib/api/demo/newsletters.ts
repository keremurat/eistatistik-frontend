// Demo bülten ve bülten içeriği verisi (backend bağlanınca kullanılmaz). Alanlar docs/api/newsletters.md ile aynıdır.
import type { Newsletter, NewsletterContent } from "../newsletters";
import { isoFromStampText } from "../contentDates";

/** Bülten tohumu (`content_count` demo modülünde içeriklerden hesaplanır). */
export const newsletterSeed: Omit<Newsletter, "contentCount">[] = [
  { id: 1, title: "MAkale Okur Yazarlığı", description: "Harika bir bültenle karşınızdayız", publishAt: isoFromStampText("23.07.2026 22:31"), published: true, coverUrl: null },
];

/** İçerik tohumu (`newsletter` özeti demo modülünde bültenlerden hesaplanır). */
export const newsletterContentSeed: Omit<NewsletterContent, "newsletter">[] = [
  { id: 1, newsletterId: 1, title: "Tablo Okuma", description: "Tablo Nasıl Okunur onu anlatacağım", kind: "video", publishAt: isoFromStampText("23.07.2026 22:22"), youtubeUrl: "https://www.youtube.com/watch?v=xrNzkArvkdc", file: { name: "Power Analysis.docx", url: "" }, width: "normal", published: true },
];
