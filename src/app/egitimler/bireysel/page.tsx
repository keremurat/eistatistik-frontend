import type { Metadata } from "next";
import { EducationCatalog } from "../../components/home/PublicPages";
import { modules } from "./modules";

export const metadata: Metadata = {
  title: "Bireysel Eğitim | eistatistik",
  description: "Temel istatistikten ileri modellemeye, nitel araştırmadan bilimsel yazıma kadar sertifikalı eğitim modülleri.",
};

export default function IndividualEducationPage() {
  return <EducationCatalog modules={modules} />;
}
