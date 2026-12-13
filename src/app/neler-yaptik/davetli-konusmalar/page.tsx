import type { Metadata } from "next";
import { InvitedTalks, type InvitedReference } from "../../components/home/PublicPages";

export const metadata: Metadata = { title: "Davetli Konuşmalar | eistatistik" };


const references: InvitedReference[] = [
  { name: "TUSAŞ Motor Sanayii (TEI)", logo: "/davet-transparent/tei.png" },
  { name: "TDB Uluslararası Diş Hekimliği Kongresi" },
  { name: "Atılım Üniversitesi", logo: "/davet-transparent/atılım.png" },
  { name: "Türk Nöroloji Derneği", logo: "/davet-transparent/noroloji.png" },
  { name: "Gazi Üniversitesi", logo: "/davet-transparent/gazi.png" },
  { name: "TRT Radyo Haber", logo: "/davet-transparent/trt.png" },
  { name: "CNN Türk" },
  { name: "Haber AKS" },
  { name: "Restoratif Diş Hekimliği Derneği" },
  { name: "Ebeler Derneği", logo: "/davet-transparent/ebeler.png" },
  { name: "MedicalPark Samsun", logo: "/davet-transparent/medical.png" },
  { name: "Eskişehir Osmangazi Diş Hekimliği", logo: "/davet-transparent/eskisehir.png" },
  { name: "Konya Selçuk Üniversitesi Diş Hekimliği Fakültesi", logo: "/davet-transparent/selcuk.png" },
  { name: "Samsun Teknopark" },
  { name: "SAMSİAD", logo: "/davet-transparent/samsiad.png" },
  { name: "GİYAT", logo: "/davet-transparent/giyat.png" },
  { name: "IF", logo: "/davet-transparent/if.png" },
  { name: "Purple Talk", logo: "/davet-transparent/purpletalk.png" },
];

export default function DavetliKonusmalarPage() {
  return <InvitedTalks references={references} />;
}
