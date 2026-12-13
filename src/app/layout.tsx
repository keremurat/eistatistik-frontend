import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./styles/role-settings.css";
import "./styles/workspace.css";
import "./styles/education.css";
import "./styles/auth.css";
import "./styles/analyst.css";
import "./styles/admin.css";
import "./styles/public-pages.css";
import "./styles/dropdowns.css";
import "./styles/scale.css";
import { ToastProvider } from "./components/ToastProvider";
import { AppBreadcrumbs } from "./components/AppBreadcrumbs";
import { IamxChatbot } from "./components/IamxChatbot";
import { AccessProvider } from "./components/AccessProvider";
import { RouteAccess } from "./components/RouteAccess";
import { FavoritesProvider } from "./admin/FavoritesContext";
import { FlagStyles } from "./components/FlagStyles";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

// Ekran ölçeği (design.md §3.1): ≥1024px masaüstünde arayüz 1440×900 ölçüsüne göre orantılı küçülür (en az %80).
// İlk boyamadan önce senkron çalışır; değer yalnızca `.app-shell` içeren uygulama ekranlarında kullanılır (tokens.css).
const UI_SCALE_SCRIPT = `(function(){var d=document.documentElement;function f(){var w=window.innerWidth,h=window.innerHeight;var z=w<1024?1:Math.max(.8,Math.min(1,w/1440,h/900));d.style.setProperty("--ui-zoom",String(Math.round(z*1000)/1000));}f();window.addEventListener("resize",f);})();`;

export const metadata: Metadata = {
  title: "eistatistik | Analiz, Eğitim ve Akademik Danışmanlık",
  description: "İstatistiksel analiz, akademik danışmanlık, uzman görüşmeleri ve eğitim süreçlerinizi tek çalışma alanından yönetin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${inter.variable} h-full antialiased`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: UI_SCALE_SCRIPT }} /></head>
      <body className="min-h-full flex flex-col"><ToastProvider><AccessProvider><FavoritesProvider><RouteAccess /><FlagStyles /><AppBreadcrumbs />{children}</FavoritesProvider></AccessProvider><IamxChatbot /></ToastProvider></body>
    </html>
  );
}
