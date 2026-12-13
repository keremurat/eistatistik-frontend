import type { Metadata } from "next";
import { HomeLanding } from "./components/home/HomeLanding";

export const metadata: Metadata = {
  title: "eistatistik — Akademik veri analizi ve danışmanlık",
  description: "Tez, makale ve araştırmalarınız için istatistiksel analiz, power analizi, mentörlük ve eğitim; uzman desteği ve şeffaf süreç tek çalışma alanında.",
};

export default function LandingPage() {
  return <HomeLanding />;
}
