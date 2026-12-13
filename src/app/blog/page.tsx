import type { Metadata } from "next";
import { HomeBlog } from "../components/home/HomeLanding";

export const metadata: Metadata = {
  title: "Blog | eistatistik",
  description: "İstatistiksel analiz, araştırma tasarımı ve akademik çalışma süreçleri için uygulamalı içerikler.",
};

export default function BlogPage() {
  return <HomeBlog />;
}
